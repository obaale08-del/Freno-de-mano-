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
      "Como cada rayita de una báscula o cada peldaño de una escalera: un peldaño es poco, pero subir veinte con peso se nota.",
      "El mismo salto de precio no cuesta igual en un activo ligero que en uno pesado o con más unidades."
    ]
  },
  {
    term: "Stop-Loss (Red)",
    plain: "El límite máximo de pérdida fijado antes de entrar para cortar el daño si la idea falla.",
    examples: [
      "Como un fusible o un automático de casa: salta a tiempo para no quemar toda la línea.",
      "Como fijar cuánto vas a gastar en una salida antes de entrar, pase lo que pase dentro.",
      "Como poner un tope antes de empezar a cavar o cortar para no pasarte de la raya."
    ]
  },
  {
    term: "Take Profit (Meta)",
    plain: "El punto donde decides cobrar la ganancia prevista antes de que el precio gire en tu contra.",
    examples: [
      "Como retirar una fritura o un horneado cuando está en su punto, sin apurar un minuto más por querer dorarlo aún más.",
      "Como cobrar lo pactado cuando llega a meta en vez de alargar hasta que cambie el viento."
    ]
  },
  {
    term: "Breakeven (Punto cero)",
    plain: "Mover tu salida cerca de la entrada (contando comisión) para no perder si gira; si lo pones muy pronto, un bache normal te saca.",
    examples: [
      "Como poner un calzo o tope a mitad de puerta: si queda muy pegado a la esquina, un simple golpe de aire cierra antes de hora.",
      "Como intentar salir empatado en una partida cuando llevas poca ventaja: si el margen es mínimo, cualquier movimiento te deja fuera.",
      "Como ajustar la correa demasiado corta en una subida: evita resbalar atrás, pero te frena cada vez que el terreno ondula.",
      "Recuerda que el punto cero real exige cubrir también la comisión de entrar y salir."
    ]
  },
  {
    term: "FOMO",
    plain: "Entrar por miedo a quedarte fuera tras una vela grande ya estirada, justo cuando el margen suele ser peor.",
    examples: [
      "Echar a correr detrás de un autobús cuando ya ha arrancado y va ganando velocidad.",
      "Comprar algo cuando todo el mundo ya lo ha subido tras una racha larga y el empujón está cansado.",
      "Acelerar a última hora para colarte en un hueco que ya se está cerrando."
    ]
  },
  {
    term: "Revenge trading",
    plain: "Operar rápido y con más impulso justo tras una pérdida para intentar 'recuperar ya', normalmente empeorando la sesión.",
    examples: [
      "Cuando se te cae un vaso o se derrama algo por prisa y, en vez de parar, te pones a limpiar a toda velocidad rompiendo otra cosa.",
      "Insistir en una partida o jugada justo después de perder solo por quitarte la rabia, sin esperar un buen momento.",
      "Subir el ritmo sin mirar el terreno para compensar un tropiezo anterior."
    ]
  },
  {
    term: "Slippage (Deslizamiento)",
    plain: "La diferencia entre el precio que esperabas al ejecutar y el precio real al que se cierra cuando el mercado corre o hay poca liquidez.",
    examples: [
      "Frenar sobre asfalto mojado o gravilla: aunque pises el freno donde tocaba, el coche desliza un poco más.",
      "Pedir un encargo o transporte en hora punta: el tiempo o el precio final se desvía de lo calculado en calma."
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
      { label: "Cocina", text: "Echar la cantidad medida de aceite y producto antes de empezar, sabiendo qué pasa si la sartén está muy viva." },
      { label: "Carretera", text: "Incorporarte a un carril midiendo la distancia y la velocidad, sin meterte a ciegas." },
      { label: "Bolsillo", text: "Apartar el dinero de la jugada antes de empezar para que no dependa de improvisar sobre la marcha." },
      { label: "Peaje", text: "Tener en cuenta que abrir y cerrar ya tiene un coste base antes de ver si el tramo sale bien." }
    ]
  },
  NEXT: {
    title: "Observar siguiente turno",
    whatItDoes: "Avanzas una vela o pasas al siguiente minijuego sin forzar una entrada precipitada.",
    tension: 22,
    color: "#2ea043",
    analogies: [
      { label: "Cruce", text: "Esperar dos segundos a que pase una ráfaga o se despeje el paso antes de avanzar." },
      { label: "Taller", text: "Comprobar cómo asienta una pieza o una guía antes de dar el apriete definitivo." }
    ]
  },
  BE: {
    title: "Llevar red a punto cero (Breakeven)",
    whatItDoes: "Subes tu límite de salida cerca del punto de entrada (contando comisión) para intentar no perder si el precio vuelve.",
    tension: 58,
    color: "#d29922",
    analogies: [
      { label: "Cocina / vapor", text: "Andar tocando o cerrando la tapa a cada pequeño burbujeo: cortas el ritmo antes de que termine el proceso." },
      { label: "Seguridad", text: "Poner un candado o tope a mitad de camino: te cubre si hay un giro brusco, pero si queda muy pegado un bache normal te saca." },
      { label: "Ruido", text: "Confundir un retroceso normal de respiración con que la jugada ya se ha dado la vuelta del todo." },
      { label: "Comisión", text: "Recordar que 'cero' en el gráfico no siempre es cero neto si no cubres el coste de ida y vuelta." }
    ]
  },
  MOVE_STOP: {
    title: "Alejar el golpe en contra (Mover stop)",
    whatItDoes: "Empujas tu límite de pérdida más lejos para no asumir el corte previsto, aumentando el riesgo de la jugada.",
    tension: 92,
    color: "#f85149",
    analogies: [
      { label: "Fuego en la base", text: "Subir más el fuego cuando la comida ya se está pegando abajo: no arregla el error y agranda el estropicio." },
      { label: "Frenada tardía", text: "Retrasar el punto de frenada cuando ya vas pasado en una curva para no asumir que entraste colado." },
      { label: "Agujero mayor", text: "Intentar tapar una fuga pequeña abriendo un hueco más grande esperando que cambie la situación." },
      { label: "Regla rota", text: "Cambiar el límite de daño justo cuando la jugada ya va en tu contra, exponiendo más saldo del planeado." },
      { label: "Autoengaño", text: "Confundir 'tener esperanza de que gire' con tener una razón objetiva para aguantar más pérdida." }
    ]
  },
  TP: {
    title: "Cobrar objetivo (Take Profit)",
    whatItDoes: "Cierras la operación ganando el tramo previsto y restando la comisión de ida y vuelta.",
    tension: 28,
    color: "#2ea043",
    analogies: [
      { label: "Punto exacto", text: "Sacar una tanda cuando ya está en su punto, sin dejarla pasar por intentar rascar un poco más." },
      { label: "Plan cumplido", text: "Cobrar lo que habías marcado como objetivo antes de que el mercado dé la vuelta." },
      { label: "Cierre limpio", text: "Quedarte con el resultado neto una vez descontada la comisión real." }
    ]
  },
  SL: {
    title: "Cortar en pérdida (Stop-Loss)",
    whatItDoes: "Cierras asumiendo la pérdida planificada para frenar el golpe y activas la pausa anti-revenge.",
    tension: 82,
    color: "#f85149",
    analogies: [
      { label: "Freno de mano", text: "Tirar del freno a tiempo cuando la bajada se empina para no perder el control." },
      { label: "Pausa en hora punta", text: "Parar un momento a ordenar el puesto tras un fallo en cadena en vez de seguir corriendo a ciegas." },
      { label: "Corte limpio", text: "Aceptar una pérdida pequeña y prevista para proteger el resto de la cuenta." },
      { label: "Cabeza fría", text: "Respetar el descanso tras el golpe para que el enfado no decida la siguiente jugada." }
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
      feedbackOk: "Bien visto: perseguir el final del tirón es como correr detrás de un bus que ya arranca.",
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
