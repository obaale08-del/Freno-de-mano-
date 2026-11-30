/* ============================================================================
   1. MOTOR ESTRUCTURAL (Reglas, métricas de mercado, riesgo y bloqueos)
   ============================================================================ */
const INSTRUMENTS = {
  MES: { symbol: "MES", marketType: "Futuro (Índice)", label: "Micro E-mini S&P 500", tickSize: 0.25, tickValue: 1.25, commissionRT: 1.20 },
  MNQ: { symbol: "MNQ", marketType: "Futuro (Índice)", label: "Micro E-mini Nasdaq 100", tickSize: 0.25, tickValue: 0.50, commissionRT: 1.20 },
  AAPL_CFD: { symbol: "AAPL", marketType: "Acción / CFD", label: "Apple (simulación por tick/centavo)", tickSize: 0.10, tickValue: 1.00, commissionRT: 1.00 }
};

/* ============================================================================
   2. CAPA DIDÁCTICA POR ETAPAS (Introducción al mercado, riesgo y trampas)
   ============================================================================ */
const STAGES = [
  {
    id: "etapa_1_mercado",
    badge: "Etapa 1 / 5 · Mercado y Ticks",
    title: "Qué mueve el precio y qué te cobra el mercado",
    explanation: "En el mercado real (acciones, índices o futuros) cada movimiento mínimo o unidad de precio tiene un valor en dinero, y además pagas comisión. Si entras sin mirar el coste por tick y la comisión, el punto de equilibrio real nunca es cero.",
    mission: "Misión: Observa las velas, revisa el cálculo de riesgo y entra con plan o avanza velas para entender la estructura.",
    trap: "NONE",
    candles: [
      { o: 5500.00, h: 5501.75, l: 5499.25, c: 5501.25, fomoTrap: false },
      { o: 5501.25, h: 5502.50, l: 5500.50, c: 5502.00, fomoTrap: false },
      { o: 5502.00, h: 5503.25, l: 5501.00, c: 5502.75, fomoTrap: false }
    ]
  },
  {
    id: "etapa_2_fomo",
    badge: "Etapa 2 / 5 · Trampa FOMO",
    title: "La vela expansiva que llega tarde",
    explanation: "Cuando aparece una vela grande tras un tramo ya recorrido, el impulso suele atraer entradas tardías por miedo a quedarse fuera (FOMO). Perseguir el precio aleja tu stop o dispara el riesgo.",
    mission: "Misión: Identifica la vela marcada en ámbar (FOMO). Practica esperar o medir bien el tamaño antes de entrar.",
    trap: "FOMO",
    candles: [
      { o: 5501.00, h: 5502.25, l: 5500.25, c: 5501.75, fomoTrap: false },
      { o: 5501.75, h: 5502.75, l: 5501.00, c: 5502.25, fomoTrap: false },
      { o: 5502.25, h: 5509.25, l: 5502.00, c: 5508.50, fomoTrap: true }
    ]
  },
  {
    id: "etapa_3_be",
    badge: "Etapa 3 / 5 · Breakeven y Ruido",
    title: "No asfixies la operación con un BE prematuro",
    explanation: "El precio respira mediante retrocesos normales. Si mueves el stop a breakeven demasiado pronto dentro del ruido habitual, un simple respiro del mercado te saca a cero o con pequeña comisión antes de que llegue el objetivo.",
    mission: "Misión: Abre una posición y observa la diferencia entre mover a BE en medio del ruido o gestionar con calma.",
    trap: "EARLY_BE",
    candles: [
      { o: 5502.00, h: 5503.50, l: 5501.25, c: 5503.00, fomoTrap: false },
      { o: 5503.00, h: 5505.75, l: 5502.50, c: 5505.00, fomoTrap: false },
      { o: 5505.00, h: 5505.50, l: 5503.25, c: 5503.75, fomoTrap: false }
    ]
  },
  {
    id: "etapa_4_stop",
    badge: "Etapa 4 / 5 · Stop-Loss Intocable",
    title: "Mover el stop en contra rompe el plan",
    explanation: "El stop-loss define dónde tu idea pierde sentido. Alargarlo en contra para 'no asumir la pérdida' no arregla el análisis: multiplica el daño potencial de un solo trade.",
    mission: "Misión: Con una posición abierta, comprueba qué ocurre si intentas mover el stop en contra frente a cerrar según plan.",
    trap: "MOVE_STOP",
    candles: [
      { o: 5504.00, h: 5504.75, l: 5502.50, c: 5503.00, fomoTrap: false },
      { o: 5503.00, h: 5503.50, l: 5500.75, c: 5501.25, fomoTrap: false },
      { o: 5501.25, h: 5501.75, l: 5498.50, c: 5499.00, fomoTrap: false }
    ]
  },
  {
    id: "etapa_5_revenge",
    badge: "Etapa 5 / 5 · Anti-Revenge y Límites",
    title: "Pausa obligatoria tras pérdida y control de sesión",
    explanation: "Después de una pérdida, el sistema emocional empuja a recuperar rápido. La pausa anti-revenge y los límites de pérdida diaria/operaciones actúan como freno de mano para proteger la cuenta.",
    mission: "Misión: Cierra una operación en Stop para activar la pausa y comprueba cómo frena los impulsos.",
    trap: "REVENGE",
    candles: [
      { o: 5501.50, h: 5503.00, l: 5500.50, c: 5502.25, fomoTrap: false },
      { o: 5502.25, h: 5503.50, l: 5499.50, c: 5500.00, fomoTrap: false },
      { o: 5500.00, h: 5501.50, l: 5498.00, c: 5500.75, fomoTrap: false }
    ]
  }
];

function createSession() {
  return {
    initialBalance: 10000,
    balance: 10000,
    discipline: 100,
    trades: 0,
    maxTrades: 8,
    maxRiskPct: 1.5,
    maxDailyLoss: 450,
    cooldownSec: 8,
    cooldownRemaining: 0,
    locked: false,
    lockReason: "",
    stageIndex: 0,
    candleStep: 2,
    activePosition: null,
    intrusiveMode: true,
    pendingAction: null
  };
}

let session = createSession();
let cooldownTimer = null;

const $ = (id) => document.getElementById(id);

function logMsg(text) {
  const stamp = new Date().toLocaleTimeString();
  $("log").textContent = `[${stamp}] ${text}\n` + $("log").textContent;
}

function getStage() {
  return STAGES[session.stageIndex % STAGES.length];
}

function getVisibleCandles() {
  const st = getStage();
  return st.candles.slice(0, Math.min(session.candleStep, st.candles.length));
}

function getMetrics() {
  const inst = INSTRUMENTS[$("instrumentSelect").value];
  const stopTicks = Math.max(1, Number($("stopTicksInput").value) || 16);
  const tpTicks = Math.max(1, Number($("tpTicksInput").value) || 32);
  const riskBudget = session.balance * (session.maxRiskPct / 100);
  const riskPerUnit = stopTicks * inst.tickValue + inst.commissionRT;
  const maxUnits = Math.max(1, Math.floor(riskBudget / riskPerUnit));
  const beTicks = Math.ceil(inst.commissionRT / inst.tickValue);
  const rr = (tpTicks / stopTicks).toFixed(2);
  return { inst, stopTicks, tpTicks, riskBudget, riskPerUnit, maxUnits, beTicks, rr };
}

function addDiscipline(delta, reason) {
  session.discipline = Math.max(0, Math.min(100, session.discipline + delta));
  const sign = delta >= 0 ? `+${delta}` : `${delta}`;
  logMsg(`${reason} (${sign} disciplina -> ${session.discipline}/100)`);
}

function checkLocks() {
  const dailyLoss = Math.max(0, session.initialBalance - session.balance);
  if (dailyLoss >= session.maxDailyLoss) {
    session.locked = true;
    session.lockReason = `Freno de mano activado: pérdida diaria de $${dailyLoss.toFixed(2)} alcanza el tope de $${session.maxDailyLoss.toFixed(2)}.`;
  } else if (session.trades >= session.maxTrades) {
    session.locked = true;
    session.lockReason = `Sesión cerrada: completaste el máximo de ${session.maxTrades} operaciones de práctica.`;
  } else if (session.discipline <= 0) {
    session.locked = true;
    session.lockReason = "Sesión bloqueada por TILT: la disciplina llegó a 0/100.";
  }
}

function startCooldown() {
  session.cooldownRemaining = session.cooldownSec;
  if (cooldownTimer) clearInterval(cooldownTimer);
  cooldownTimer = setInterval(() => {
    session.cooldownRemaining = Math.max(0, session.cooldownRemaining - 1);
    if (session.cooldownRemaining === 0) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
    }
    render();
  }, 1000);
}

/* ============================================================================
   3. INTERCEPCIÓN DIDÁCTICA INTRUSIVA ("Freno de mano" explicativo)
   ============================================================================ */
function openInstructorModal(title, explanation, penaltyText, onConfirm) {
  session.pendingAction = onConfirm;
  $("modalTitle").textContent = title;
  $("modalBody").textContent = explanation;
  $("modalPenalty").textContent = penaltyText;
  $("instructorModal").classList.add("open");
}

function closeInstructorModal(executePending) {
  const fn = session.pendingAction;
  session.pendingAction = null;
  $("instructorModal").classList.remove("open");
  if (executePending && typeof fn === "function") {
    fn();
  }
}

function executeEnterTrade() {
  const m = getMetrics();
  const st = getStage();
  const visible = getVisibleCandles();
  const last = visible[visible.length - 1];
  const isFomo = Boolean(last && last.fomoTrap);

  const units = Math.min(m.maxUnits, 2);
  const estRisk = units * m.riskPerUnit;

  if (isFomo) {
    addDiscipline(-12, "Entraste en vela expansiva marcada como FOMO");
  } else if (estRisk > m.riskBudget * 1.15) {
    addDiscipline(-10, `Tamaño por encima del presupuesto de riesgo (${estRisk.toFixed(2)}$ > ${m.riskBudget.toFixed(2)}$)`);
  } else {
    addDiscipline(5, `Entrada registrada en ${m.inst.symbol} (${units} ud., R:R 1:${m.rr})`);
  }

  session.trades += 1;
  session.activePosition = {
    units,
    inst: m.inst,
    stopTicks: m.stopTicks,
    tpTicks: m.tpTicks,
    movedBeEarly: false
  };

  logEvent(`Posición abierta en ${st.badge}: ${units}x ${m.inst.symbol} | Stop ${m.stopTicks} ticks | TP ${m.tpTicks} ticks.`);
  checkLocks();
  render();
}

function onEnterClick() {
  if (session.locked || session.activePosition) return;

  if (session.cooldownRemaining > 0) {
    addDiscipline(-15, `Intento de operar durante pausa anti-revenge (${session.cooldownRemaining}s)`);
    checkLocks();
    render();
    if (session.intrusiveMode) {
      openInstructorModal(
        "Freno de Mano: Pausa Anti-Revenge activa",
        `Acabas de cerrar una pérdida y quedan ${session.cooldownRemaining}s de enfriamiento. Operar en caliente busca recuperar rápido y suele encadenar errores.`,
        "Impacto aplicado: -15 puntos de disciplina por intentar entrar durante la pausa.",
        null
      );
    }
    return;
  }

  const visible = getVisibleCandles();
  const last = visible[visible.length - 1];
  if (session.intrusiveMode && last && last.fomoTrap) {
    openInstructorModal(
      "Alerta Didáctica: Posible entrada FOMO",
      "La última vela muestra una expansión brusca lejos de la zona previa. Si entras aquí, el stop lógico queda lejos o asumes más riesgo del planeado.",
      "Si continúas con esta entrada trampa: -12 puntos de disciplina.",
      executeEnterTrade
    );
    return;
  }

  executeEnterTrade();
}

function executeMoveStopAgainst() {
  if (!session.activePosition) return;
  session.activePosition.stopTicks += 8;
  addDiscipline(-18, "Stop-loss movido en contra (+8 ticks añadidos al riesgo)");
  checkLocks();
  render();
}

function onMoveStopClick() {
  if (session.locked || !session.activePosition) return;
  if (session.intrusiveMode) {
    openInstructorModal(
      "Freno de Mano: Mover el Stop en contra",
      "Ampliar el stop cuando el precio va en tu contra convierte una pérdida controlada en un golpe mayor. El stop protege tu capital, no es una línea negociable.",
      "Si mueves el stop en contra: -18 puntos de disciplina y +8 ticks de riesgo.",
      executeMoveStopAgainst
    );
    return;
  }
  executeMoveStopAgainst();
}

function executeBreakeven() {
  if (!session.activePosition) return;
  const st = getStage();
  const earlyNoise = st.trap === "EARLY_BE" && session.candleStep < st.candles.length;
  session.activePosition.movedBeEarly = earlyNoise;
  if (earlyNoise) {
    addDiscipline(-8, "Breakeven movido demasiado pronto en zona de ruido");
  } else {
    addDiscipline(6, "Breakeven aplicado con criterio");
  }
  checkLocks();
  render();
}

function onBreakevenClick() {
  if (session.locked || !session.activePosition) return;
  const st = getStage();
  const earlyNoise = st.trap === "EARLY_BE" && session.candleStep < st.candles.length;
  if (session.intrusiveMode && earlyNoise) {
    openInstructorModal(
      "Alerta Didáctica: Breakeven prematuro",
      "El precio acaba de avanzar y está haciendo un retroceso normal. Mover el stop a breakeven tan pronto suele hacer que el ruido te saque a cero antes de tiempo.",
      "Si mueves a BE ahora: -8 puntos de disciplina.",
      executeBreakeven
    );
    return;
  }
  executeBreakeven();
}

function closePosition(outcome) {
  if (session.locked || !session.activePosition) return;
  const pos = session.activePosition;
  const m = getMetrics();
  const ticks = outcome === "TP" ? pos.tpTicks : outcome === "BE" ? m.beTicks : -pos.stopTicks;
  const gross = ticks * pos.inst.tickValue * pos.units;
  const comm = pos.inst.commissionRT * pos.units;
  const net = gross - comm;

  session.balance += net;
  session.activePosition = null;
  logMsg(`Cierre en ${outcome}: Bruto ${gross >= 0 ? "+" : ""}$${gross.toFixed(2)} | Comisión -$${comm.toFixed(2)} | Neto ${net >= 0 ? "+" : ""}$${net.toFixed(2)}.`);

  if (net < 0) {
    startCooldown();
  }

  if (session.candleStep < getStage().candles.length) {
    session.candleStep += 1;
  } else {
    session.stageIndex += 1;
    session.candleStep = 2;
  }

  checkLocks();
  render();
}

function nextCandleOrStage() {
  if (session.locked) return;
  const st = getStage();
  if (session.candleStep < st.candles.length) {
    session.candleStep += 1;
    addDiscipline(2, "Siguiente vela observada sin precipitación");
  } else {
    addDiscipline(5, `Etapa superada con control (${st.badge})`);
    session.activePosition = null;
    session.stageIndex += 1;
    session.candleStep = 2;
  }
  checkLocks();
  render();
}

function drawChart() {
  const canvas = $("chartCanvas");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(280, Math.floor(rect.width * dpr));
  canvas.height = Math.max(170, Math.floor(rect.height * dpr));
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const candles = getVisibleCandles();
  const maxP = Math.max(...candles.map((c) => c.h)) + 1.5;
  const minP = Math.min(...candles.map((c) => c.l)) - 1.5;
  const toY = (p) => h - 22 - ((p - minP) / Math.max(0.5, maxP - minP)) * (h - 44);

  const stepX = (w - 50) / Math.max(1, candles.length);
  candles.forEach((c, idx) => {
    const x = 28 + idx * stepX + stepX * 0.22;
    const cw = Math.max(14, Math.min(38, stepX * 0.46));
    const cx = x + cw / 2;
    const bull = c.c >= c.o;

    ctx.strokeStyle = "#96a5b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, toY(c.h));
    ctx.lineTo(cx, toY(c.l));
    ctx.stroke();

    const top = toY(Math.max(c.o, c.c));
    const bot = toY(Math.min(c.o, c.c));
    ctx.fillStyle = bull ? "#2ea043" : "#f85149";
    ctx.fillRect(x, top, cw, Math.max(3, bot - top));

    if (c.fomoTrap) {
      ctx.strokeStyle = "#d29922";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 3, top - 3, cw + 6, Math.max(9, bot - top + 6));
    }
  });
}

function render() {
  const st = getStage();
  const m = getMetrics();
  const dailyLoss = Math.max(0, session.initialBalance - session.balance);

  $("stageBadge").textContent = st.badge;
  $("stageTitle").textContent = st.title;
  $("stageExplanation").textContent = st.explanation;
  $("stageMission").textContent = st.mission;
  $("intrusiveToggleBtn").textContent = session.intrusiveMode ? "Modo intrusivo: ON" : "Modo intrusivo: OFF";

  $("balanceVal").textContent = "$" + session.balance.toFixed(2);
  $("disciplineVal").textContent = `${session.discipline} / 100`;
  $("tradesVal").textContent = `${session.trades} / ${session.maxTrades}`;
  $("dailyLossVal").textContent = `$${dailyLoss.toFixed(2)} / $${session.maxDailyLoss.toFixed(2)}`;
  $("cooldownVal").textContent = session.cooldownRemaining > 0 ? `${session.cooldownRemaining}s pausa` : "Listo";

  $("calcSummary").innerHTML =
    `Tipo: <strong>${m.inst.marketType}</strong><br>` +
    `Presupuesto riesgo (${session.maxRiskPct}%): <strong>$${m.riskBudget.toFixed(2)}</strong><br>` +
    `Riesgo / unidad (${m.stopTicks} ticks + com.): <strong>$${m.riskPerUnit.toFixed(2)}</strong><br>` +
    `Máx. unidades sugeridas: <strong>${m.maxUnits}</strong> | R:R <strong>1:${m.rr}</strong><br>` +
    `BE mínimo por comisión: <strong>~${m.beTicks} ticks</strong>`;

  const lockBanner = $("lockBanner");
  lockBanner.style.display = session.locked ? "block" : "none";
  if (session.locked) lockBanner.textContent = session.lockReason;

  const warnBanner = $("warnBanner");
  warnBanner.style.display = !session.locked && session.activePosition ? "block" : "none";
  if (!session.locked && session.activePosition) {
    const p = session.activePosition;
    warnBanner.textContent = `Operación abierta: ${p.units}x ${p.inst.symbol} · Stop ${p.stopTicks} ticks · TP ${p.tpTicks} ticks. Gestiona o cierra.`;
  }

  const hasPos = Boolean(session.activePosition);
  $("btnEnter").disabled = session.locked || hasPos;
  $("btnNext").disabled = session.locked;
  $("btnBe").disabled = session.locked || !hasPos;
  $("btnMoveStop").disabled = session.locked || !hasPos;
  $("btnCloseTp").disabled = session.locked || !hasPos;
  $("btnCloseSl").disabled = session.locked || !hasPos;

  drawChart();
}

function bind() {
  $("instrumentSelect").onchange = render;
  $("stopTicksInput").oninput = render;
  $("tpTicksInput").oninput = render;
  $("intrusiveToggleBtn").onclick = () => {
    session.intrusiveMode = !session.intrusiveMode;
    logMsg(`Modo intrusivo ${session.intrusiveMode ? "activado" : "desactivado"}.`);
    render();
  };
  $("btnEnter").onclick = onEnterClick;
  $("btnNext").onclick = nextCandleOrStage;
  $("btnBe").onclick = onBreakevenClick;
  $("btnMoveStop").onclick = onMoveStopClick;
  $("btnCloseTp").onclick = () => closePosition("TP");
  $("btnCloseSl").onclick = () => closePosition("SL");
  $("modalCancel").onclick = () => closeInstructorModal(false);
  $("modalConfirm").onclick = () => closeInstructorModal(true);
  $("btnReset").onclick = () => {
    if (cooldownTimer) clearInterval(cooldownTimer);
    cooldownTimer = null;
    const keepIntrusive = session.intrusiveMode;
    session = createSession();
    session.intrusiveMode = keepIntrusive;
    $("log").textContent = "";
    logMsg("Nueva sesión didáctica iniciada desde la Etapa 1.");
    render();
  };
  window.onresize = drawChart;
}

bind();
logMsg("Juego didáctico Freno de Mano cargado: 5 etapas + motor de riesgo y freno intrusivo.");
render();
