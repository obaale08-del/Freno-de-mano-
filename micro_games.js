const STOP_PRESETS = {
  TIGHT: { label: "Red corta (10 ticks · salta pronto)", ticks: 10, plain: "Si el precio gira un poco, sales rápido con golpe pequeño, pero te puede sacar en un respiro normal." },
  BALANCED: { label: "Red media (16 ticks · equilibrio)", ticks: 16, plain: "Da margen para respirar sin que la pérdida se dispare si la jugada no funciona." },
  WIDE: { label: "Red ancha (24 ticks · más margen)", ticks: 24, plain: "Aguanta más sacudidas, pero si el mercado va en contra el golpe en dinero es mayor." }
};

const TP_PRESETS = {
  CONSERVATIVE: { label: "Meta prudente (1:1.5)", mult: 1.5, plain: "Buscas un objetivo cercano y razonable en vez de esperar un recorrido largo." },
  STANDARD: { label: "Meta equilibrada (1:2)", mult: 2.0, plain: "Por cada unidad de riesgo asumes un objetivo del doble si el movimiento acompaña." },
  STRETCH: { label: "Meta ambiciosa (1:3)", mult: 3.0, plain: "Apuntas más lejos, sabiendo que el precio suele hacer pausas o retrocesos antes de llegar." }
};

const GLOSSARY_TERMS = [
  {
    term: "Tick",
    plain: "El salto mínimo de precio permitido en el contrato. Multiplicado por el valor del tick y las unidades define cuánto cambia tu dinero.",
    examples: [
      "Como cada escalón de una báscula o cada punto de un marcador: si subes de 1 en 1 o de 5 en 5 cambia mucho el peso total.",
      "Un paso pequeño puede parecer insignificante, pero repetido muchas veces o con mucha carga suma rápido."
    ]
  },
  {
    term: "Stop-Loss (Red)",
    plain: "El límite máximo de pérdida fijado antes de entrar para cortar el daño si la idea falla.",
    examples: [
      "Como poner un fusible o un cortafuegos: si la corriente se pasa, salta antes de quemar toda la instalación.",
      "Como decidir hasta dónde mojarse en la lluvia o cuánto gastar en una salida antes de empezar."
    ]
  },
  {
    term: "Take Profit (Meta)",
    plain: "El punto donde decides cobrar la ganancia prevista antes de que el precio gire en tu contra.",
    examples: [
      "Como sacar una tanda de la plancha o del horno en su punto exacto, sin esperar un minuto de más por codicia.",
      "Como cobrar un bote o cerrar una venta cuando ya cumplió el objetivo previsto."
    ]
  },
  {
    term: "Breakeven (Punto cero)",
    plain: "Mover tu salida cerca de la entrada (contando comisión) para no perder si gira; si lo pones muy pronto, un bache normal te saca.",
    examples: [
      "Como poner un tope en la puerta a mitad de camino para que no se cierre de golpe, pero si lo pones demasiado pegado cualquier brisa la traba.",
      "Como intentar salir a cero en una partida tras ir ganando un poco: si el margen es muy estrecho, una mínima vibración te deja fuera."
    ]
  },
  {
    term: "FOMO",
    plain: "Entrar por miedo a quedarte fuera tras una vela grande ya estirada, justo cuando el margen suele ser peor.",
    examples: [
      "Correr a pillar el autobús cuando ya está arrancando y alejándose de la parada.",
      "Meterte a comprar algo de moda cuando todo el mundo ya lo ha subido de precio y el tirón está cansado."
    ]
  },
  {
    term: "Revenge trading",
    plain: "Operar rápido y con más impulso justo tras una pérdida para intentar 'recuperar ya', normalmente empeorando la sesión.",
    examples: [
      "Cuando se te cae un vaso o se rompe algo por prisa y, en vez de parar, te pones a recogerlo a toda velocidad tirando otra cosa.",
      "Subir la apuesta tras perder una mano solo para quitarte el mal sabor de boca, sin mirar si la jugada merece la pena."
    ]
  },
  {
    term: "Slippage (Deslizamiento)",
    plain: "La diferencia entre el precio que esperabas al ejecutar y el precio real al que se cierra cuando el mercado corre o hay poca liquidez.",
    examples: [
      "Pedir un taxi en hora punta o con lluvia: el trayecto o el tiempo de espera cambia respecto a un día tranquilo.",
      "Intentar frenar sobre suelo húmedo o gravilla: aunque pises el freno en el mismo punto, el coche recorre un poco más."
    ]
  }
];

const BUTTON_EXPLANATIONS = {
  ENTER: {
    title: "Abrir posición (Entrar)",
    whatItDoes: "Tomas una postura al alza en este escenario aplicando el tamaño calculado y el peaje de comisión.",
    tension: 40,
    color: "#388bfd",
    analogies: [
      { label: "Cocina / ritmo", text: "Poner la cantidad justa de ingrediente y fuego antes de empezar: si entras con medida, sabes qué pasa si algo se tuerce." },
      { label: "Conducción", text: "Incorporarte a una vía mirando el espejo y midiendo tu espacio, en vez de lanzarte a ciegas." },
      { label: "Presupuesto", text: "Separar el dinero de una salida antes de entrar al local para no gastar más de la cuenta." }
    ]
  },
  NEXT: {
    title: "Observar siguiente turno",
    whatItDoes: "Avanzas una vela o pasas al siguiente minijuego sin forzar una entrada precipitada.",
    tension: 22,
    color: "#2ea043",
    analogies: [
      { label: "Tráfico / cruce", text: "Esperar dos segundos a que pase una ráfaga o se despeje el cruce antes de avanzar." },
      { label: "Taller / herramienta", text: "Mirar cómo asienta una pieza o una guía antes de apretar del todo." },
      { label: "Estrategia", text: "Recordar que quedarse quieto también es una jugada válida cuando el escenario no está claro." }
    ]
  },
  BE: {
    title: "Llevar red a punto cero (Breakeven)",
    whatItDoes: "Subes tu límite de salida cerca del punto de entrada (contando comisión) para intentar no perder si el precio vuelve.",
    tension: 58,
    color: "#d29922",
    analogies: [
      { label: "Olla a presión", text: "Abrir o ajustar la válvula demasiado pronto cada vez que burbujea: cortas el ritmo antes de que termine el proceso." },
      { label: "Travesía / escalada", text: "Asegurar el anclaje: si está bien colocado te protege, pero si lo pones demasiado justo cualquier tirón te frena." },
      { label: "Ruido diario", text: "Confundir un pequeño bache del camino con un cambio total de dirección." }
    ]
  },
  MOVE_STOP: {
    title: "Alejar el golpe en contra (Mover stop)",
    whatItDoes: "Empujas tu límite de pérdida más lejos para no asumir el corte previsto, aumentando el riesgo de la jugada.",
    tension: 92,
    color: "#f85149",
    analogies: [
      { label: "Fuego en la base", text: "Subir más el fuego cuando la comida ya se está pegando abajo: no arregla el error y agranda el estropicio." },
      { label: "Freno / distancia", text: "Decir 'freno un poco más tarde' cuando ya vas pasado de velocidad en una curva." },
      { label: "Deuda / impulso", text: "Tapar un agujero abriendo uno mayor esperando que cambie la suerte." }
    ]
  },
  TP: {
    title: "Cobrar objetivo (Take Profit)",
    whatItDoes: "Cierras la operación ganando el tramo previsto y restando la comisión de ida y vuelta.",
    tension: 28,
    color: "#2ea043",
    analogies: [
      { label: "Punto de cocción", text: "Retirar el plato justo cuando está hecho, sin dejarlo pasar por intentar sacarle un extra." },
      { label: "Meta fijada", text: "Cumplir lo planeado y recoger el resultado en vez de alargar hasta que se tuerza." },
      { label: "Cierre limpio", text: "Anotar la ganancia neta tras descontar el coste real de haber operado." }
    ]
  },
  SL: {
    title: "Cortar en pérdida (Stop-Loss)",
    whatItDoes: "Cierras asumiendo la pérdida planificada para frenar el golpe y activas la pausa anti-revenge.",
    tension: 82,
    color: "#f85149",
    analogies: [
      { label: "Freno de mano", text: "Tirar del freno a tiempo cuando la cuesta se empina para no perder el control del vehículo." },
      { label: "Hora punta", text: "Parar diez segundos a ordenar la mesa tras un fallo en cadena en vez de seguir corriendo a ciegas." },
      { label: "Corte limpio", text: "Aceptar una pérdida pequeña y prevista para proteger el resto del saldo." }
    ]
  }
};

const MINI_GAMES = [
  {
    badge: "Minijuego 1/6 · El anzuelo FOMO",
    prompt: "Aparece una vela verde muy larga tras un tramo ya subido. Todos parecen llegar tarde.",
    hint: "Piensa: si entras detrás de un tirón ya estirado, ¿dónde queda tu margen de error?",
    candles: [
      { o: 5500.0, h: 5501.5, l: 5499.5, c: 5501.0, fomo: false },
      { o: 5501.0, h: 5502.25, l: 5500.5, c: 5501.75, fomo: false },
      { o: 5501.75, h: 5509.0, l: 5501.5, c: 5508.25, fomo: true }
    ],
    quiz: {
      question: "Reto rápido: ¿por qué suele ser arriesgado entrar justo tras una vela verde grande ya estirada?",
      options: [
        { label: "Porque el impulso puede agotarse y tu red queda lejos o con mal margen", correct: true },
        { label: "Porque las comisiones desaparecen cuando hay una vela grande", correct: false }
      ],
      feedbackOk: "Bien visto: perseguir el final del tirón es como saltar tarde a algo que ya va rápido.",
      feedbackBad: "Ojo: el tamaño de la vela no borra comisiones ni garantiza que siga subiendo sin retroceso."
    }
  },
  {
    badge: "Minijuego 2/6 · La trampa del Breakeven temprano",
    prompt: "El precio avanzó un poco y ahora hace un pequeño retroceso normal.",
    hint: "Prueba a ver qué significa 'Breakeven' (punto cero) y por qué moverlo antes de tiempo puede sacarte en un respiro.",
    candles: [
      { o: 5502.0, h: 5503.5, l: 5501.25, c: 5503.0, fomo: false },
      { o: 5503.0, h: 5505.5, l: 5502.5, c: 5504.75, fomo: false },
      { o: 5504.75, h: 5505.25, l: 5503.25, c: 5503.75, fomo: false }
    ],
    quiz: {
      question: "Reto rápido: ¿qué pasa si mueves el stop a punto cero en medio de un retroceso normal?",
      options: [
        { label: "Un simple respiro del mercado puede sacarte fuera antes de llegar a la meta", correct: true },
        { label: "El mercado deja de moverse hacia atrás por seguridad", correct: false }
      ],
      feedbackOk: "Exacto: como ajustar un tope demasiado estrecho, un retroceso normal te deja fuera.",
      feedbackBad: "El precio no se frena porque pongas la salida a cero; si hay ruido normal, puede tocarte antes."
    }
  },
  {
    badge: "Minijuego 3/6 · La tentación de mover el Stop",
    prompt: "La jugada va en contra y se acerca a tu límite de corte.",
    hint: "Observa qué pasa si 'alejas el golpe en contra' frente a aceptar el corte previsto.",
    candles: [
      { o: 5504.0, h: 5504.75, l: 5502.25, c: 5502.75, fomo: false },
      { o: 5502.75, h: 5503.25, l: 5500.25, c: 5501.0, fomo: false },
      { o: 5501.0, h: 5501.5, l: 5498.25, c: 5499.0, fomo: false }
    ],
    quiz: {
      question: "Reto rápido: ¿qué consigues realmente al alejar el stop en contra cuando la jugada falla?",
      options: [
        { label: "Aumentas el tamaño de la pérdida si el mercado sigue cayendo", correct: true },
        { label: "Conviertes una pérdida en ganancia automática", correct: false }
      ],
      feedbackOk: "Correcto: subir el fuego cuando ya se pega el fondo solo agranda el daño si no gira.",
      feedbackBad: "Alejar el stop no obliga al precio a volver; solo amplía el golpe si continúa en contra."
    }
  },
  {
    badge: "Minijuego 4/6 · El freno tras la pérdida",
    prompt: "Tras una pérdida, el cuerpo pide darle rápido otra vez para recuperar.",
    hint: "La pausa anti-revenge frena el impulso para que decidas con cabeza fría.",
    candles: [
      { o: 5501.0, h: 5502.5, l: 5500.0, c: 5501.75, fomo: false },
      { o: 5501.75, h: 5502.75, l: 5499.0, c: 5499.5, fomo: false },
      { o: 5499.5, h: 5501.0, l: 5498.0, c: 5500.25, fomo: false }
    ],
    quiz: {
      question: "Reto rápido: ¿para qué sirve la pausa anti-revenge después de cerrar en pérdida?",
      options: [
        { label: "Para cortar el impulso de querer recuperar deprisa y volver a pensar con calma", correct: true },
        { label: "Para evitar pagar comisiones en la siguiente operación", correct: false }
      ],
      feedbackOk: "Así es: parar un momento tras un golpe evita encadenar decisiones precipitadas.",
      feedbackBad: "Las comisiones siguen existiendo; la pausa protege tu criterio y tu disciplina."
    }
  },
  {
    badge: "Minijuego 5/6 · Comisiones y deslizamiento",
    prompt: "El precio da un pequeño tirón y parece casi empatado, pero cada entrada y salida tiene coste.",
    hint: "Recuerda que la comisión de ida y vuelta y el deslizamiento restan margen neto.",
    candles: [
      { o: 5500.5, h: 5501.5, l: 5499.75, c: 5501.0, fomo: false },
      { o: 5501.0, h: 5501.75, l: 5500.25, c: 5500.75, fomo: false },
      { o: 5500.75, h: 5502.0, l: 5500.0, c: 5501.25, fomo: false }
    ],
    quiz: {
      question: "Reto rápido: ¿por qué un movimiento diminuto a favor puede quedarse corto tras entrar y salir?",
      options: [
        { label: "Porque las comisiones de ida y vuelta (y posibles deslizamientos) comen parte del tramo", correct: true },
        { label: "Porque el saldo inicial se reduce cada vez que miras el gráfico", correct: false }
      ],
      feedbackOk: "Bien: mirar el gráfico no cuesta dinero, pero abrir y cerrar sí tiene peaje real.",
      feedbackBad: "Mirar el gráfico es gratis; el coste viene de la ejecución (comisiones y deslizamiento)."
    }
  },
  {
    badge: "Minijuego 6/6 · Saturación de turnos",
    prompt: "Llevas varias jugadas seguidas y la tentación de seguir clicando sin filtro es alta.",
    hint: "Tener un tope de operaciones y un límite de pérdida diaria protege la cuenta del desgaste.",
    candles: [
      { o: 5502.0, h: 5503.0, l: 5501.0, c: 5501.5, fomo: false },
      { o: 5501.5, h: 5502.5, l: 5500.5, c: 5502.0, fomo: false },
      { o: 5502.0, h: 5503.25, l: 5501.25, c: 5502.5, fomo: false }
    ],
    quiz: {
      question: "Reto rápido: ¿qué ventaja tiene poner un límite de operaciones y de pérdida diaria?",
      options: [
        { label: "Evita que el cansancio o una mala racha vacíen la cuenta en un solo día", correct: true },
        { label: "Garantiza que todas las operaciones terminen en ganancia", correct: false }
      ],
      feedbackOk: "Exacto: el freno de mano no promete ganar siempre, pero impide perder el control.",
      feedbackBad: "Ninguna regla garantiza ganar siempre; su función es limitar el daño cuando las cosas no salen."
    }
  }
];
