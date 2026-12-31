import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSavedFilterSummary,
  createSavedFilterPreset,
  sanitizeSavedFilters,
} from './savedFilters';
import {
  getListingDistanceFromPointKm,
  isListingWithinNearby,
} from './nearbySearch';
import {
  AGE_RANGE_OPTIONS,
  ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
  DEFAULT_QUE_ME_DIRA_QUESTIONS,
  QMD_PROMO_COOLDOWN_MS,
  QUE_ME_DIRA_CATEGORIES,
  calculateAssignedRasPool,
  computeRasSummary,
  createEmptyQueMeDiraState,
  createMasterQuestion,
  getDefaultTemplateForCategory,
  getQuestionsForPropertyCategory,
  placeListingBet,
  resolveListingBet,
  resolveQueMeDiraPropertyCategory,
  shouldAutoShowQueMeDiraPromo,
} from './queMeDira';
import { parseLocalLupaCommand } from './lupaAssistant';
import { DEFAULT_FILTERS } from './storage';
import { formatStreetAddress } from './listingFilters';
import {
  DEFAULT_AI_SETTINGS,
  countActiveAiFeatures,
  isAiFeatureActive,
  sanitizeAiSettings,
} from './aiSettings';
import {
  inferImageMimeType,
  isSupportedPhotoFileName,
} from './listingPhotos';

test('savedFilters creates, summarizes and sanitizes filter presets', () => {
  const preset = createSavedFilterPreset({
    name: 'Habitaciones Benimaclet',
    filters: {
      ...DEFAULT_FILTERS,
      neighborhoods: ['Benimaclet'],
      maxPrice: '450',
      onlyVerified: true,
    },
    selectedOperations: ['Alquiler'],
    selectedPropertyTypes: ['Habitación'],
    nearby: { lat: 39.4857, lng: -0.3596, radiusKm: 3, label: 'tu ubicación' },
  });

  const summary = buildSavedFilterSummary(preset);
  assert.ok(summary.some((s) => s.includes('Alquiler')));
  assert.ok(summary.some((s) => s.includes('Habitación')));
  assert.ok(summary.some((s) => s.includes('Benimaclet')));
  assert.ok(summary.some((s) => s.includes('3 km')));
  assert.ok(summary.some((s) => s.includes('450 €')));
  assert.ok(summary.some((s) => s.includes('Solo verificados')));

  const sanitized = sanitizeSavedFilters([preset, { broken: true }]);
  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].name, 'Habitaciones Benimaclet');
});

test('nearbySearch filters listings by radius accurately', () => {
  const valenciaCenter = { lat: 39.4699, lng: -0.3763 };
  const closeListing = {
    id: 'l1',
    reference: 1,
    neighborhood: 'Russafa',
    city: 'València',
    province: 'Valencia',
  };
  const farListing = {
    id: 'l2',
    reference: 2,
    neighborhood: '',
    city: 'Madrid',
    province: 'Madrid',
  };

  const dClose = getListingDistanceFromPointKm(closeListing, valenciaCenter);
  const dFar = getListingDistanceFromPointKm(farListing, valenciaCenter);
  assert.ok(dClose < 5);
  assert.ok(dFar > 200);

  assert.equal(
    isListingWithinNearby(closeListing, {
      ...valenciaCenter,
      radiusKm: 5,
      label: 'mi ubicación',
    }),
    true
  );
  assert.equal(
    isListingWithinNearby(farListing, {
      ...valenciaCenter,
      radiusKm: 5,
      label: 'mi ubicación',
    }),
    false
  );
});

test('parseLocalLupaCommand detects nearby radius, saved filters and Qué me dirá game', () => {
  const ctx = {
    provinces: ['Valencia'],
    cities: ['València'],
    neighborhoods: ['Benimaclet', 'Russafa'],
    totalListings: 100,
    filteredCount: 50,
  };

  const nearbyRes = parseLocalLupaCommand('habitaciones cerca de mi en 3 km', ctx);
  assert.equal(nearbyRes.matched, true);
  assert.ok(nearbyRes.actions.some((a) => a.type === 'search_nearby' && a.radiusKm === 3));

  const savedRes = parseLocalLupaCommand('ver mis filtros preferidos', ctx);
  assert.equal(savedRes.matched, true);
  assert.ok(
    savedRes.actions.some((a) => a.type === 'navigate' && a.view === 'filtros-preferidos')
  );

  const gameRes = parseLocalLupaCommand('abrir juego que me dira con RAS', ctx);
  assert.equal(gameRes.matched, true);
  assert.ok(gameRes.actions.some((a) => a.type === 'navigate' && a.view === 'que-me-dira'));
});

test('queMeDira allocates RAS pools, locks bets, prevents edits, resolves payouts and supports admin master list', () => {
  // Master list includes all requested binary categories + complete age options
  assert.ok(DEFAULT_QUE_ME_DIRA_QUESTIONS.length >= 28);
  assert.ok(AGE_RANGE_OPTIONS.some((a) => a.id === '18_indiferente'));
  assert.ok(AGE_RANGE_OPTIONS.some((a) => a.id === '88_98'));

  const trialPool = calculateAssignedRasPool({
    plan: 'trial',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  const freemiumPool = calculateAssignedRasPool({
    plan: 'freemium',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  const premiumPool = calculateAssignedRasPool({
    plan: 'premium',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  assert.equal(trialPool.assignedTotal, DEFAULT_QUE_ME_DIRA_QUESTIONS.length);
  assert.equal(freemiumPool.assignedTotal, 2000);
  assert.equal(premiumPool.assignedTotal, 6000);

  const adminQ = createMasterQuestion({
    category: 'Gastos',
    text: 'Incluye internet en el alquiler.',
    kind: 'binary_prediction',
    defaultStake: 2,
    createdBy: 'admin@rastreapisos.com',
  });
  const allQuestions = [...DEFAULT_QUE_ME_DIRA_QUESTIONS, adminQ];

  const initial = createEmptyQueMeDiraState();
  const initialSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: initial,
  });
  assert.equal(initialSummary.availableRas, 1000);

  const placed = placeListingBet({
    state: initial,
    availableRas: initialSummary.availableRas,
    listingId: 'room-1',
    listingRef: 'RP-0001',
    listingTitle: 'Benimaclet · 400 €',
    listingCity: 'València',
    questions: allQuestions,
    saveAsDefault: true,
    selections: {
      qmd_responde_si: { enabled: true, stake: 5, prediction: 'si' },
      qmd_mascotas_si: { enabled: true, stake: 3, prediction: 'no' },
      qmd_edad_admitida: { enabled: true, stake: 2, ageRanges: ['18_28', '28_38'] },
    },
  });
  assert.equal(placed.ok, true);
  if (!placed.ok) return;
  assert.equal(placed.bet.totalStaked, 10);
  assert.equal(placed.bet.locked, true);

  // Attempting to modify an already placed bet is rejected
  const duplicate = placeListingBet({
    state: placed.nextState,
    availableRas: 990,
    listingId: 'room-1',
    listingRef: 'RP-0001',
    listingTitle: 'Benimaclet · 400 €',
    listingCity: 'València',
    questions: allQuestions,
    selections: { qmd_responde_si: { enabled: true, stake: 1, prediction: 'no' } },
  });
  assert.equal(duplicate.ok, false);

  const afterBetSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: placed.nextState,
  });
  assert.equal(afterBetSummary.availableRas, 990);
  assert.equal(afterBetSummary.totalStakedPending, 10);

  // Resolve: qmd_responde_si won (+5), qmd_mascotas_si lost (-3), age won (+2) => net +4
  const resolved = resolveListingBet({
    state: placed.nextState,
    listingId: 'room-1',
    actualBinaryAnswers: {
      qmd_responde_si: 'si',
      qmd_mascotas_si: 'si', // predicted 'no' -> loss
    },
    actualAgeRange: '18_28',
  });
  assert.equal(resolved.ok, true);
  if (!resolved.ok) return;
  assert.equal(resolved.bet.hitsCount, 2);
  assert.equal(resolved.bet.totalBetsCount, 3);
  assert.equal(resolved.bet.netDelta, 4);

  const finalSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: resolved.nextState,
  });
  assert.equal(finalSummary.availableRas, 1004);
  assert.equal(finalSummary.netFromResolved, 4);
});

test('formatStreetAddress capitalizes the first letter of the first word', () => {
  assert.equal(formatStreetAddress('calle San Antonio'), 'Calle San Antonio');
  assert.equal(
    formatStreetAddress('  avenida del General Avilés'),
    'Avenida del General Avilés'
  );
  assert.equal(formatStreetAddress('plaza de España'), 'Plaza de España');
  assert.equal(formatStreetAddress(''), '');
});

test('shouldAutoShowQueMeDiraPromo respects active game, never-show-again, session cap and cooldown', () => {
  const baseNow = 1_700_000_000_000;
  // First visit, never shown, not enabled
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: null,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    true
  );
  // Already active
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: true,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // User opted out permanently
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: { neverShowAgain: true, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // Already shown in current session
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: null,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: true,
      nowMs: baseNow,
    }),
    false
  );
  // Within cooldown
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: { neverShowAgain: false, lastShownAt: baseNow - 60_000 },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // After cooldown elapsed
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: {
        neverShowAgain: false,
        lastShownAt: baseNow - QMD_PROMO_COOLDOWN_MS - 1,
      },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    true
  );
});

test('aiSettings keeps all AI features off by default and gates each feature strictly by masterEnabled', () => {
  assert.equal(DEFAULT_AI_SETTINGS.masterEnabled, false);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'lupaAssistant'), false);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'legalAi'), false);
  assert.equal(countActiveAiFeatures(DEFAULT_AI_SETTINGS), 0);

  const partialMasterOff = sanitizeAiSettings({
    masterEnabled: false,
    features: { screenshotExtraction: true, lupaAssistant: true, legalAi: false },
  });
  assert.equal(isAiFeatureActive(partialMasterOff, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(partialMasterOff, 'lupaAssistant'), false);
  assert.equal(countActiveAiFeatures(partialMasterOff), 0);

  const selectiveOn = sanitizeAiSettings({
    masterEnabled: true,
    features: { screenshotExtraction: false, lupaAssistant: true, legalAi: false },
  });
  assert.equal(isAiFeatureActive(selectiveOn, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(selectiveOn, 'lupaAssistant'), true);
  assert.equal(isAiFeatureActive(selectiveOn, 'legalAi'), false);
  assert.equal(countActiveAiFeatures(selectiveOn), 1);
});

test('listingPhotos filters valid image files inside zip archives and infers MIME types', () => {
  assert.equal(isSupportedPhotoFileName('salon.jpg'), true);
  assert.equal(isSupportedPhotoFileName('fotos/cocina.PNG'), true);
  assert.equal(isSupportedPhotoFileName('habitacion.webp'), true);
  assert.equal(isSupportedPhotoFileName('__MACOSX/._salon.jpg'), false);
  assert.equal(isSupportedPhotoFileName('documento.pdf'), false);
  assert.equal(isSupportedPhotoFileName('notas.txt'), false);

  assert.equal(inferImageMimeType('a.png'), 'image/png');
  assert.equal(inferImageMimeType('b.webp'), 'image/webp');
  assert.equal(inferImageMimeType('c.gif'), 'image/gif');
  assert.equal(inferImageMimeType('d.jpg'), 'image/jpeg');
});

test('queMeDira categorizes questions across all property types and subtypes accurately', () => {
  // Operation & subtype resolution
  assert.equal(resolveQueMeDiraPropertyCategory('Habitación', 'Alquiler'), 'habitacion');
  assert.equal(resolveQueMeDiraPropertyCategory('Piso', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Ático', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Dúplex', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Piso', 'Venta'), 'vivienda_venta');
  assert.equal(resolveQueMeDiraPropertyCategory('Casa / Chalet', 'Venta'), 'vivienda_venta');
  assert.equal(resolveQueMeDiraPropertyCategory('Garaje / Parking', 'Alquiler'), 'garaje');
  assert.equal(resolveQueMeDiraPropertyCategory('Local comercial', 'Alquiler'), 'local');
  assert.equal(resolveQueMeDiraPropertyCategory('Oficina', 'Alquiler'), 'oficina');
  assert.equal(resolveQueMeDiraPropertyCategory('Nave industrial', 'Alquiler'), 'nave');
  assert.equal(resolveQueMeDiraPropertyCategory('Trastero', 'Alquiler'), 'trastero');
  assert.equal(resolveQueMeDiraPropertyCategory('Terreno / Parcela', 'Venta'), 'terreno');
  assert.equal(resolveQueMeDiraPropertyCategory('Edificio', 'Venta'), 'edificio');

  // Every property category has a substantial, dedicated question bank
  for (const meta of QUE_ME_DIRA_CATEGORIES) {
    const qs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, meta.id);
    assert.ok(qs.length >= 10, `${meta.id} should have >= 10 questions, got ${qs.length}`);
  }

  // Vivienda alquiler matches user specification (no solo chicos/chicas, includes compartir piso, seguro de impago & garaje)
  const pisoQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Piso'
  );
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('seguro de impago')));
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('compartir piso')));
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('garaje en el precio')));
  assert.ok(!pisoQs.some((q) => q.text.toLowerCase().includes('solo admite chicos')));
  assert.ok(!pisoQs.some((q) => q.text.toLowerCase().includes('solo admite chicas')));
  assert.ok(!pisoQs.some((q) => q.id === 'qmd_viv_subtipo_mantenimiento_jardin'));

  // Subtype-specific extras appear on Ático and Casa / Chalet
  const aticoQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Ático'
  );
  assert.ok(aticoQs.some((q) => q.id === 'qmd_viv_subtipo_terraza_privativa'));

  const chaletQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Casa / Chalet'
  );
  assert.ok(chaletQs.some((q) => q.id === 'qmd_viv_subtipo_mantenimiento_jardin'));

  // Garaje & Local tailored content
  const garajeQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'garaje');
  assert.ok(garajeQs.some((q) => q.text.toLowerCase().includes('coche grande')));
  assert.ok(garajeQs.some((q) => q.text.toLowerCase().includes('coche eléctrico')));
  assert.ok(!garajeQs.some((q) => q.kind === 'age_range'));

  const localQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'local');
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('salida de humos')));
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('traspaso')));
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('carencia')));

  // Per-category default templates stay isolated
  const placedGaraje = placeListingBet({
    state: createEmptyQueMeDiraState(),
    availableRas: 100,
    listingId: 'gar-1',
    listingRef: 'RP-9001',
    listingTitle: 'Garaje Russafa',
    listingCity: 'València',
    propertyCategory: 'garaje',
    propertySubType: 'Garaje / Parking',
    operation: 'Alquiler',
    saveAsDefault: true,
    questions: garajeQs,
    selections: {
      qmd_gar_coche_grande: { enabled: true, stake: 2, prediction: 'si' },
    },
  });
  assert.equal(placedGaraje.ok, true);
  if (!placedGaraje.ok) return;
  assert.equal(
    getDefaultTemplateForCategory(placedGaraje.nextState, 'garaje').qmd_gar_coche_grande?.stake,
    2
  );
  assert.equal(placedGaraje.nextState.betsByListingId['gar-1'].propertyCategory, 'garaje');
});
