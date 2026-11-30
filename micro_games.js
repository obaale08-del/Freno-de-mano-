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

const BUTTON_EXPLANATIONS = {
  ENTER: {
    title: "Abrir posición (Entrar)",
    whatItDoes: "Tomas una postura al alza en este escenario aplicando el tamaño calculado y el peaje de comisión.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Poner en marcha una tarea o dar el primer paso tras mirar el terreno: si entras con medida, sabes cuánto arriesgas antes de que pase nada.",
    tension: 40,
    color: "#388bfd"
  },
  NEXT: {
    title: "Observar siguiente turno",
    whatItDoes: "Avanzas una vela o pasas al siguiente minijuego sin forzar una entrada precipitada.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Esperar unos segundos a que pase una ráfaga o se aclare la vista antes de cruzar: no operar también es una decisión.",
    tension: 22,
    color: "#2ea043"
  },
  BE: {
    title: "Llevar red a punto cero (Breakeven)",
    whatItDoes: "Subes tu límite de salida cerca del punto de entrada (contando comisión) para intentar no perder si el precio vuelve.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Asegurar el candado de la puerta a medio camino: protege de un giro brusco, pero si lo pones demasiado pegado un simple bache te deja fuera.",
    tension: 58,
    color: "#d29922"
  },
  MOVE_STOP: {
    title: "Alejar el golpe en contra (Mover stop)",
    whatItDoes: "Empujas tu límite de pérdida más lejos para no asumir el corte previsto, aumentando el riesgo de la jugada.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Subir el fuego cuando ya se está pegando el fondo en vez de apartar la olla: buscas alivio momentáneo y agrandas el daño.",
    tension: 92,
    color: "#f85149"
  },
  TP: {
    title: "Cobrar objetivo (Take Profit)",
    whatItDoes: "Cierras la operación ganando el tramo previsto y restando la comisión de ida y vuelta.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Retirar a tiempo lo que ya está en su punto antes de que se enfríe o se pase.",
    tension: 28,
    color: "#2ea043"
  },
  SL: {
    title: "Cortar en pérdida (Stop-Loss)",
    whatItDoes: "Cierras asumiendo la pérdida planificada para frenar el golpe y activas la pausa anti-revenge.",
    analogyTag: "Equivale en lo cotidiano a...",
    analogy: "Bajar el ritmo y parar un momento cuando algo sale mal para no encadenar fallos por prisa.",
    tension: 82,
    color: "#f85149"
  }
};

const MINI_GAMES = [
  {
    badge: "Minijuego 1/4 · El anzuelo FOMO",
    prompt: "Aparece una vela verde muy larga tras un tramo ya subido. Todos parecen llegar tarde.",
    hint: "Piensa: si entras detrás de un tirón ya estirado, ¿dónde queda tu margen de error?",
    candles: [
      { o: 5500.0, h: 5501.5, l: 5499.5, c: 5501.0, fomo: false },
      { o: 5501.0, h: 5502.25, l: 5500.5, c: 5501.75, fomo: false },
      { o: 5501.75, h: 5509.0, l: 5501.5, c: 5508.25, fomo: true }
    ]
  },
  {
    badge: "Minijuego 2/4 · La trampa del Breakeven temprano",
    prompt: "El precio avanzó un poco y ahora hace un pequeño retroceso normal.",
    hint: "Prueba a ver qué significa 'Breakeven' (punto cero) y por qué moverlo antes de tiempo puede sacarte en un respiro.",
    candles: [
      { o: 5502.0, h: 5503.5, l: 5501.25, c: 5503.0, fomo: false },
      { o: 5503.0, h: 5505.5, l: 5502.5, c: 5504.75, fomo: false },
      { o: 5504.75, h: 5505.25, l: 5503.25, c: 5503.75, fomo: false }
    ]
  },
  {
    badge: "Minijuego 3/4 · La tentación de mover el Stop",
    prompt: "La jugada va en contra y se acerca a tu límite de corte.",
    hint: "Observar qué pasa si 'alejas el golpe en contra' frente a aceptar el corte previsto.",
    candles: [
      { o: 5504.0, h: 5504.75, l: 5502.25, c: 5502.75, fomo: false },
      { o: 5502.75, h: 5503.25, l: 5500.25, c: 5501.0, fomo: false },
      { o: 5501.0, h: 5501.5, l: 5498.25, c: 5499.0, fomo: false }
    ]
  },
  {
    badge: "Minijuego 4/4 · El freno tras la pérdida",
    prompt: "Tras una pérdida, el cuerpo pide darle rápido otra vez para recuperar.",
    hint: "La pausa anti-revenge frena el impulso para que decidas con cabeza fría.",
    candles: [
      { o: 5501.0, h: 5502.5, l: 5500.0, c: 5501.75, fomo: false },
      { o: 5501.75, h: 5502.75, l: 5499.0, c: 5499.5, fomo: false },
      { o: 5499.5, h: 5501.0, l: 5498.0, c: 5500.25, fomo: false }
    ]
  }
];
