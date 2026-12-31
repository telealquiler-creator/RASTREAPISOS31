export const RAS_CURRENCY_NAME = 'RAS';

export const AGE_RANGE_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: '18_indiferente', label: '18 años en adelante o indiferente' },
  { id: '18_28', label: '18 años a 28 años máximo' },
  { id: '28_38', label: '28 años a 38 años máximo' },
  { id: '38_48', label: '38 años a 48 años máximo' },
  { id: '48_58', label: '48 años a 58 años máximo' },
  { id: '58_68', label: '58 años a 68 años máximo' },
  { id: '68_78', label: '68 años a 78 años máximo' },
  { id: '78_88', label: '78 años a 88 años máximo' },
  { id: '88_98', label: '88 años a 98 años máximo' },
];

export type QueMeDiraQuestionKind = 'binary_prediction' | 'age_range';

export type QueMeDiraPropertyCategory =
  | 'habitacion'
  | 'vivienda'
  | 'vivienda_venta'
  | 'garaje'
  | 'local'
  | 'oficina'
  | 'nave'
  | 'trastero'
  | 'terreno'
  | 'edificio';

export interface QueMeDiraCategoryMeta {
  id: QueMeDiraPropertyCategory;
  label: string;
  shortLabel: string;
  description: string;
  operationLabel: 'Alquiler' | 'Venta' | 'Alquiler / Venta';
  subTypes: ReadonlyArray<string>;
}

export const QUE_ME_DIRA_CATEGORIES: ReadonlyArray<QueMeDiraCategoryMeta> = [
  {
    id: 'habitacion',
    label: 'Habitación (Alquiler)',
    shortLabel: 'Habitación',
    description: 'Preguntas adaptadas al alquiler de habitaciones: convivencia, género, estudiantes, parejas y suministros.',
    operationLabel: 'Alquiler',
    subTypes: ['Habitación'],
  },
  {
    id: 'vivienda',
    label: 'Vivienda en alquiler',
    shortLabel: 'Vivienda',
    description: 'Pisos, apartamentos, estudios, áticos, dúplex y casas/chalets en alquiler (incluye extras por subtipo).',
    operationLabel: 'Alquiler',
    subTypes: [
      'Piso',
      'Apartamento',
      'Estudio',
      'Ático',
      'Dúplex',
      'Casa / Chalet',
      'Casa adosada',
      'Casa de campo',
    ],
  },
  {
    id: 'vivienda_venta',
    label: 'Inmueble en venta',
    shortLabel: 'Venta',
    description: 'Viviendas y otros inmuebles residenciales en venta: negociación, arras, hipoteca, cargas, ITE y entrega.',
    operationLabel: 'Venta',
    subTypes: [
      'Piso',
      'Apartamento',
      'Estudio',
      'Ático',
      'Dúplex',
      'Casa / Chalet',
      'Casa adosada',
      'Casa de campo',
    ],
  },
  {
    id: 'garaje',
    label: 'Garaje / Parking',
    shortLabel: 'Garaje',
    description: 'Preguntas específicas de plazas de garaje: tamaño de coche, mando, puerta automática, cargador eléctrico y acceso 24h.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Garaje / Parking'],
  },
  {
    id: 'local',
    label: 'Local comercial',
    shortLabel: 'Local',
    description: 'Fianza de uso distinto, traspaso, carencia de obras, salida de humos, licencia de actividad y suministros.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Local comercial'],
  },
  {
    id: 'oficina',
    label: 'Oficina',
    shortLabel: 'Oficina',
    description: 'Condiciones profesionales: factura con IVA, domiciliación de empresa, acceso 24h, climatización y garaje.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Oficina'],
  },
  {
    id: 'nave',
    label: 'Nave industrial',
    shortLabel: 'Nave',
    description: 'Luz trifásica, acceso para camión/tráiler, muelle de carga, altura libre, normativa contra incendios y carencia.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Nave industrial'],
  },
  {
    id: 'trastero',
    label: 'Trastero',
    shortLabel: 'Trastero',
    description: 'Acceso 24h, vigilancia, ausencia de humedades, zona de carga y descarga y flexibilidad mes a mes.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Trastero'],
  },
  {
    id: 'terreno',
    label: 'Terreno / Parcela',
    shortLabel: 'Terreno',
    description: 'Clasificación urbanística, agua y luz a pie de parcela, acceso asfaltado, vallado y referencia catastral.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Terreno / Parcela'],
  },
  {
    id: 'edificio',
    label: 'Edificio',
    shortLabel: 'Edificio',
    description: 'ITE favorable, cargas, estado de inquilinos, cambio de uso, suministros independientes y documentación.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Edificio'],
  },
];

export const QUE_ME_DIRA_CATEGORY_MAP: Readonly<Record<QueMeDiraPropertyCategory, QueMeDiraCategoryMeta>> =
  QUE_ME_DIRA_CATEGORIES.reduce((acc, meta) => {
    acc[meta.id] = meta;
    return acc;
  }, {} as Record<QueMeDiraPropertyCategory, QueMeDiraCategoryMeta>);

export interface QueMeDiraQuestion {
  id: string;
  category: string;
  text: string;
  kind: QueMeDiraQuestionKind;
  defaultStake: number;
  propertyCategories?: ReadonlyArray<QueMeDiraPropertyCategory>;
  subTypes?: ReadonlyArray<string>;
  isCustom?: boolean;
  createdBy?: string;
  createdAt?: string;
}

/**
 * Resolves the right ¿QUÉ ME DIRÁ? question category for a listing based on its
 * classified subtype and operation (Alquiler / Venta).
 */
export function resolveQueMeDiraPropertyCategory(
  subType: string,
  operation?: string
): QueMeDiraPropertyCategory {
  const normSub = (subType || '').trim().toLowerCase();
  const isSale = (operation || '').trim().toLowerCase() === 'venta';

  if (normSub === 'garaje / parking' || normSub.includes('garaje') || normSub.includes('parking')) {
    return 'garaje';
  }
  if (normSub === 'local comercial' || normSub.includes('local')) {
    return 'local';
  }
  if (normSub === 'oficina' || normSub.includes('oficina')) {
    return 'oficina';
  }
  if (normSub === 'nave industrial' || normSub.includes('nave')) {
    return 'nave';
  }
  if (normSub === 'trastero' || normSub.includes('trastero')) {
    return 'trastero';
  }
  if (normSub === 'terreno / parcela' || normSub.includes('terreno') || normSub.includes('parcela')) {
    return 'terreno';
  }
  if (normSub === 'edificio' || normSub.includes('edificio')) {
    return 'edificio';
  }
  if (normSub === 'habitación' || normSub === 'habitacion') {
    return isSale ? 'vivienda_venta' : 'habitacion';
  }
  return isSale ? 'vivienda_venta' : 'vivienda';
}

export function getQueMeDiraCategoryMeta(id: QueMeDiraPropertyCategory): QueMeDiraCategoryMeta {
  return QUE_ME_DIRA_CATEGORY_MAP[id] ?? QUE_ME_DIRA_CATEGORY_MAP.vivienda;
}

// ---------------------------------------------------------------------------
// 1. HABITACIÓN (Alquiler) — Preserves all legacy question IDs
// ---------------------------------------------------------------------------
export const DEFAULT_QUE_ME_DIRA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  // 1. Respuesta y filtro inicial
  {
    id: 'qmd_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya y NO es particular (es agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_pregunta_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a «¿Quién eres?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_pregunta_particular_o_agencia',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a «¿Eres particular tú también o eres agencia inmobiliaria?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fotos_mirar_anuncio',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo me responde algo parecido a «¡Míralas en el anuncio!».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fotos_te_las_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo me responde algo parecido a «¡Vale, te las paso!» o directamente me las envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 2. Condiciones económicas y contrato (Habitación)
  {
    id: 'qmd_fianza_1_mes',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita 1 mes de fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita 2 meses de fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_gastos_incluidos',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El precio incluye gastos de suministros (luz, agua, gas y/o internet).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_empadronamiento_si',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'SÍ me deja empadronarme el propietario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_empadronamiento_no',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'NO me deja empadronarme el propietario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_contrato_corta_duracion',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El contrato de alquiler es de corta duración (días, semanas o meses).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_contrato_min_1_ano',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El contrato solicita una duración mínima de 1 año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_cobro_adelantado',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita cobrar el nº de meses a contratar de alquiler por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_contrato_independiente',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'Hace contrato individual por habitación por escrito (no solo acuerdo verbal).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 3. Documentación y solvencia
  {
    id: 'qmd_doc_antes_visita_si',
    category: '3. Documentación y solvencia',
    text: 'SÍ pide documentación (últimas nóminas y/o contrato de trabajo o renta si es autónomo) antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_doc_antes_visita_no',
    category: '3. Documentación y solvencia',
    text: 'NO pide documentación antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_doc_antes_contrato_si',
    category: '3. Documentación y solvencia',
    text: 'SÍ pide documentación antes de firmar el contrato.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 4. Perfil admitido y convivencia
  {
    id: 'qmd_parejas_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite parejas (la habitación solo es para 1 persona).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_parejas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite parejas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_chicos',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ solo admite chicos (no admite chicas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_chicas',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite chicos (solo admite chicas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_estudiantes',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ solo admite estudiantes (no trabajadores, autónomos ni pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_no_estudiantes',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite estudiantes (solo trabajadores, autónomos o pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hijos_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite hijos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hijos_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite hijos.',
    kind: 'binary_prediction',
    defaultStake: 1,
  },
  {
    id: 'qmd_fumadores_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fumadores_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_mascotas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite mascotas (perrito y/o gatito).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_mascotas_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite mascotas (perrito y/o gatito).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_visitas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ permite recibir visitas o que se quede un invitado ocasionalmente.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 5. Edad admitida por el propietario
  {
    id: 'qmd_edad_admitida',
    category: '5. Edad admitida por el propietario',
    text: 'La edad que admite el propietario es de:',
    kind: 'age_range',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
];

// ---------------------------------------------------------------------------
// 2. VIVIENDA EN ALQUILER (Piso, Apartamento, Estudio, Ático, Dúplex, Casas/Chalets)
// ---------------------------------------------------------------------------
export const VIVIENDA_ALQUILER_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  // 1. Respuesta y filtro inicial
  {
    id: 'qmd_viv_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya y NO es particular (es agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a: «¿Quién eres?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_particular_o_agencia',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a: «¿Eres particular tú también o eres agencia inmobiliaria?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fotos_mirar_anuncio',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la vivienda me responde algo parecido a: «¡Míralas en el anuncio!».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fotos_te_las_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la vivienda me responde algo parecido a: «¡Vale, te las paso!» (o directamente me las envía).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 2. Condiciones económicas y contrato (Vivienda)
  {
    id: 'qmd_viv_fianza_1_mes',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita 1 mes de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita 2 meses de fianza / garantía adicional (1 de fianza + 1 de garantía).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_seguro_impago',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita seguro de impago (o aval bancario) además de la fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_empadronamiento_si',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario SÍ me deja empadronarme en la vivienda.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_empadronamiento_no',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario NO me deja empadronarme en la vivienda.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_contrato_temporada',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El contrato de alquiler es de temporada / corta duración (semanas o meses).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_contrato_habitual',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El contrato de alquiler es de vivienda habitual (mínimo 1 año / larga estancia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_cobro_adelantado',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita cobrar varios meses o la totalidad del contrato por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_garaje',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: '¿Incluye plaza de garaje en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_trastero',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: '¿Incluye trastero en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El precio SÍ incluye gastos de comunidad e IBI.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_suministros_incluidos',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El precio incluye suministros (agua, luz, gas y/o internet).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_amueblado',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'La vivienda se entrega amueblada y con electrodomésticos listos para entrar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_subtipo_terraza_privativa',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'La terraza / balcón / patio es de uso totalmente privativo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
    subTypes: ['Ático', 'Dúplex', 'Casa / Chalet', 'Casa adosada', 'Casa de campo'],
  },
  {
    id: 'qmd_viv_subtipo_mantenimiento_jardin',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El mantenimiento de jardín y/o piscina está incluido en el alquiler.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
    subTypes: ['Casa / Chalet', 'Casa adosada', 'Casa de campo'],
  },

  // 3. Documentación y solvencia
  {
    id: 'qmd_viv_doc_antes_visita_si',
    category: '3. Documentación y solvencia',
    text: 'El propietario SÍ pide documentación (últimas nóminas y/o contrato de trabajo, o declaración de la renta si es autónomo) antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_doc_antes_visita_no',
    category: '3. Documentación y solvencia',
    text: 'El propietario NO pide documentación antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_doc_antes_contrato_si',
    category: '3. Documentación y solvencia',
    text: 'El propietario SÍ pide documentación antes de firmar el contrato (y para el estudio de solvencia/seguro de impago).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 4. Perfil de inquilinos (Adaptado a vivienda)
  {
    id: 'qmd_viv_parejas_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite parejas (prefiere 1 sola persona en la vivienda).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_parejas_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite parejas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_hijos_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite hijos / familias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_hijos_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite hijos / familias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_solo_estudiantes',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ solo admite estudiantes / jóvenes (no trabajadores ni familias).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_no_estudiantes',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite estudiantes (solo trabajadores por cuenta ajena, autónomos o pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_compartir_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite compartir piso (por ejemplo, grupo de amigos o compañeros de trabajo).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_compartir_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite compartir piso.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fumadores_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fumadores_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_mascotas_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite mascotas (perro y/o gato).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_mascotas_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite mascotas (perro y/o gato).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 5. Edad admitida por el propietario
  {
    id: 'qmd_viv_edad_admitida',
    category: '5. Edad admitida por el propietario',
    text: 'La edad que admite el propietario es de:',
    kind: 'age_range',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
];

// ---------------------------------------------------------------------------
// 3. INMUEBLE EN VENTA
// ---------------------------------------------------------------------------
export const VENTA_INMUEBLE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ven_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular (sin comisión de agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya o resulta ser agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde preguntando si soy comprador particular o agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo o plano me los envía por WhatsApp.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_precio_negociable',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El propietario SÍ está dispuesto a negociar o rebajar el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_incluye_garaje',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El precio SÍ incluye plaza de garaje.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_incluye_trastero',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El precio SÍ incluye trastero.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_arras',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'Acepta contrato de arras penitenciales con plazo razonable.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_sin_inquilinos',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El inmueble se vende vacío y libre de inquilinos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_libre_cargas',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'Confirma que está libre de cargas, hipotecas o embargos pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_acepta_hipoteca',
    category: '3. Documentación y financiación',
    text: 'SÍ acepta esperar a que el comprador tramite hipoteca bancaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_certificados_regla',
    category: '3. Documentación y financiación',
    text: 'Tiene certificado energético y cédula de habitabilidad en regla.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_sin_derramas',
    category: '3. Documentación y financiación',
    text: 'Confirma que la comunidad está al día y NO hay derramas aprobadas pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_pide_senal_rapido',
    category: '3. Documentación y financiación',
    text: 'Pide señal/reserva económica rápida para retirar el anuncio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_amueblado',
    category: '4. Estado y entrega',
    text: 'Se entrega amueblado tal y como está en las fotos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_entrega_inmediata',
    category: '4. Estado y entrega',
    text: 'La entrega de llaves es inmediata tras firmar escritura.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
];

// ---------------------------------------------------------------------------
// 4. GARAJE / PARKING
// ---------------------------------------------------------------------------
export const GARAJE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_gar_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ puedo probar/ver la plaza ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO puedo verla ya o es agencia / intermediario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_fotos_rampa',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la plaza y la rampa me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_fianza_mando',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Solicita 1 mes de fianza o depósito por el mando / llave.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_comunidad_incluida',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'El precio SÍ incluye gastos de comunidad e IBI.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_contrato_flexible',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'El alquiler es flexible (mes a mes, sin permanencia larga obligatoria).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_pago_adelantado',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Pide pagar varios meses o el año completo por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_factura_iva',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Emite factura con IVA (apto para autónomo o empresa).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_coche_grande',
    category: '3. Acceso, dimensiones y uso',
    text: 'Cabe coche grande / SUV / furgoneta sin dificultad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_admite_moto',
    category: '3. Acceso, dimensiones y uso',
    text: 'Admite aparcar moto o coche + moto en la misma plaza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_puerta_automatica',
    category: '3. Acceso, dimensiones y uso',
    text: 'Tiene puerta automática y entrega mando a distancia incluido.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_cargador_ev',
    category: '3. Acceso, dimensiones y uso',
    text: 'Tiene punto de recarga para coche eléctrico o permite instalarlo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_facil_maniobra',
    category: '3. Acceso, dimensiones y uso',
    text: 'Plaza cubierta, sin columnas molestas y de fácil maniobra.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_acceso_24h',
    category: '3. Acceso, dimensiones y uso',
    text: 'Acceso 24 horas y 365 días al año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_doc_dni_matricula',
    category: '4. Documentación',
    text: 'Pide DNI y matrícula del vehículo antes de entregar el mando o visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_contrato_domiciliacion',
    category: '4. Documentación',
    text: 'Pide firmar contrato por escrito y domiciliación bancaria mensual.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
];

// ---------------------------------------------------------------------------
// 5. LOCAL COMERCIAL
// ---------------------------------------------------------------------------
export const LOCAL_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_loc_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya o resulta ser agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_fotos_fachada',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo del interior y la fachada me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Solicita 2 meses de fianza legal (uso distinto de vivienda).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_garantia_aval',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Solicita garantía adicional, depósito o aval bancario además de la fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_traspaso',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Cobra traspaso económico además del alquiler mensual.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_carencia_obras',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Ofrece meses de carencia en el alquiler para realizar obras.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Los gastos de comunidad e IBI están incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_contrato_largo',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Exige contrato de larga duración (mínimo 3 a 5 años).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_salida_humos',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Dispone de salida de humos (apto para hostelería / restauración).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_licencia_vigente',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene licencia de actividad vigente o es apto para mi negocio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_permite_reformas',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'SÍ permite hacer reformas y obra de acondicionamiento.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_suministros_alta',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene los suministros de luz y agua dados de alta.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_bano_escaparate',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene baño adaptado y escaparate a pie de calle.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_doc_plan_negocio',
    category: '4. Documentación y solvencia',
    text: 'Pregunta por la actividad o pide documentación antes de la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide modelos fiscales, nóminas o aval antes de firmar el contrato.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
];

// ---------------------------------------------------------------------------
// 6. OFICINA
// ---------------------------------------------------------------------------
export const OFICINA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ofi_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo o plano de distribución me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Solicita 2 meses de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Gastos de comunidad e IBI incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_suministros_incluidos',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Incluye luz, agua, limpieza y/o wifi en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_carencia',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Ofrece carencia para adaptación o mudanza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_factura_iva',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Emite factura mensual con IVA deducible.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_acceso_24h',
    category: '3. Espacios, servicios y acceso',
    text: 'Acceso 24 horas y fines de semana.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_domiciliar_empresa',
    category: '3. Espacios, servicios y acceso',
    text: 'Permite domiciliar sociedad / razón social fiscal en la dirección.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_climatizacion',
    category: '3. Espacios, servicios y acceso',
    text: 'Dispone de climatización (aire acondicionado / calefacción) operativa.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_reuniones_clientes',
    category: '3. Espacios, servicios y acceso',
    text: 'Admite atención presencial a clientes y reuniones.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_incluye_garaje',
    category: '3. Espacios, servicios y acceso',
    text: '¿Incluye plaza de garaje en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_doc_cif',
    category: '4. Documentación y solvencia',
    text: 'Pide CIF/actividad antes de concretar la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide solvencia o aval bancario antes de firmar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
];

// ---------------------------------------------------------------------------
// 7. NAVE INDUSTRIAL
// ---------------------------------------------------------------------------
export const NAVE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_nav_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo del interior y acceso me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Solicita 2 meses de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_garantia_aval',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Pide aval bancario o garantía adicional.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Gastos de comunidad / polígono e IBI incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_carencia',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Ofrece carencia para adecuar la nave a la actividad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_trifasica',
    category: '3. Instalación técnica y acceso',
    text: 'Dispone de corriente trifásica / alta potencia eléctrica.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_acceso_camion',
    category: '3. Instalación técnica y acceso',
    text: 'Permite acceso de camión / tráiler y tiene portón grande.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_muelle_grua',
    category: '3. Instalación técnica y acceso',
    text: 'Cuenta con muelle de carga o puente grúa.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_contra_incendios',
    category: '3. Instalación técnica y acceso',
    text: 'Cumple normativa contra incendios y dispone de licencia de actividad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_oficina_banos',
    category: '3. Instalación técnica y acceso',
    text: 'Incluye zona de oficina y baños operativos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_doc_actividad',
    category: '4. Documentación y solvencia',
    text: 'Pide detallar la actividad industrial antes de visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide solvencia empresarial o aval antes de firmar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
];

// ---------------------------------------------------------------------------
// 8. TRASTERO
// ---------------------------------------------------------------------------
export const TRASTERO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_tra_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede ver ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo y medidas exactas me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_fianza_llave',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Solicita 1 mes de fianza o depósito por la llave.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_flexible',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Contrato flexible mes a mes sin permanencia mínima.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_comunidad_incluida',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Gastos de comunidad incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_pago_anual',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Pide pago adelantado por trimestre o año completo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_acceso_24h',
    category: '3. Acceso, seguridad y estado',
    text: 'Acceso 24 horas todos los días del año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_vigilancia',
    category: '3. Acceso, seguridad y estado',
    text: 'Tiene cámaras, alarma o vigilancia de seguridad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_sin_humedades',
    category: '3. Acceso, seguridad y estado',
    text: 'Está seco, ventilado y libre de humedades.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_carga_descarga',
    category: '3. Acceso, seguridad y estado',
    text: 'Permite acercar coche o furgoneta para carga y descarga.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_altura_estanterias',
    category: '3. Acceso, seguridad y estado',
    text: 'Tiene altura suficiente para montar estanterías.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_doc_dni',
    category: '4. Documentación',
    text: 'Pide DNI y contrato por escrito antes de entregar llaves.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
];

// ---------------------------------------------------------------------------
// 9. TERRENO / PARCELA
// ---------------------------------------------------------------------------
export const TERRENO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ter_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_precio_negociable',
    category: '2. Condiciones económicas y acuerdo',
    text: 'El propietario SÍ admite negociar el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_libre_cargas',
    category: '2. Condiciones económicas y acuerdo',
    text: 'Confirma escrituras en regla y libre de cargas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_opcion_compra',
    category: '2. Condiciones económicas y acuerdo',
    text: 'Acepta contrato largo o alquiler con opción a compra.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_urbano_edificable',
    category: '3. Calificación, suministros y acceso',
    text: 'Es suelo urbano / edificable con permiso de construcción.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_agua_luz',
    category: '3. Calificación, suministros y acceso',
    text: 'Dispone de agua y luz a pie de parcela.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_acceso_asfaltado',
    category: '3. Calificación, suministros y acceso',
    text: 'Tiene acceso asfaltado apto para vehículos normales o pesados.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_vallada',
    category: '3. Calificación, suministros y acceso',
    text: 'La parcela está completamente vallada.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_prefabricada_agricola',
    category: '3. Calificación, suministros y acceso',
    text: 'Permite instalar casa prefabricada, caravana o uso agrícola.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_ref_catastral',
    category: '4. Documentación',
    text: 'Facilita referencia catastral y nota simple sin problema.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_cedula_urbanistica',
    category: '4. Documentación',
    text: 'Tiene cédula urbanística o informe municipal disponible.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
];

// ---------------------------------------------------------------------------
// 10. EDIFICIO
// ---------------------------------------------------------------------------
export const EDIFICIO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_edi_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es propiedad directa (sin agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_precio_negociable',
    category: '2. Condiciones económicas y situación legal',
    text: 'El precio SÍ es negociable.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_libre_cargas',
    category: '2. Condiciones económicas y situación legal',
    text: 'Libre de cargas y deudas de IBI / comunidad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_vacio_o_inquilinos',
    category: '2. Condiciones económicas y situación legal',
    text: 'Actualmente está vacío y sin contratos de alquiler vigentes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_ite_favorable',
    category: '3. Estado técnico y normativa',
    text: 'Tiene ITE favorable y sin obras estructurales pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_ascensor',
    category: '3. Estado técnico y normativa',
    text: 'Cuenta con ascensor operativo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_cambio_uso',
    category: '3. Estado técnico y normativa',
    text: 'Permite rehabilitación integral o cambio de uso.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_doc_planos',
    category: '4. Documentación',
    text: 'Facilita nota simple, planos y referencia catastral.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_doc_solvencia',
    category: '4. Documentación',
    text: 'Solicita carta de intención o prueba de fondos antes de visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
];

export const ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  ...DEFAULT_QUE_ME_DIRA_QUESTIONS,
  ...VIVIENDA_ALQUILER_QUESTIONS,
  ...VENTA_INMUEBLE_QUESTIONS,
  ...GARAJE_QUESTIONS,
  ...LOCAL_QUESTIONS,
  ...OFICINA_QUESTIONS,
  ...NAVE_QUESTIONS,
  ...TRASTERO_QUESTIONS,
  ...TERRENO_QUESTIONS,
  ...EDIFICIO_QUESTIONS,
];

export type BinaryChoice = 'si' | 'no';

export interface QuestionBetSelection {
  enabled: boolean;
  stake: number; // Integer >= 1 RAS when enabled
  prediction?: BinaryChoice; // For binary_prediction
  ageRanges?: string[]; // For age_range multi-check
}

export interface SavedBetTemplate {
  id: string;
  name: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  selections: Record<string, QuestionBetSelection>;
  createdAt: string;
}

export interface ResolvedQuestionResult {
  questionId: string;
  staked: number;
  actualBinary?: BinaryChoice;
  actualAgeRange?: string;
  won: boolean;
  payout: number; // 2 * staked on win, 0 on loss
  net: number; // +staked on win, -staked on loss
}

export interface ListingBetRecord {
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  placedAt: string;
  locked: true; // Bets cannot be modified once placed
  selections: Record<string, QuestionBetSelection>;
  totalStaked: number;
  resolvedAt?: string;
  results?: Record<string, ResolvedQuestionResult>;
  totalPayout?: number;
  netDelta?: number;
  hitsCount?: number;
  totalBetsCount?: number;
}

export interface QueMeDiraUserState {
  enabled: boolean | null; // null = not yet asked; true = active on all listings; false = disabled
  defaultTemplate: Record<string, QuestionBetSelection>;
  defaultTemplatesByCategory?: Partial<
    Record<QueMeDiraPropertyCategory, Record<string, QuestionBetSelection>>
  >;
  savedTemplates: SavedBetTemplate[];
  betsByListingId: Record<string, ListingBetRecord>;
}

export interface RasPoolSummary {
  planLabel: string;
  rasPerListing: number;
  roomListingsCount: number;
  assignedTotal: number;
  totalStakedPending: number;
  totalStakedResolved: number;
  totalPayoutResolved: number;
  netFromResolved: number;
  availableRas: number;
}

const MASTER_QUESTIONS_KEY = 'rastreapisos_qmd_master_questions_v1';

export function getUserQueMeDiraStorageKey(userId: string): string {
  return `rastreapisos_qmd_state_v1_${userId || 'guest'}`;
}

export function loadMasterCustomQuestions(): QueMeDiraQuestion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MASTER_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (q): q is QueMeDiraQuestion =>
        Boolean(q) &&
        typeof q.id === 'string' &&
        typeof q.text === 'string' &&
        typeof q.category === 'string' &&
        (q.kind === 'binary_prediction' || q.kind === 'age_range')
    );
  } catch {
    return [];
  }
}

export function saveMasterCustomQuestions(questions: QueMeDiraQuestion[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTER_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // ignore storage errors
  }
}

export function getAllMasterQuestions(
  customQuestions: ReadonlyArray<QueMeDiraQuestion>
): QueMeDiraQuestion[] {
  return [...ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, ...customQuestions];
}

/**
 * Returns the exact list of questions applicable to a given property category
 * (and optional subtype within that category, e.g. 'Ático' or 'Casa / Chalet').
 */
export function getQuestionsForPropertyCategory(
  allQuestions: ReadonlyArray<QueMeDiraQuestion>,
  propertyCategory: QueMeDiraPropertyCategory,
  subType?: string
): QueMeDiraQuestion[] {
  const normSub = (subType || '').trim().toLowerCase();
  return allQuestions.filter((q) => {
    const cats = q.propertyCategories;
    const matchesCategory =
      !cats || cats.length === 0
        ? propertyCategory === 'habitacion'
        : cats.includes(propertyCategory);
    if (!matchesCategory) return false;
    if (q.subTypes && q.subTypes.length > 0 && normSub) {
      return q.subTypes.some((s) => s.trim().toLowerCase() === normSub);
    }
    return true;
  });
}

export function getDefaultTemplateForCategory(
  state: QueMeDiraUserState,
  propertyCategory: QueMeDiraPropertyCategory
): Record<string, QuestionBetSelection> {
  const catTpl = state.defaultTemplatesByCategory?.[propertyCategory];
  if (catTpl && Object.keys(catTpl).length > 0) {
    return catTpl;
  }
  return state.defaultTemplate;
}

export function createEmptyQueMeDiraState(): QueMeDiraUserState {
  return {
    enabled: null,
    defaultTemplate: {},
    defaultTemplatesByCategory: {},
    savedTemplates: [],
    betsByListingId: {},
  };
}

export function loadUserQueMeDiraState(userId: string): QueMeDiraUserState {
  if (typeof window === 'undefined') return createEmptyQueMeDiraState();
  try {
    const raw = window.localStorage.getItem(getUserQueMeDiraStorageKey(userId));
    if (!raw) return createEmptyQueMeDiraState();
    const parsed = JSON.parse(raw) as Partial<QueMeDiraUserState>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : null,
      defaultTemplate:
        parsed.defaultTemplate && typeof parsed.defaultTemplate === 'object'
          ? parsed.defaultTemplate
          : {},
      defaultTemplatesByCategory:
        parsed.defaultTemplatesByCategory &&
        typeof parsed.defaultTemplatesByCategory === 'object'
          ? parsed.defaultTemplatesByCategory
          : {},
      savedTemplates: Array.isArray(parsed.savedTemplates)
        ? parsed.savedTemplates
        : [],
      betsByListingId:
        parsed.betsByListingId && typeof parsed.betsByListingId === 'object'
          ? parsed.betsByListingId
          : {},
    };
  } catch {
    return createEmptyQueMeDiraState();
  }
}

export function saveUserQueMeDiraState(
  userId: string,
  state: QueMeDiraUserState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getUserQueMeDiraStorageKey(userId),
      JSON.stringify(state)
    );
  } catch {
    // ignore storage errors
  }
}

/**
 * Calculates total RAS assigned to a player based on plan and listings count.
 * - Minimum for free trial / 1 unlocked listing: 1 RAS per question in master list (min 30 RAS).
 * - Freemium: 10 RAS × nº anuncios (at least minTrialPool).
 * - Premium: 30 RAS × nº anuncios (at least 3 × minTrialPool).
 * - Admin / Central: 50 RAS × nº anuncios.
 */
export function calculateAssignedRasPool(params: {
  plan: 'trial' | 'freemium' | 'premium' | 'admin';
  roomListingsCount: number;
  questionsCount: number;
}): { assignedTotal: number; rasPerListing: number; planLabel: string } {
  const safeRooms = Math.max(1, Math.round(params.roomListingsCount));
  const minForOneAd = Math.max(30, Math.round(params.questionsCount));

  if (params.plan === 'trial') {
    return {
      assignedTotal: minForOneAd,
      rasPerListing: minForOneAd,
      planLabel: 'Prueba gratuita (1 anuncio)',
    };
  }
  if (params.plan === 'admin') {
    const perAd = 50;
    return {
      assignedTotal: Math.max(minForOneAd * 5, perAd * safeRooms),
      rasPerListing: perAd,
      planLabel: 'Admin Central',
    };
  }
  if (params.plan === 'premium') {
    const perAd = 30;
    return {
      assignedTotal: Math.max(minForOneAd * 3, perAd * safeRooms),
      rasPerListing: perAd,
      planLabel: 'Premium',
    };
  }
  const perAd = 10;
  return {
    assignedTotal: Math.max(minForOneAd, perAd * safeRooms),
    rasPerListing: perAd,
    planLabel: 'Freemium',
  };
}

export function calculateBetStakeTotal(
  selections: Record<string, QuestionBetSelection>,
  questions?: ReadonlyArray<QueMeDiraQuestion>
): number {
  const validIds = questions ? new Set(questions.map((q) => q.id)) : null;
  let total = 0;
  for (const [id, sel] of Object.entries(selections)) {
    if (validIds && !validIds.has(id)) continue;
    if (!sel || !sel.enabled) continue;
    const stake = Math.max(1, Math.floor(Number(sel.stake) || 1));
    if (sel.ageRanges && sel.ageRanges.length > 0) {
      total += stake;
    } else if (sel.prediction === 'si' || sel.prediction === 'no') {
      total += stake;
    } else {
      total += stake;
    }
  }
  return total;
}

export function computeRasSummary(params: {
  plan: 'trial' | 'freemium' | 'premium' | 'admin';
  roomListingsCount: number;
  questionsCount: number;
  state: QueMeDiraUserState;
}): RasPoolSummary {
  const pool = calculateAssignedRasPool({
    plan: params.plan,
    roomListingsCount: params.roomListingsCount,
    questionsCount: params.questionsCount,
  });
  let totalStakedPending = 0;
  let totalStakedResolved = 0;
  let totalPayoutResolved = 0;

  for (const bet of Object.values(params.state.betsByListingId)) {
    if (bet.resolvedAt) {
      totalStakedResolved += bet.totalStaked;
      totalPayoutResolved += bet.totalPayout ?? 0;
    } else {
      totalStakedPending += bet.totalStaked;
    }
  }

  const netFromResolved = totalPayoutResolved - totalStakedResolved;
  const availableRas =
    pool.assignedTotal - totalStakedPending - totalStakedResolved + totalPayoutResolved;

  return {
    planLabel: pool.planLabel,
    rasPerListing: pool.rasPerListing,
    roomListingsCount: Math.max(1, Math.round(params.roomListingsCount)),
    assignedTotal: pool.assignedTotal,
    totalStakedPending,
    totalStakedResolved,
    totalPayoutResolved,
    netFromResolved,
    availableRas,
  };
}

export function buildDefaultDraftForQuestions(
  questions: ReadonlyArray<QueMeDiraQuestion>,
  template: Record<string, QuestionBetSelection>
): Record<string, QuestionBetSelection> {
  const out: Record<string, QuestionBetSelection> = {};
  for (const q of questions) {
    const existing = template[q.id];
    if (existing) {
      out[q.id] = {
        enabled: Boolean(existing.enabled),
        stake: Math.max(1, Math.floor(Number(existing.stake) || q.defaultStake || 1)),
        prediction: existing.prediction ?? 'si',
        ageRanges: Array.isArray(existing.ageRanges) ? [...existing.ageRanges] : [],
      };
    } else {
      out[q.id] = {
        enabled: false,
        stake: Math.max(1, q.defaultStake || 1),
        prediction: q.kind === 'binary_prediction' ? 'si' : undefined,
        ageRanges: q.kind === 'age_range' ? ['18_indiferente'] : [],
      };
    }
  }
  return out;
}

export function placeListingBet(params: {
  state: QueMeDiraUserState;
  availableRas: number;
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  selections: Record<string, QuestionBetSelection>;
  questions: ReadonlyArray<QueMeDiraQuestion>;
  saveAsDefault?: boolean;
  now?: Date;
}): { ok: true; nextState: QueMeDiraUserState; bet: ListingBetRecord } | { ok: false; error: string } {
  if (params.state.betsByListingId[params.listingId]) {
    return {
      ok: false,
      error: 'Ya hay una apuesta bloqueada en este anuncio. No se puede modificar una apuesta realizada.',
    };
  }

  const normalized: Record<string, QuestionBetSelection> = {};
  let totalStaked = 0;

  for (const q of params.questions) {
    const sel = params.selections[q.id];
    if (!sel || !sel.enabled) continue;
    const stake = Math.max(1, Math.floor(Number(sel.stake) || 1));
    if (q.kind === 'age_range') {
      const ages = Array.isArray(sel.ageRanges) ? sel.ageRanges.filter(Boolean) : [];
      if (ages.length === 0) {
        return {
          ok: false,
          error: 'Selecciona al menos un rango de edad para apostar en la pregunta de edad.',
        };
      }
      normalized[q.id] = { enabled: true, stake, ageRanges: ages };
      totalStaked += stake;
    } else {
      const pred: BinaryChoice = sel.prediction === 'no' ? 'no' : 'si';
      normalized[q.id] = { enabled: true, stake, prediction: pred };
      totalStaked += stake;
    }
  }

  if (totalStaked <= 0) {
    return {
      ok: false,
      error: 'Activa al menos una pregunta para confirmar tu apuesta.',
    };
  }

  if (totalStaked > params.availableRas) {
    return {
      ok: false,
      error: `No tienes suficientes RAS disponibles (${params.availableRas} RAS disponibles vs. ${totalStaked} RAS necesarios).`,
    };
  }

  const bet: ListingBetRecord = {
    listingId: params.listingId,
    listingRef: params.listingRef,
    listingTitle: params.listingTitle,
    listingCity: params.listingCity,
    propertyCategory: params.propertyCategory,
    propertySubType: params.propertySubType,
    operation: params.operation,
    placedAt: (params.now ?? new Date()).toISOString(),
    locked: true,
    selections: normalized,
    totalStaked,
  };

  const nextDefaultByCategory = { ...(params.state.defaultTemplatesByCategory ?? {}) };
  if (params.saveAsDefault && params.propertyCategory) {
    nextDefaultByCategory[params.propertyCategory] = {
      ...(nextDefaultByCategory[params.propertyCategory] ?? {}),
      ...params.selections,
    };
  }

  const nextState: QueMeDiraUserState = {
    ...params.state,
    defaultTemplate: params.saveAsDefault
      ? { ...params.state.defaultTemplate, ...params.selections }
      : params.state.defaultTemplate,
    defaultTemplatesByCategory: nextDefaultByCategory,
    betsByListingId: {
      ...params.state.betsByListingId,
      [params.listingId]: bet,
    },
  };

  return { ok: true, nextState, bet };
}

export function resolveListingBet(params: {
  state: QueMeDiraUserState;
  listingId: string;
  actualBinaryAnswers: Record<string, BinaryChoice>;
  actualAgeRange?: string;
  now?: Date;
}): { ok: true; nextState: QueMeDiraUserState; bet: ListingBetRecord } | { ok: false; error: string } {
  const existing = params.state.betsByListingId[params.listingId];
  if (!existing) {
    return { ok: false, error: 'No se encontró la apuesta para este anuncio.' };
  }
  if (existing.resolvedAt) {
    return { ok: false, error: 'Este cuestionario ya está resuelto y guardado.' };
  }

  const results: Record<string, ResolvedQuestionResult> = {};
  let totalPayout = 0;
  let hitsCount = 0;
  let totalBetsCount = 0;

  for (const [questionId, sel] of Object.entries(existing.selections)) {
    if (!sel.enabled) continue;
    totalBetsCount += 1;
    const staked = Math.max(1, Math.floor(Number(sel.stake) || 1));

    if (Array.isArray(sel.ageRanges) && sel.ageRanges.length > 0) {
      const actualAge = params.actualAgeRange || '18_indiferente';
      const won = sel.ageRanges.includes(actualAge);
      const payout = won ? staked * 2 : 0;
      if (won) hitsCount += 1;
      totalPayout += payout;
      results[questionId] = {
        questionId,
        staked,
        actualAgeRange: actualAge,
        won,
        payout,
        net: payout - staked,
      };
    } else {
      const actual: BinaryChoice =
        params.actualBinaryAnswers[questionId] === 'no' ? 'no' : 'si';
      const predicted: BinaryChoice = sel.prediction === 'no' ? 'no' : 'si';
      const won = actual === predicted;
      const payout = won ? staked * 2 : 0;
      if (won) hitsCount += 1;
      totalPayout += payout;
      results[questionId] = {
        questionId,
        staked,
        actualBinary: actual,
        won,
        payout,
        net: payout - staked,
      };
    }
  }

  const resolvedBet: ListingBetRecord = {
    ...existing,
    resolvedAt: (params.now ?? new Date()).toISOString(),
    results,
    totalPayout,
    netDelta: totalPayout - existing.totalStaked,
    hitsCount,
    totalBetsCount,
  };

  return {
    ok: true,
    nextState: {
      ...params.state,
      betsByListingId: {
        ...params.state.betsByListingId,
        [params.listingId]: resolvedBet,
      },
    },
    bet: resolvedBet,
  };
}

export function createMasterQuestion(input: {
  category: string;
  text: string;
  kind: QueMeDiraQuestionKind;
  defaultStake?: number;
  propertyCategories?: ReadonlyArray<QueMeDiraPropertyCategory>;
  subTypes?: ReadonlyArray<string>;
  createdBy: string;
  now?: Date;
}): QueMeDiraQuestion {
  return {
    id: `qmd_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    category: input.category.trim() || 'Personalizada',
    text: input.text.trim(),
    kind: input.kind,
    defaultStake: Math.max(1, Math.floor(Number(input.defaultStake) || 1)),
    propertyCategories:
      input.propertyCategories && input.propertyCategories.length > 0
        ? [...input.propertyCategories]
        : ['habitacion'],
    subTypes:
      input.subTypes && input.subTypes.length > 0 ? [...input.subTypes] : undefined,
    isCustom: true,
    createdBy: input.createdBy,
    createdAt: (input.now ?? new Date()).toISOString(),
  };
}

export const QMD_PROMO_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 horas entre ventanas automáticas

export interface QueMeDiraPromoPrefs {
  neverShowAgain: boolean;
  lastShownAt: number | null;
}

export function getQueMeDiraPromoStorageKey(userId: string): string {
  return `rastreapisos_qmd_promo_v1_${userId || 'guest'}`;
}

export function loadQueMeDiraPromoPrefs(userId: string): QueMeDiraPromoPrefs {
  if (typeof window === 'undefined') {
    return { neverShowAgain: false, lastShownAt: null };
  }
  try {
    const raw = window.localStorage.getItem(getQueMeDiraPromoStorageKey(userId));
    if (!raw) return { neverShowAgain: false, lastShownAt: null };
    const parsed = JSON.parse(raw) as Partial<QueMeDiraPromoPrefs>;
    return {
      neverShowAgain: Boolean(parsed.neverShowAgain),
      lastShownAt:
        typeof parsed.lastShownAt === 'number' && Number.isFinite(parsed.lastShownAt)
          ? parsed.lastShownAt
          : null,
    };
  } catch {
    return { neverShowAgain: false, lastShownAt: null };
  }
}

export function saveQueMeDiraPromoPrefs(
  userId: string,
  prefs: QueMeDiraPromoPrefs
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getQueMeDiraPromoStorageKey(userId),
      JSON.stringify(prefs)
    );
  } catch {
    // ignore storage errors
  }
}

export function shouldAutoShowQueMeDiraPromo(params: {
  enabled: boolean | null;
  prefs: QueMeDiraPromoPrefs;
  sessionAlreadyShown: boolean;
  nowMs?: number;
  cooldownMs?: number;
}): boolean {
  if (params.enabled === true) return false;
  if (params.prefs.neverShowAgain) return false;
  if (params.sessionAlreadyShown) return false;
  const now = params.nowMs ?? Date.now();
  const cooldown = params.cooldownMs ?? QMD_PROMO_COOLDOWN_MS;
  if (params.prefs.lastShownAt !== null && now - params.prefs.lastShownAt < cooldown) {
    return false;
  }
  return true;
}
