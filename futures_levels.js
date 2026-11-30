const FUTURES_GUIDE = {
  intro: {
    title: "¿Qué es un futuro y cómo funciona en la práctica?",
    body: "Un futuro es un contrato estandarizado sobre un activo (como un índice) con reglas fijas: cada salto mínimo permitido tiene un valor en dinero (tick), cada punto completo tiene un multiplicador y cada entrada/salida paga comisión.",
    examples: [
      { scope: "Regla fija", text: "Como una báscula calibrada: no discutes cuánto pesa cada rayita, sabes de antemano cuánto marca cada salto." },
      { scope: "Coste de paso", text: "Como pasar por un peaje en ida y vuelta: aunque el trayecto parezca corto, el coste base entra en la cuenta." }
    ]
  },
  scales: [
    {
      badge: "MINI",
      name: "Contrato Mini (Escala mayor)",
      summary: "Mayor impacto por tick y por punto. Exige margen amplio y mucha precisión en el tamaño.",
      reasons: [
        "Con menos contratos mueves bastante capital, pero un error se nota rápido en el saldo.",
        "Útil cuando ya dominas el riesgo y tu presupuesto soporta el salto de cada tick."
      ],
      everyday: "Como usar una maza grande o cocinar en perola de comedor: mueve mucho en un golpe, pero si te pasas cuesta rectificar."
    },
    {
      badge: "MICRO",
      name: "Contrato Micro (Escala intermedia / 1/10 del Mini)",
      summary: "Reduce el impacto por tick frente al Mini para ajustar mejor el tamaño al riesgo permitido.",
      reasons: [
        "Permite afinar cuántas unidades caben dentro de tu límite de pérdida sin saltos bruscos.",
        "Ayuda a notar cómo la comisión fija afecta más a operaciones cortas que a tramos amplios."
      ],
      everyday: "Como usar una sartén de uso diario o un calibre: te da control real sin que cada pequeño giro sea un golpe exagerado."
    },
    {
      badge: "NANO",
      name: "Contrato Nano (Escala fina / 1/100 del Mini)",
      summary: "El escalón más pequeño: ideal para medir con precisión y practicar sin castigo desmedido por tick.",
      reasons: [
        "Facilita calibrar el riesgo paso a paso, pero acumular muchas unidades suma exposición real.",
        "Obliga a vigilar la comisión: pagar peaje por contrato en entradas y salidas pequeñas recorta el margen neto."
      ],
      everyday: "Como usar una cuchara medidora o un cuentagotas: afina sin derramar, pero si das veinte pasadas sin control también llenas el vaso."
    }
  ]
};

const CONTRACT_LEVELS = [
  {
    level: 1,
    title: "Nivel 1 · Calibrar el tamaño sin pasarte",
    mission: "Abre una posición eligiendo un contrato MICRO o NANO y un tamaño prudente (1 o 2 unidades), luego ciérrala con orden.",
    recommendedScale: ["MICRO", "NANO"],
    shockTicks: 12,
    rewardTicks: 20,
    tip: "Un contrato pequeño te deja ajustar mejor; meter demasiadas unidades o usar un MINI sin medir el golpe sube la tensión.",
    everyday: "Como elegir una herramienta del tamaño de la pieza en vez de forzar una grande."
  },
  {
    level: 2,
    title: "Nivel 2 · El peaje de la comisión en tramos cortos",
    mission: "Observa cuánto resta la comisión de ida y vuelta al cerrar: en contratos pequeños, un tramo corto puede quedarse muy justo.",
    recommendedScale: ["MICRO", "NANO"],
    shockTicks: 10,
    rewardTicks: 14,
    tip: "Antes de cobrar un objetivo corto, revisa si el movimiento bruto supera con holgura la comisión.",
    everyday: "Como vender algo por poco margen si el envío o el embalaje se llevan casi todo."
  },
  {
    level: 3,
    title: "Nivel 3 · Sacudida en contra y disciplina",
    mission: "El mercado pega un tirón en contra. No alargues el golpe moviendo el stop: corta a tiempo o aguanta solo lo planeado.",
    recommendedScale: ["MICRO", "NANO", "MINI"],
    shockTicks: 18,
    rewardTicks: 24,
    tip: "Cuando el precio aprieta, cambiar las reglas sobre la marcha suele empeorar el resultado.",
    everyday: "Como frenar a tiempo en una bajada con carga en vez de soltar frenos para 'ver si pasa'."
  },
  {
    level: 4,
    title: "Nivel 4 · Escala consciente bajo presión",
    mission: "Completa una jugada limpia eligiendo la escala acorde a tu presupuesto y cerrando sin caer en impulso tras pérdida.",
    recommendedScale: ["MICRO", "MINI"],
    shockTicks: 16,
    rewardTicks: 28,
    tip: "Elegir bien entre Nano, Micro y Mini es elegir cuánta presión real puede aguantar tu cabeza y tu cuenta.",
    everyday: "Como llevar el ritmo justo en una jornada larga sin quemar el motor antes de tiempo."
  }
];
