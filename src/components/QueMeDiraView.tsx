import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Lock,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  AGE_RANGE_OPTIONS,
  QUE_ME_DIRA_CATEGORIES,
  type BinaryChoice,
  type ListingBetRecord,
  type QueMeDiraPropertyCategory,
  type QueMeDiraQuestion,
  type QueMeDiraQuestionKind,
  type QueMeDiraUserState,
  type QuestionBetSelection,
  type RasPoolSummary,
  buildDefaultDraftForQuestions,
  calculateBetStakeTotal,
  createMasterQuestion,
  getDefaultTemplateForCategory,
  getQueMeDiraCategoryMeta,
  getQuestionsForPropertyCategory,
} from '../lib/queMeDira';

interface QueMeDiraViewProps {
  questions: QueMeDiraQuestion[];
  userState: QueMeDiraUserState;
  rasSummary: RasPoolSummary;
  isAdmin: boolean;
  adminEmail: string;
  onSetEnabled: (enabled: boolean) => void;
  onSaveDefaultTemplate: (
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => void;
  onSaveNamedTemplate: (
    name: string,
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => void;
  onDeleteNamedTemplate: (id: string) => void;
  onResolveBet: (
    listingId: string,
    actualBinaryAnswers: Record<string, BinaryChoice>,
    actualAgeRange?: string
  ) => void;
  onAddMasterQuestion: (question: QueMeDiraQuestion) => void;
  onDeleteCustomMasterQuestion: (id: string) => void;
  onBackToSearch: () => void;
}

export function QueMeDiraView({
  questions,
  userState,
  rasSummary,
  isAdmin,
  adminEmail,
  onSetEnabled,
  onSaveDefaultTemplate,
  onSaveNamedTemplate,
  onDeleteNamedTemplate,
  onResolveBet,
  onAddMasterQuestion,
  onDeleteCustomMasterQuestion,
  onBackToSearch,
}: QueMeDiraViewProps) {
  const [activeTab, setActiveTab] = useState<'plantilla' | 'apuestas' | 'admin'>('plantilla');
  const [selectedPropertyCategory, setSelectedPropertyCategory] =
    useState<QueMeDiraPropertyCategory>('vivienda');
  const [selectedSubType, setSelectedSubType] = useState<string>('');

  const activeCategoryMeta = useMemo(
    () => getQueMeDiraCategoryMeta(selectedPropertyCategory),
    [selectedPropertyCategory]
  );

  const activeQuestions = useMemo(
    () =>
      getQuestionsForPropertyCategory(
        questions,
        selectedPropertyCategory,
        selectedSubType || undefined
      ),
    [questions, selectedPropertyCategory, selectedSubType]
  );

  const [draft, setDraft] = useState<Record<string, QuestionBetSelection>>(() =>
    buildDefaultDraftForQuestions(
      getQuestionsForPropertyCategory(questions, 'vivienda'),
      getDefaultTemplateForCategory(userState, 'vivienda')
    )
  );
  const [templateName, setTemplateName] = useState('');
  const [resolvingBetId, setResolvingBetId] = useState<string | null>(null);
  const [resolveBinary, setResolveBinary] = useState<Record<string, BinaryChoice>>({});
  const [resolveAge, setResolveAge] = useState<string>('18_indiferente');

  // Admin master question form
  const [newCategory, setNewCategory] = useState('2. Condiciones económicas y contrato');
  const [newTargetType, setNewTargetType] = useState<QueMeDiraPropertyCategory | 'all'>('vivienda');
  const [newText, setNewText] = useState('');
  const [newKind, setNewKind] = useState<QueMeDiraQuestionKind>('binary_prediction');
  const [newDefaultStake, setNewDefaultStake] = useState(1);

  useEffect(() => {
    setDraft(
      buildDefaultDraftForQuestions(
        activeQuestions,
        getDefaultTemplateForCategory(userState, selectedPropertyCategory)
      )
    );
    // Rebuild draft when switching property category or subtype
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPropertyCategory, selectedSubType]);

  const groupedQuestions = useMemo(() => {
    const groups: Array<{ category: string; items: QueMeDiraQuestion[] }> = [];
    const byCat = new Map<string, QueMeDiraQuestion[]>();
    for (const q of activeQuestions) {
      const arr = byCat.get(q.category) ?? [];
      arr.push(q);
      byCat.set(q.category, arr);
    }
    for (const [category, items] of byCat.entries()) {
      groups.push({ category, items });
    }
    return groups;
  }, [activeQuestions]);

  const draftTotalRas = useMemo(
    () => calculateBetStakeTotal(draft, activeQuestions),
    [draft, activeQuestions]
  );

  const betList = useMemo(
    () =>
      Object.values(userState.betsByListingId).sort((a, b) =>
        b.placedAt.localeCompare(a.placedAt)
      ),
    [userState.betsByListingId]
  );

  const questionCountsByCategory = useMemo(() => {
    const map = new Map<QueMeDiraPropertyCategory, number>();
    for (const meta of QUE_ME_DIRA_CATEGORIES) {
      map.set(meta.id, getQuestionsForPropertyCategory(questions, meta.id).length);
    }
    return map;
  }, [questions]);

  const updateQuestionDraft = (
    questionId: string,
    patch: Partial<QuestionBetSelection>
  ) => {
    setDraft((prev) => {
      const curr = prev[questionId] ?? { enabled: false, stake: 1, prediction: 'si', ageRanges: [] };
      return { ...prev, [questionId]: { ...curr, ...patch } };
    });
  };

  const toggleAgeOption = (questionId: string, ageId: string) => {
    setDraft((prev) => {
      const curr = prev[questionId] ?? { enabled: false, stake: 1, ageRanges: [] };
      const list = new Set(curr.ageRanges ?? []);
      if (list.has(ageId)) list.delete(ageId);
      else list.add(ageId);
      return {
        ...prev,
        [questionId]: {
          ...curr,
          enabled: list.size > 0 ? curr.enabled : false,
          ageRanges: Array.from(list),
        },
      };
    });
  };

  const handleOpenResolve = (bet: ListingBetRecord) => {
    setResolvingBetId(bet.listingId);
    const initial: Record<string, BinaryChoice> = {};
    for (const [qId, sel] of Object.entries(bet.selections)) {
      if (sel.prediction) initial[qId] = sel.prediction;
    }
    setResolveBinary(initial);
    setResolveAge('18_indiferente');
  };

  const handleSubmitResolve = (bet: ListingBetRecord) => {
    onResolveBet(bet.listingId, resolveBinary, resolveAge);
    setResolvingBetId(null);
  };

  const handleAddMaster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const targetCategories: QueMeDiraPropertyCategory[] =
      newTargetType === 'all'
        ? QUE_ME_DIRA_CATEGORIES.map((c) => c.id)
        : [newTargetType];
    const q = createMasterQuestion({
      category: newCategory,
      text: newText,
      kind: newKind,
      defaultStake: newDefaultStake,
      propertyCategories: targetCategories,
      createdBy: adminEmail || 'Admin',
    });
    onAddMasterQuestion(q);
    setNewText('');
    setNewDefaultStake(1);
    if (targetCategories.includes(selectedPropertyCategory)) {
      setDraft((prev) => ({
        ...prev,
        [q.id]: {
          enabled: false,
          stake: q.defaultStake,
          prediction: q.kind === 'binary_prediction' ? 'si' : undefined,
          ageRanges: q.kind === 'age_range' ? ['18_indiferente'] : [],
        },
      }));
    }
  };

  const relevantTemplates = useMemo(
    () =>
      userState.savedTemplates.filter(
        (tpl) =>
          !tpl.propertyCategory || tpl.propertyCategory === selectedPropertyCategory
      ),
    [userState.savedTemplates, selectedPropertyCategory]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToSearch}
            className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0073b7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a buscar anuncios</span>
          </button>
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-[#06143d]">
            <Trophy className="h-6 w-6 text-[#d97706]" aria-hidden="true" />
            <span>Juego ¿QUÉ ME DIRÁ?</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#5c6f84]">
            Predice qué te responderá cada propietario según el tipo de inmueble apostando con{' '}
            <strong className="text-[#06143d]">RAS</strong> (la moneda oficial de RASTREAPISOS).
            Cada categoría (Vivienda, Habitación, Venta, Garaje, Local, Oficina, Nave, Trastero, Terreno y Edificio) tiene sus propias preguntas.
          </p>
        </div>

        <button
          type="button"
          data-testid="qmd-global-toggle-btn"
          onClick={() => onSetEnabled(!(userState.enabled === true))}
          className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-extrabold shadow-xs transition-colors ${
            userState.enabled === true
              ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              : 'bg-[#ff4d36] text-white hover:bg-[#e63e28]'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>
            {userState.enabled === true
              ? 'Activado en todos los anuncios · Desactivar'
              : 'Activar juego en todos los anuncios'}
          </span>
        </button>
      </div>

      {/* RAS Counter Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#92400e] uppercase">
            RAS Disponibles
          </p>
          <p
            data-testid="qmd-available-ras"
            className="mt-1 flex items-center gap-1.5 font-display text-2xl font-extrabold text-[#b45309] tabular-nums"
          >
            <Coins className="h-5 w-5" aria-hidden="true" />
            <span>{rasSummary.availableRas.toLocaleString('es-ES')}</span>
          </p>
        </div>
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
            Asignados · {rasSummary.planLabel}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#06143d] tabular-nums">
            {rasSummary.assignedTotal.toLocaleString('es-ES')}
          </p>
          <p className="text-[10.5px] font-medium text-[#64748b]">
            {rasSummary.planLabel.startsWith('Prueba gratuita') ||
            rasSummary.assignedTotal === rasSummary.rasPerListing
              ? 'Mínimo 1 anuncio (1 RAS/pregunta)'
              : `${rasSummary.rasPerListing} RAS × ${rasSummary.roomListingsCount} hab.`}
          </p>
        </div>
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
            En juego (bloqueados)
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0073b7] tabular-nums">
            {rasSummary.totalStakedPending.toLocaleString('es-ES')}
          </p>
        </div>
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
            Balance resuelto
          </p>
          <p
            className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${
              rasSummary.netFromResolved >= 0 ? 'text-[#0b7a4b]' : 'text-[#dc2626]'
            }`}
          >
            {rasSummary.netFromResolved >= 0 ? '+' : ''}
            {rasSummary.netFromResolved.toLocaleString('es-ES')} RAS
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        className="flex flex-wrap gap-2 border-b border-[#dce3ec] pb-2"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'plantilla'}
          onClick={() => setActiveTab('plantilla')}
          className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'plantilla'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          Preguntas por tipo de anuncio ({draftTotalRas} RAS)
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'apuestas'}
          onClick={() => setActiveTab('apuestas')}
          className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
            activeTab === 'apuestas'
              ? 'bg-[#0f2342] text-white'
              : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
          }`}
        >
          Mis apuestas hechas ({betList.length})
        </button>
        {isAdmin && (
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
              activeTab === 'admin'
                ? 'bg-[#7c2d12] text-white'
                : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            Admin · Listado madre ({questions.length})
          </button>
        )}
      </div>

      {/* TAB 1: Plantilla general futura por tipo de anuncio */}
      {activeTab === 'plantilla' && (
        <div className="space-y-4">
          {/* Property Category Selector */}
          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                Elige el tipo de anuncio
              </p>
              <span className="text-[11px] font-semibold text-[#64748b]">
                {activeCategoryMeta.operationLabel} · {activeQuestions.length} preguntas
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-5">
              {QUE_ME_DIRA_CATEGORIES.map((meta) => {
                const isSelected = meta.id === selectedPropertyCategory;
                const count = questionCountsByCategory.get(meta.id) ?? 0;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    data-testid={`qmd-cat-${meta.id}`}
                    onClick={() => {
                      setSelectedPropertyCategory(meta.id);
                      setSelectedSubType('');
                    }}
                    className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#d97706] bg-[#fffbeb] text-[#78350f]'
                        : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155] hover:border-[#cbd5e1] hover:bg-white'
                    }`}
                  >
                    <span className="text-xs font-extrabold leading-tight">
                      {meta.shortLabel}
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold text-[#64748b]">
                      {count} preg. · {meta.operationLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-[#5c6f84]">
              {activeCategoryMeta.description}
            </p>
            {activeCategoryMeta.subTypes.length > 1 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#eef2f6] pt-2.5">
                <span className="text-[10.5px] font-bold text-[#64748b] uppercase">
                  Subtipo:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSubType('')}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                    selectedSubType === ''
                      ? 'bg-[#0f2342] text-white'
                      : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
                  }`}
                >
                  Todos ({activeCategoryMeta.shortLabel})
                </button>
                {activeCategoryMeta.subTypes.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedSubType(st)}
                    className={`rounded-md px-2 py-1 text-[11px] font-bold ${
                      selectedSubType === st
                        ? 'bg-[#0f2342] text-white'
                        : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:text-[#0f2342]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce3ec] bg-white p-4">
            <div>
              <p className="text-sm font-extrabold text-[#06143d]">
                Plantilla por defecto para «{activeCategoryMeta.label}»
                {selectedSubType ? ` · ${selectedSubType}` : ''}
              </p>
              <p className="text-xs text-[#5c6f84]">
                Activa las preguntas en las que quieras apostar y escribe cuántos RAS apuestas en cada celda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#fffbeb] px-3 py-1.5 text-xs font-extrabold text-[#b45309] tabular-nums">
                Total por anuncio: {draftTotalRas} RAS
              </span>
              <button
                type="button"
                onClick={() => onSaveDefaultTemplate(draft, selectedPropertyCategory)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-bold text-white hover:bg-[#09643d]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar para «{activeCategoryMeta.shortLabel}»</span>
              </button>
            </div>
          </div>

          {/* Save / load named templates */}
          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <p className="mb-2 text-xs font-extrabold tracking-wide text-[#06143d] uppercase">
              Mis apuestas guardadas ({activeCategoryMeta.shortLabel})
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!templateName.trim()) return;
                onSaveNamedTemplate(templateName.trim(), draft, selectedPropertyCategory);
                setTemplateName('');
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={`Nombre de esta apuesta (ej: ${activeCategoryMeta.shortLabel} ideal)`}
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-[#d6dee8] bg-[#f8fafc] px-3 text-xs font-medium text-[#06143d] focus:border-[#0073b7] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!templateName.trim()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-3.5 text-xs font-bold text-white hover:bg-[#193561] disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar en listado</span>
              </button>
            </form>
            {relevantTemplates.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {relevantTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1 text-xs font-bold text-[#0f2342]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setDraft(buildDefaultDraftForQuestions(activeQuestions, tpl.selections))
                      }
                      className="hover:text-[#0073b7]"
                    >
                      Cargar: {tpl.name} (
                      {calculateBetStakeTotal(tpl.selections, activeQuestions)} RAS)
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar plantilla ${tpl.name}`}
                      onClick={() => onDeleteNamedTemplate(tpl.id)}
                      className="rounded p-0.5 text-[#64748b] hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Question groups */}
          <div className="space-y-3">
            {groupedQuestions.map((group) => (
              <section
                key={group.category}
                className="overflow-hidden rounded-xl border border-[#dce3ec] bg-white"
              >
                <div className="flex items-center justify-between border-b border-[#eef2f6] bg-[#f8fafc] px-4 py-2.5">
                  <h2 className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
                    {group.category}
                  </h2>
                  <span className="text-[10.5px] font-bold text-[#64748b]">
                    {group.items.length} {group.items.length === 1 ? 'pregunta' : 'preguntas'}
                  </span>
                </div>
                <div className="divide-y divide-[#eef2f6]">
                  {group.items.map((q) => {
                    const sel = draft[q.id] ?? {
                      enabled: false,
                      stake: q.defaultStake || 1,
                      prediction: 'si' as BinaryChoice,
                      ageRanges: [],
                    };
                    return (
                      <div key={q.id} className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={sel.enabled}
                              onChange={(e) =>
                                updateQuestionDraft(q.id, { enabled: e.target.checked })
                              }
                              className="mt-0.5 h-4 w-4 rounded border-[#cbd5e1] text-[#ff4d36] focus:ring-[#ff4d36]"
                            />
                            <span className="text-xs leading-snug font-semibold text-[#0f2342]">
                              {q.text}
                              {q.subTypes && q.subTypes.length > 0 && (
                                <span className="ml-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[9.5px] font-bold text-sky-900">
                                  {q.subTypes.join(' / ')}
                                </span>
                              )}
                              {q.isCustom && (
                                <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-900">
                                  Admin
                                </span>
                              )}
                            </span>
                          </label>

                          {q.kind === 'binary_prediction' && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestionDraft(q.id, { enabled: true, prediction: 'si' })
                                }
                                className={`h-7 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
                                  sel.enabled && sel.prediction !== 'no'
                                    ? 'bg-[#0b7a4b] text-white'
                                    : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:bg-slate-50'
                                }`}
                              >
                                SÍ
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestionDraft(q.id, { enabled: true, prediction: 'no' })
                                }
                                className={`h-7 rounded-md px-2.5 text-[11px] font-extrabold transition-colors ${
                                  sel.enabled && sel.prediction === 'no'
                                    ? 'bg-[#dc2626] text-white'
                                    : 'border border-[#dce3ec] bg-white text-[#4f6278] hover:bg-slate-50'
                                }`}
                              >
                                NO
                              </button>
                            </div>
                          )}

                          <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#92400e]">
                            <span>RAS:</span>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              value={sel.stake}
                              onChange={(e) => {
                                const val = Math.max(1, Math.floor(Number(e.target.value) || 1));
                                updateQuestionDraft(q.id, { stake: val });
                              }}
                              aria-label={`RAS a apostar en: ${q.text}`}
                              className="h-8 w-16 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2 text-center text-xs font-extrabold text-[#92400e] tabular-nums focus:border-[#d97706] focus:outline-none"
                            />
                          </label>
                        </div>

                        {q.kind === 'age_range' && (
                          <div className="mt-2.5 grid grid-cols-1 gap-1.5 pl-6 sm:grid-cols-2 lg:grid-cols-3">
                            {AGE_RANGE_OPTIONS.map((ageOpt) => {
                              const checked = (sel.ageRanges ?? []).includes(ageOpt.id);
                              return (
                                <label
                                  key={ageOpt.id}
                                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                                    checked
                                      ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                                      : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569] hover:bg-white'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleAgeOption(q.id, ageOpt.id)}
                                    className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
                                  />
                                  <span>{ageOpt.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Apuestas hechas y cuestionarios */}
      {activeTab === 'apuestas' && (
        <div className="space-y-3">
          {betList.length === 0 ? (
            <div className="rounded-xl border border-[#dce3ec] bg-white px-6 py-10 text-center">
              <p className="font-display text-base font-extrabold text-[#06143d]">
                Todavía no has hecho ninguna apuesta en anuncios
              </p>
              <p className="mt-1 text-sm text-[#5c6f84]">
                Activa el juego y entra en cualquier anuncio (vivienda, habitación, garaje, local, etc.) para apostar tus RAS a lo que responderá el propietario.
              </p>
            </div>
          ) : (
            betList.map((bet) => {
              const isResolving = resolvingBetId === bet.listingId;
              const isResolved = Boolean(bet.resolvedAt);
              const betMeta = bet.propertyCategory
                ? getQueMeDiraCategoryMeta(bet.propertyCategory)
                : null;
              const selectionEntries = Object.entries(bet.selections).filter(
                ([, sel]) => sel.enabled
              );

              return (
                <article
                  key={bet.listingId}
                  className="rounded-xl border border-[#dce3ec] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#64748b]">
                        {bet.listingRef}
                        {betMeta ? ` · ${bet.propertySubType || betMeta.shortLabel}` : ''}
                        {' · '}
                        {bet.listingCity} ·{' '}
                        {new Date(bet.placedAt).toLocaleString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <h3 className="font-display text-base font-extrabold text-[#06143d]">
                        {bet.listingTitle}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1 rounded bg-[#eef2f6] px-2 py-0.5 text-[#0f2342]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>Bloqueada · {bet.totalStaked} RAS apostados</span>
                        </span>
                        {isResolved && (
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                              (bet.netDelta ?? 0) >= 0
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-rose-50 text-rose-800'
                            }`}
                          >
                            {(bet.netDelta ?? 0) >= 0 ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {bet.hitsCount}/{bet.totalBetsCount} aciertos ·{' '}
                              {(bet.netDelta ?? 0) >= 0 ? '+' : ''}
                              {bet.netDelta} RAS
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {!isResolved && !isResolving && (
                      <button
                        type="button"
                        onClick={() => handleOpenResolve(bet)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-bold text-white hover:bg-[#09643d]"
                      >
                        <span>Rellenar cuestionario</span>
                      </button>
                    )}
                  </div>

                  {isResolving && (
                    <div className="mt-3 space-y-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3">
                      <p className="text-xs font-extrabold text-[#065f46]">
                        Marca lo que realmente te respondió el propietario para saber si ganas:
                      </p>
                      {selectionEntries.map(([qId, sel]) => {
                        const q = questions.find((item) => item.id === qId);
                        if (!q) return null;
                        if (q.kind === 'age_range') {
                          return (
                            <div
                              key={qId}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                            >
                              <span className="font-semibold text-[#0f2342]">
                                {q.text} ({sel.stake} RAS)
                              </span>
                              <select
                                value={resolveAge}
                                onChange={(e) => setResolveAge(e.target.value)}
                                className="h-8 rounded-lg border border-[#cbd5e1] px-2 text-xs font-bold text-[#06143d]"
                              >
                                {AGE_RANGE_OPTIONS.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        }
                        const val = resolveBinary[qId] ?? 'si';
                        return (
                          <div
                            key={qId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                          >
                            <span className="min-w-0 flex-1 font-semibold text-[#0f2342]">
                              {q.text} ({sel.stake} RAS · dijiste{' '}
                              <strong className="uppercase">{sel.prediction}</strong>)
                            </span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setResolveBinary((prev) => ({ ...prev, [qId]: 'si' }))
                                }
                                className={`h-7 rounded px-2.5 text-[11px] font-extrabold ${
                                  val === 'si'
                                    ? 'bg-[#0b7a4b] text-white'
                                    : 'border border-[#dce3ec] text-[#4f6278]'
                                }`}
                              >
                                Dijo SÍ
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setResolveBinary((prev) => ({ ...prev, [qId]: 'no' }))
                                }
                                className={`h-7 rounded px-2.5 text-[11px] font-extrabold ${
                                  val === 'no'
                                    ? 'bg-[#dc2626] text-white'
                                    : 'border border-[#dce3ec] text-[#4f6278]'
                                }`}
                              >
                                Dijo NO
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setResolvingBetId(null)}
                          className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#4f6278]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitResolve(bet)}
                          className="h-8 rounded-lg bg-[#0b7a4b] px-4 text-xs font-bold text-white hover:bg-[#09643d]"
                        >
                          Calcular resultado
                        </button>
                      </div>
                    </div>
                  )}

                  {isResolved && bet.results && (
                    <div className="mt-3 space-y-1.5 border-t border-[#eef2f6] pt-3">
                      {Object.values(bet.results).map((res) => {
                        const q = questions.find((item) => item.id === res.questionId);
                        return (
                          <div
                            key={res.questionId}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="min-w-0 truncate text-[#334155]">
                              {q?.text ?? res.questionId}
                            </span>
                            <span
                              className={`shrink-0 font-extrabold tabular-nums ${
                                res.won ? 'text-[#0b7a4b]' : 'text-[#dc2626]'
                              }`}
                            >
                              {res.won ? `Acertada +${res.net} RAS` : `Fallada ${res.net} RAS`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: Admin Listado Madre */}
      {isAdmin && activeTab === 'admin' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddMaster}
            className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#7c2d12]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Añadir nueva predicción al listado «madre»</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <select
                value={newTargetType}
                onChange={(e) =>
                  setNewTargetType(e.target.value as QueMeDiraPropertyCategory | 'all')
                }
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              >
                <option value="all">Todos los tipos de inmueble</option>
                {QUE_ME_DIRA_CATEGORIES.map((meta) => (
                  <option key={meta.id} value={meta.id}>
                    {meta.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Sección (ej: 2. Condiciones económicas)"
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              />
              <select
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as QueMeDiraQuestionKind)}
                className="h-9 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
              >
                <option value="binary_prediction">Predicción SÍ / NO</option>
                <option value="age_range">Selector de rango de edad</option>
              </select>
            </div>
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Ej: ¿Incluye plaza de garaje en el precio?"
              required
              className="h-10 w-full rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-[#06143d]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#7c2d12]">
                <span>RAS por defecto:</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={newDefaultStake}
                  onChange={(e) =>
                    setNewDefaultStake(Math.max(1, Math.floor(Number(e.target.value) || 1)))
                  }
                  className="h-8 w-16 rounded-lg border border-amber-300 bg-white px-2 text-center text-xs font-extrabold"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#7c2d12] px-4 text-xs font-bold text-white hover:bg-[#5c200d]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Añadir al listado madre</span>
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
            <h2 className="mb-2 text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
              Preguntas personalizadas añadidas por Admin
            </h2>
            {questions.filter((q) => q.isCustom).length === 0 ? (
              <p className="text-xs text-[#64748b]">
                Aún no se han añadido preguntas extra sobre las {questions.length} preguntas base.
              </p>
            ) : (
              <ul className="divide-y divide-[#eef2f6]">
                {questions
                  .filter((q) => q.isCustom)
                  .map((q) => (
                    <li key={q.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <span className="min-w-0 flex-1 text-[#0f2342]">
                        <strong className="text-[#7c2d12]">
                          [
                          {(q.propertyCategories ?? ['habitacion'])
                            .map((c) => getQueMeDiraCategoryMeta(c).shortLabel)
                            .join(', ')}{' '}
                          · {q.category}]
                        </strong>{' '}
                        {q.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomMasterQuestion(q.id)}
                        aria-label={`Eliminar pregunta ${q.text}`}
                        className="rounded p-1 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
