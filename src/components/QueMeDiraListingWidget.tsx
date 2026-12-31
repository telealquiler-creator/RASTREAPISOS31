import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Lock,
  Save,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  AGE_RANGE_OPTIONS,
  type BinaryChoice,
  type ListingBetRecord,
  type QueMeDiraPropertyCategory,
  type QueMeDiraQuestion,
  type QueMeDiraUserState,
  type QuestionBetSelection,
  buildDefaultDraftForQuestions,
  calculateBetStakeTotal,
  getDefaultTemplateForCategory,
  getQueMeDiraCategoryMeta,
} from '../lib/queMeDira';

interface QueMeDiraListingWidgetProps {
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  propertyCategory: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  questions: QueMeDiraQuestion[];
  userState: QueMeDiraUserState;
  availableRas: number;
  existingBet?: ListingBetRecord | null;
  onSetEnabled: (enabled: boolean) => void;
  onPlaceBet: (payload: {
    listingId: string;
    listingRef: string;
    listingTitle: string;
    listingCity: string;
    propertyCategory: QueMeDiraPropertyCategory;
    propertySubType?: string;
    operation?: string;
    selections: Record<string, QuestionBetSelection>;
    saveAsDefault: boolean;
  }) => void;
  onResolveBet: (
    listingId: string,
    actualBinaryAnswers: Record<string, BinaryChoice>,
    actualAgeRange?: string
  ) => void;
  onOpenFullGame: () => void;
}

export function QueMeDiraListingWidget({
  listingId,
  listingRef,
  listingTitle,
  listingCity,
  propertyCategory,
  propertySubType,
  operation,
  questions,
  userState,
  availableRas,
  existingBet,
  onSetEnabled,
  onPlaceBet,
  onResolveBet,
  onOpenFullGame,
}: QueMeDiraListingWidgetProps) {
  const [expanded, setExpanded] = useState(false);
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const categoryMeta = useMemo(
    () => getQueMeDiraCategoryMeta(propertyCategory),
    [propertyCategory]
  );

  const [draft, setDraft] = useState<Record<string, QuestionBetSelection>>(() =>
    buildDefaultDraftForQuestions(
      questions,
      getDefaultTemplateForCategory(userState, propertyCategory)
    )
  );
  const [resolveBinary, setResolveBinary] = useState<Record<string, BinaryChoice>>({});
  const [resolveAge, setResolveAge] = useState<string>('18_indiferente');
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);

  useEffect(() => {
    setDraft(
      buildDefaultDraftForQuestions(
        questions,
        getDefaultTemplateForCategory(userState, propertyCategory)
      )
    );
    // Keep draft synced if category/questions change for the same listing card
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyCategory, listingId]);

  const groupedQuestions = useMemo(() => {
    const groups: Array<{ category: string; items: QueMeDiraQuestion[] }> = [];
    const byCat = new Map<string, QueMeDiraQuestion[]>();
    for (const q of questions) {
      const arr = byCat.get(q.category) ?? [];
      arr.push(q);
      byCat.set(q.category, arr);
    }
    for (const [category, items] of byCat.entries()) {
      groups.push({ category, items });
    }
    return groups;
  }, [questions]);

  const draftTotalRas = useMemo(
    () => calculateBetStakeTotal(draft, questions),
    [draft, questions]
  );

  const typeBadgeLabel =
    propertySubType &&
    propertySubType.toLowerCase() !== categoryMeta.shortLabel.toLowerCase()
      ? `${categoryMeta.shortLabel} · ${propertySubType}`
      : categoryMeta.shortLabel;

  // If user has never been asked, show crisp motivational invitation
  if (userState.enabled === null) {
    return (
      <div className="mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb] px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Trophy className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
            <p className="text-[11.5px] font-bold leading-snug text-[#78350f]">
              Juego <strong>¿QUÉ ME DIRÁ?</strong> ({typeBadgeLabel}): ¿Quieres apostar
              con tus <strong>RAS</strong> ({availableRas} disp.) a lo que te dirá el propietario?
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-testid={`qmd-activate-yes-${listingId}`}
              onClick={() => onSetEnabled(true)}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#d97706] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#b45309]"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>SÍ, apostar</span>
            </button>
            <button
              type="button"
              onClick={() => onSetEnabled(false)}
              className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-white px-2 text-[11px] font-bold text-[#78350f] hover:bg-amber-100"
            >
              Ahora no
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Disabled state: compact opt-in link
  if (userState.enabled === false) {
    return (
      <div className="mt-2 flex items-center justify-between rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1.5 text-[11px]">
        <span className="font-semibold text-[#64748b]">
          Juego ¿QUÉ ME DIRÁ? desactivado
        </span>
        <button
          type="button"
          onClick={() => onSetEnabled(true)}
          className="font-extrabold text-[#b45309] hover:underline"
        >
          Activar juego
        </button>
      </div>
    );
  }

  // Already bet & locked state
  if (existingBet) {
    const isResolved = Boolean(existingBet.resolvedAt);
    const activeEntries = Object.entries(existingBet.selections).filter(
      ([, s]) => s.enabled
    );

    return (
      <div className="mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#78350f]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              ¿QUÉ ME DIRÁ? · {typeBadgeLabel}: {existingBet.totalStaked} RAS bloqueados
            </span>
            {isResolved && (
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                  (existingBet.netDelta ?? 0) >= 0
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                {(existingBet.netDelta ?? 0) >= 0 ? (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <XCircle className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {existingBet.hitsCount}/{existingBet.totalBetsCount} ·{' '}
                  {(existingBet.netDelta ?? 0) >= 0 ? '+' : ''}
                  {existingBet.netDelta} RAS
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isResolved && (
              <button
                type="button"
                onClick={() => {
                  const init: Record<string, BinaryChoice> = {};
                  for (const [k, v] of Object.entries(existingBet.selections)) {
                    if (v.prediction) init[k] = v.prediction;
                  }
                  setResolveBinary(init);
                  setShowQuestionnaire((prev) => !prev);
                }}
                className="h-7 rounded-lg bg-[#0b7a4b] px-2.5 text-[11px] font-bold text-white hover:bg-[#09643d]"
              >
                {showQuestionnaire ? 'Ocultar' : 'Rellenar cuestionario'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenFullGame}
              className="text-[11px] font-bold text-[#0073b7] hover:underline"
            >
              Ver panel
            </button>
          </div>
        </div>

        {showQuestionnaire && !isResolved && (
          <div className="mt-2.5 space-y-1.5 border-t border-amber-200 pt-2.5">
            {activeEntries.map(([qId]) => {
              const q = questions.find((item) => item.id === qId);
              if (!q) return null;
              if (q.kind === 'age_range') {
                return (
                  <div
                    key={qId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-semibold text-[#0f2342]">{q.text}</span>
                    <select
                      value={resolveAge}
                      onChange={(e) => setResolveAge(e.target.value)}
                      className="h-7 rounded border border-[#cbd5e1] px-2 text-[11px] font-bold"
                    >
                      {AGE_RANGE_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                >
                  <span className="min-w-0 flex-1 font-semibold text-[#0f2342]">
                    {q.text}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setResolveBinary((p) => ({ ...p, [qId]: 'si' }))}
                      className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                        val === 'si' ? 'bg-[#0b7a4b] text-white' : 'border border-[#dce3ec]'
                      }`}
                    >
                      SÍ
                    </button>
                    <button
                      type="button"
                      onClick={() => setResolveBinary((p) => ({ ...p, [qId]: 'no' }))}
                      className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                        val === 'no' ? 'bg-[#dc2626] text-white' : 'border border-[#dce3ec]'
                      }`}
                    >
                      NO
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  onResolveBet(listingId, resolveBinary, resolveAge);
                  setShowQuestionnaire(false);
                }}
                className="h-8 rounded-lg bg-[#0b7a4b] px-3 text-[11px] font-bold text-white hover:bg-[#09643d]"
              >
                Comprobar si gané
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active & ready to bet
  return (
    <div className="mt-2.5 rounded-xl border border-amber-300 bg-[#fffbeb]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex flex-wrap items-center gap-1.5 text-left text-[11.5px] font-extrabold text-[#92400e]"
        >
          <Coins className="h-3.5 w-3.5 text-[#d97706]" aria-hidden="true" />
          <span>¿QUÉ ME DIRÁ? · {typeBadgeLabel}</span>
          <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
            {questions.length} preg. · {availableRas} RAS disp.
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <div className="flex items-center gap-2 text-[10.5px]">
          <button
            type="button"
            onClick={onOpenFullGame}
            className="font-bold text-[#0073b7] hover:underline"
          >
            Plantilla
          </button>
          <button
            type="button"
            onClick={() => onSetEnabled(false)}
            className="font-semibold text-[#78350f] hover:underline"
          >
            Desactivar
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-2 border-t border-amber-200 bg-white px-3 py-2.5">
          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
            {groupedQuestions.map((group) => (
              <div key={group.category} className="space-y-1">
                <p className="sticky top-0 z-[1] rounded bg-[#f1f5f9] px-2 py-1 text-[10.5px] font-extrabold tracking-wide text-[#0f2342] uppercase">
                  {group.category}
                </p>
                {group.items.map((q) => {
                  const sel = draft[q.id] ?? {
                    enabled: false,
                    stake: q.defaultStake || 1,
                    prediction: 'si' as BinaryChoice,
                    ageRanges: [],
                  };
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-[#eef2f6] bg-[#f8fafc] p-2 text-[11px]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-1.5">
                          <input
                            type="checkbox"
                            checked={sel.enabled}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                [q.id]: { ...sel, enabled: e.target.checked },
                              }))
                            }
                            className="mt-0.5 h-3.5 w-3.5 rounded text-[#ff4d36]"
                          />
                          <span className="leading-snug font-semibold text-[#0f2342]">
                            {q.text}
                          </span>
                        </label>
                        {q.kind === 'binary_prediction' && (
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [q.id]: { ...sel, enabled: true, prediction: 'si' },
                                }))
                              }
                              className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                                sel.enabled && sel.prediction !== 'no'
                                  ? 'bg-[#0b7a4b] text-white'
                                  : 'border border-[#dce3ec] bg-white text-[#4f6278]'
                              }`}
                            >
                              SÍ
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [q.id]: { ...sel, enabled: true, prediction: 'no' },
                                }))
                              }
                              className={`h-6 rounded px-2 text-[10px] font-extrabold ${
                                sel.enabled && sel.prediction === 'no'
                                  ? 'bg-[#dc2626] text-white'
                                  : 'border border-[#dce3ec] bg-white text-[#4f6278]'
                              }`}
                            >
                              NO
                            </button>
                          </div>
                        )}
                        <label className="flex items-center gap-1 text-[10px] font-bold text-[#92400e]">
                          <span>RAS</span>
                          <input
                            type="number"
                            min={1}
                            max={200}
                            value={sel.stake}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                [q.id]: {
                                  ...sel,
                                  stake: Math.max(1, Math.floor(Number(e.target.value) || 1)),
                                },
                              }))
                            }
                            className="h-6 w-12 rounded border border-amber-300 bg-[#fffbeb] px-1 text-center text-[11px] font-extrabold text-[#92400e] tabular-nums"
                          />
                        </label>
                      </div>
                      {q.kind === 'age_range' && sel.enabled && (
                        <div className="mt-1.5 grid grid-cols-1 gap-1 pl-5 sm:grid-cols-2">
                          {AGE_RANGE_OPTIONS.map((ageOpt) => {
                            const checked = (sel.ageRanges ?? []).includes(ageOpt.id);
                            return (
                              <label
                                key={ageOpt.id}
                                className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#334155]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextSet = new Set(sel.ageRanges ?? []);
                                    if (nextSet.has(ageOpt.id)) nextSet.delete(ageOpt.id);
                                    else nextSet.add(ageOpt.id);
                                    setDraft((prev) => ({
                                      ...prev,
                                      [q.id]: { ...sel, ageRanges: Array.from(nextSet) },
                                    }));
                                  }}
                                  className="h-3 w-3 rounded text-[#0b7a4b]"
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
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f6] pt-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
              <input
                type="checkbox"
                checked={saveAsDefault}
                onChange={(e) => setSaveAsDefault(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-[#0b7a4b]"
              />
              <Save className="h-3 w-3" aria-hidden="true" />
              <span>Guardar para futuros «{categoryMeta.shortLabel}»</span>
            </label>
            <button
              type="button"
              disabled={draftTotalRas <= 0 || draftTotalRas > availableRas}
              onClick={() => {
                onPlaceBet({
                  listingId,
                  listingRef,
                  listingTitle,
                  listingCity,
                  propertyCategory,
                  propertySubType,
                  operation,
                  selections: draft,
                  saveAsDefault,
                });
                setExpanded(false);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#d97706] px-3 text-[11px] font-extrabold text-white hover:bg-[#b45309] disabled:opacity-45"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Confirmar apuesta ({draftTotalRas} RAS)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
