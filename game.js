const CONTRACTS = {
  MES: { symbol: "MES", label: "Micro E-mini S&P 500", tickSize: 0.25, tickValue: 1.25, commissionRT: 1.20 },
  MNQ: { symbol: "MNQ", label: "Micro E-mini Nasdaq 100", tickSize: 0.25, tickValue: 0.50, commissionRT: 1.20 },
  FDXS: { symbol: "FDXS", label: "Micro-DAX", tickSize: 1.0, tickValue: 1.00, commissionRT: 1.50 }
};

const SCENARIOS = [
  {
    id: "r01_fomo",
    trap: "FOMO",
    title: "Ronda 1 — Vela expansiva ya lejos de tu zona",
    lesson: "Si persigues el precio tras un tirón grande, el stop lógico queda lejos o el riesgo se dispara. Esperar o buscar zona limpia protege tu cuenta.",
    idealRange: [5500.0, 5502.0],
    suggestedStopTicks: 16,
    suggestedTpTicks: 32,
    candles: [
      { o: 5500.5, h: 5502.25, l: 5499.5, c: 5501.25, fomoTrap: false },
      { o: 5501.25, h: 5502.5, l: 5500.25, c: 5501.75, fomoTrap: false },
      { o: 5501.75, h: 5508.5, l: 5501.5, c: 5507.75, fomoTrap: true }
    ]
  },
  {
    id: "r02_be_noise",
    trap: "BREAKEVEN_RUIDO",
    title: "Ronda 2 — Avance inicial con retroceso de ruido",
    lesson: "Mover el stop a breakeven demasiado pronto dentro del ruido habitual hace que te saque a cero justo antes de que el movimiento continúe.",
    idealRange: [5501.0, 5503.0],
    suggestedStopTicks: 16,
    suggestedTpTicks: 32,
    candles: [
      { o: 5501.5, h: 5503.0, l: 5500.5, c: 5502.5, fomoTrap: false },
      { o: 5502.5, h: 5505.5, l: 5502.0, c: 5504.75, fomoTrap: false },
      { o: 5504.75, h: 5505.25, l: 5503.0, c: 5503.5, fomoTrap: false }
    ]
  },
  {
    id: "r03_stop_against",
    trap: "STOP_EN_CONTRA",
    title: "Ronda 3 — Presión contra tu stop inicial",
    lesson: "Si la idea se invalida y mueves el stop en contra para 'darle aire', conviertes una pérdida controlada en un golpe mayor.",
    idealRange: [5503.0, 5505.0],
    suggestedStopTicks: 14,
    suggestedTpTicks: 28,
    candles: [
      { o: 5504.0, h: 5505.0, l: 5502.5, c: 5503.25, fomoTrap: false },
      { o: 5503.25, h: 5503.75, l: 5500.5, c: 5501.0, fomoTrap: false },
      { o: 5501.0, h: 5501.5, l: 5498.5, c: 5499.0, fomoTrap: false }
    ]
  }
];

function createSession() {
  return {
    initialBalance: 10000,
    balance: 10000,
    discipline: 100,
    trades: 0,
    maxTrades: 6,
    maxRiskPct: 1.5,
    maxDailyLoss: 450,
    cooldownSec: 8,
    cooldownRemaining: 0,
    locked: false,
    lockReason: "",
    roundIndex: 0,
    candleStep: 2,
    activePosition: null,
    history: []
  };
}

let session = createSession();
let cooldownInterval = null;

function $(id) {
  return document.getElementById(id);
}

function logEvent(msg) {
  const stamp = new Date().toLocaleTimeString();
  $("log").textContent = `[${stamp}] ${msg}\n` + $("log").textContent;
}

function getCurrentScenario() {
  return SCENARIOS[session.roundIndex % SCENARIOS.length];
}

function getVisibleCandles() {
  const sc = getCurrentScenario();
  return sc.candles.slice(0, Math.min(session.candleStep, sc.candles.length));
}

function getRiskMetrics() {
  const contract = CONTRACTS[$("contractSelect").value];
  const stopTicks = Math.max(1, Number($("stopTicksInput").value) || 16);
  const tpTicks = Math.max(1, Number($("tpTicksInput").value) || 32);
  const riskBudget = session.balance * (session.maxRiskPct / 100);
  const riskPerContract = stopTicks * contract.tickValue + contract.commissionRT;
  const maxContracts = Math.max(1, Math.floor(riskBudget / riskPerContract));
  const beTicks = Math.ceil(contract.commissionRT / contract.tickValue);
  const rrRatio = (tpTicks / stopTicks).toFixed(2);

  return { contract, stopTicks, tpTicks, riskBudget, riskPerContract, maxContracts, beTicks, rrRatio };
}

function adjustDiscipline(delta, reason) {
  session.discipline = Math.max(0, Math.min(100, session.discipline + delta));
  const sign = delta >= 0 ? `+${delta}` : `${delta}`;
  logEvent(`${reason} (${sign} disciplina -> ${session.discipline}/100)`);
}

function checkSessionLocks() {
  const dailyLoss = Math.max(0, session.initialBalance - session.balance);
  if (dailyLoss >= session.maxDailyLoss) {
    session.locked = true;
    session.lockReason = `Sesión bloqueada: pérdida diaria de $${dailyLoss.toFixed(2)} alcanza el límite de $${session.maxDailyLoss.toFixed(2)}.`;
  } else if (session.trades >= session.maxTrades) {
    session.locked = true;
    session.lockReason = `Sesión cerrada: alcanzaste el tope de ${session.maxTrades} operaciones.`;
  } else if (session.discipline <= 0) {
    session.locked = true;
    session.lockReason = "Sesión bloqueada por TILT: tu índice de disciplina llegó a 0.";
  }
}

function startCooldown() {
  session.cooldownRemaining = session.cooldownSec;
  if (cooldownInterval) clearInterval(cooldownInterval);
  cooldownInterval = setInterval(() => {
    session.cooldownRemaining = Math.max(0, session.cooldownRemaining - 1);
    if (session.cooldownRemaining === 0) {
      clearInterval(cooldownInterval);
      cooldownInterval = null;
    }
    render();
  }, 1000);
}

function advanceRound() {
  session.activePosition = null;
  session.roundIndex += 1;
  session.candleStep = 2;
}

function handleEnterTrade() {
  if (session.locked) return;
  if (session.cooldownRemaining > 0) {
    adjustDiscipline(-15, `Intento de entrada durante pausa anti-revenge (${session.cooldownRemaining}s)`);
    checkSessionLocks();
    render();
    return;
  }

  const m = getRiskMetrics();
  const sc = getCurrentScenario();
  const visible = getVisibleCandles();
  const lastCandle = visible[visible.length - 1];
  const isFomo = Boolean(lastCandle && lastCandle.fomoTrap);

  const contractsToUse = Math.min(m.maxContracts, 2);
  const totalRisk = contractsToUse * m.riskPerContract;

  if (totalRisk > m.riskBudget * 1.15) {
    adjustDiscipline(-12, `Exceso de riesgo (${totalRisk.toFixed(2)}$ vs límite ${m.riskBudget.toFixed(2)}$)`);
  } else if (isFomo) {
    adjustDiscipline(-12, "Entrada FOMO tras vela expansiva alejada de zona");
  } else {
    adjustDiscipline(4, `Entrada planificada (${contractsToUse} ${m.contract.symbol}, R:R 1:${m.rrRatio})`);
  }

  session.trades += 1;
  session.activePosition = {
    contracts: contractsToUse,
    contract: m.contract,
    stopTicks: m.stopTicks,
    tpTicks: m.tpTicks,
    movedStopAgainst: false,
    movedToBe: false
  };

  logEvent(`Abierta posición en ${sc.title}: ${contractsToUse}x ${m.contract.symbol}, Stop ${m.stopTicks} ticks, TP ${m.tpTicks} ticks.`);
  checkSessionLocks();
  render();
}

function handleMoveStopAgainst() {
  if (session.locked || !session.activePosition) return;
  session.activePosition.stopTicks += 8;
  session.activePosition.movedStopAgainst = true;
  adjustDiscipline(-18, "Stop-loss movido en contra (+8 ticks de riesgo extra)");
  checkSessionLocks();
  render();
}

function handleBreakeven() {
  if (session.locked || !session.activePosition) return;
  const sc = getCurrentScenario();
  session.activePosition.movedToBe = true;
  if (sc.trap === "BREAKEVEN_RUIDO" && session.candleStep < sc.candles.length) {
    adjustDiscipline(-8, "Breakeven movido demasiado pronto en zona de ruido");
  } else {
    adjustDiscipline(6, "Breakeven activado con criterio");
  }
  checkSessionLocks();
  render();
}

function handleClosePosition(outcome) {
  if (session.locked || !session.activePosition) return;
  const pos = session.activePosition;
  const ticksResult = outcome === "TP" ? pos.tpTicks : outcome === "BE" ? pos.contract.tickSize ? Math.ceil(pos.contract.commissionRT / pos.contract.tickValue) : 1 : -pos.stopTicks;
  const gross = ticksResult * pos.contract.tickValue * pos.contracts;
  const commission = pos.contract.commissionRT * pos.contracts;
  const net = gross - commission;

  session.balance += net;
  session.history.push({
    round: getCurrentScenario().id,
    contract: pos.contract.symbol,
    net,
    movedStopAgainst: pos.movedStopAgainst,
    movedToBe: pos.movedToBe
  });

  logEvent(`Cierre (${outcome}): Bruto ${gross >= 0 ? "+" : ""}$${gross.toFixed(2)}, Comisión -$${commission.toFixed(2)}, Neto ${net >= 0 ? "+" : ""}$${net.toFixed(2)}.`);

  if (net < 0) {
    startCooldown();
  }

  advanceRound();
  checkSessionLocks();
  render();
}

function handleNextCandleOrRound() {
  if (session.locked) return;
  const sc = getCurrentScenario();
  if (session.candleStep < sc.candles.length) {
    session.candleStep += 1;
    adjustDiscipline(2, "Avance de vela observado con calma");
  } else {
    adjustDiscipline(5, "Ronda completada sin forzar entrada inválida");
    advanceRound();
  }
  checkSessionLocks();
  render();
}

function drawChart() {
  const canvas = $("chartCanvas");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(300, Math.floor(rect.width * dpr));
  canvas.height = Math.max(180, Math.floor(rect.height * dpr));
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const candles = getVisibleCandles();
  const highs = candles.map((c) => c.h);
  const lows = candles.map((c) => c.l);
  const maxP = Math.max(...highs) + 1.5;
  const minP = Math.min(...lows) - 1.5;
  const priceToY = (p) => h - 24 - ((p - minP) / Math.max(0.5, maxP - minP)) * (h - 48);

  const stepX = (w - 60) / Math.max(1, candles.length);
  candles.forEach((c, idx) => {
    const x = 35 + idx * stepX + stepX * 0.25;
    const candleW = Math.max(14, Math.min(36, stepX * 0.45));
    const centerX = x + candleW / 2;
    const bullish = c.c >= c.o;

    ctx.strokeStyle = "#98a6b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX, priceToY(c.h));
    ctx.lineTo(centerX, priceToY(c.l));
    ctx.stroke();

    const topY = priceToY(Math.max(c.o, c.c));
    const botY = priceToY(Math.min(c.o, c.c));
    ctx.fillStyle = bullish ? "#2ea043" : "#f85149";
    ctx.fillRect(x, topY, candleW, Math.max(3, botY - topY));

    if (c.fomoTrap) {
      ctx.strokeStyle = "#d29922";
      ctx.strokeRect(x - 3, topY - 3, candleW + 6, Math.max(9, botY - topY + 6));
    }
  });
}

function render() {
  const sc = getCurrentScenario();
  const m = getRiskMetrics();
  const dailyLoss = Math.max(0, session.initialBalance - session.balance);

  $("balanceVal").textContent = "$" + session.balance.toFixed(2);
  $("disciplineVal").textContent = `${session.discipline} / 100`;
  $("tradesVal").textContent = `${session.trades} / ${session.maxTrades}`;
  $("dailyLossVal").textContent = `$${dailyLoss.toFixed(2)} / $${session.maxDailyLoss.toFixed(2)}`;
  $("cooldownVal").textContent = session.cooldownRemaining > 0 ? `${session.cooldownRemaining}s pausa` : "Listo";

  $("scenarioTitle").textContent = sc.title;
  $("scenarioLesson").textContent = sc.lesson;

  $("calcSummary").innerHTML =
    `Riesgo máx. (${session.maxRiskPct}%): <strong>$${m.riskBudget.toFixed(2)}</strong><br>` +
    `Riesgo / contrato (${m.stopTicks} ticks + com.): <strong>$${m.riskPerContract.toFixed(2)}</strong><br>` +
    `Máx. contratos sugeridos: <strong>${m.maxContracts}</strong> | Ratio R:R: <strong>1:${m.rrRatio}</strong><br>` +
    `Breakeven mínimo por comisión: <strong>~${m.beTicks} ticks</strong>`;

  const lockBanner = $("lockBanner");
  if (session.locked) {
    lockBanner.style.display = "block";
    lockBanner.textContent = session.lockReason;
  } else {
    lockBanner.style.display = "none";
  }

  const warnBanner = $("warnBanner");
  if (!session.locked && session.activePosition) {
    warnBanner.style.display = "block";
    warnBanner.textContent = `Posición abierta: ${session.activePosition.contracts}x ${session.activePosition.contract.symbol} (Stop ${session.activePosition.stopTicks} ticks, TP ${session.activePosition.tpTicks} ticks). Cierra en TP, Stop o BE.`;
  } else {
    warnBanner.style.display = "none";
  }

  const hasPos = Boolean(session.activePosition);
  $("btnEnter").disabled = session.locked || hasPos;
  $("btnNext").disabled = session.locked;
  $("btnMoveStop").disabled = session.locked || !hasPos;
  $("btnBe").disabled = session.locked || !hasPos;
  $("btnCloseTp").disabled = session.locked || !hasPos;
  $("btnCloseSl").disabled = session.locked || !hasPos;

  drawChart();
}

function bindEvents() {
  $("contractSelect").onchange = render;
  $("stopTicksInput").oninput = render;
  $("tpTicksInput").oninput = render;
  $("btnEnter").onclick = handleEnterTrade;
  $("btnNext").onclick = handleNextCandleOrRound;
  $("btnMoveStop").onclick = handleMoveStopAgainst;
  $("btnBe").onclick = handleBreakeven;
  $("btnCloseTp").onclick = () => handleClosePosition("TP");
  $("btnCloseSl").onclick = () => handleClosePosition("SL");
  $("btnReset").onclick = () => {
    if (cooldownInterval) clearInterval(cooldownInterval);
    cooldownInterval = null;
    session = createSession();
    $("log").textContent = "";
    logEvent("Esqueleto reiniciado: $10,000.00 de saldo y 100 de disciplina.");
    render();
  };
  window.onresize = drawChart;
}

bindEvents();
logEvent("Esqueleto didáctico cargado. Ajusta contrato/stop/TP y prueba rondas o trampas.");
render();
