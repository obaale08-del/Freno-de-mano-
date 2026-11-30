let state = freshState();
let timer = null;
let analogyIdx = 0;

const el = (id) => document.getElementById(id);

function logLine(msg) {
  const stamp = new Date().toLocaleTimeString();
  el("log").textContent = `[${stamp}] ${msg}\n` + el("log").textContent;
}

function currentGame() {
  return MINI_GAMES[state.gameIdx % MINI_GAMES.length];
}

function visibleSeries() {
  const g = currentGame();
  return g.candles.slice(0, Math.min(state.visibleCandles, g.candles.length));
}

function computePlan() {
  const asset = ASSETS[el("assetSelect").value];
  const stopPreset = STOP_PRESETS[el("stopPresetSelect").value] || STOP_PRESETS.BALANCED;
  const tpPreset = TP_PRESETS[el("tpPresetSelect").value] || TP_PRESETS.STANDARD;

  const stopTicks = stopPreset.ticks;
  const tpTicks = Math.max(2, Math.round(stopTicks * tpPreset.mult));
  const riskBudget = state.balance * (state.riskPct / 100);
  const perUnitRisk = stopTicks * asset.tickValue + asset.commissionRT;
  const maxUnits = Math.max(1, Math.floor(riskBudget / perUnitRisk));
  const beTicks = Math.max(1, Math.ceil(asset.commissionRT / asset.tickValue));

  return { asset, stopPreset, tpPreset, stopTicks, tpTicks, riskBudget, perUnitRisk, maxUnits, beTicks };
}

function renderActionGuide() {
  const info = BUTTON_EXPLANATIONS[state.activeActionKey] || BUTTON_EXPLANATIONS.ENTER;
  const list = info.analogies || [];
  const safeIdx = list.length ? analogyIdx % list.length : 0;
  const active = list[safeIdx] || { label: "Ejemplo", text: "" };

  el("guideTitle").textContent = info.title;
  el("guideMarket").textContent = info.whatItDoes;
  el("analogyTag").textContent = `${active.label} (${safeIdx + 1}/${list.length || 1})`;
  el("analogyText").textContent = active.text;
  el("tensionPct").textContent = `${info.tension}%`;
  el("tensionBar").style.width = `${info.tension}%`;
  el("tensionBar").style.background = info.color;

  el("analogyList").innerHTML = list
    .map((item, idx) => `<li${idx === safeIdx ? ' style="color:#fff; font-weight:600;"' : ""}><strong>${item.label}:</strong> ${item.text}</li>`)
    .join("");
}

function setActionGuide(key) {
  state.activeActionKey = key;
  analogyIdx = 0;
  renderActionGuide();
}

function cycleAnalogy() {
  const info = BUTTON_EXPLANATIONS[state.activeActionKey] || BUTTON_EXPLANATIONS.ENTER;
  const total = (info.analogies || []).length || 1;
  analogyIdx = (analogyIdx + 1) % total;
  renderActionGuide();
}

function adjustDiscipline(delta, reason) {
  state.discipline = Math.max(0, Math.min(100, state.discipline + delta));
  const sign = delta >= 0 ? `+${delta}` : `${delta}`;
  logLine(`${reason} (${sign} disciplina -> ${state.discipline}/100)`);
}

function checkLocks() {
  const loss = Math.max(0, state.startBalance - state.balance);
  if (loss >= state.maxDailyLoss) {
    state.locked = true;
    state.lockText = `Freno activado: pérdida diaria de $${loss.toFixed(2)} llegó al tope de $${state.maxDailyLoss.toFixed(2)}.`;
  } else if (state.trades >= state.maxTrades) {
    state.locked = true;
    state.lockText = `Sesión cerrada: llegaste al límite de ${state.maxTrades} operaciones.`;
  } else if (state.discipline <= 0) {
    state.locked = true;
    state.lockText = "Bloqueo por TILT: la disciplina llegó a 0/100.";
  }
}

function startCooldown() {
  state.cooldownLeft = state.cooldownSec;
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    state.cooldownLeft = Math.max(0, state.cooldownLeft - 1);
    if (state.cooldownLeft === 0) {
      clearInterval(timer);
      timer = null;
    }
    render();
  }, 1000);
}

function goToNextGame() {
  state.position = null;
  state.quizOpen = false;
  state.quizResultText = "";
  state.gameIdx += 1;
  state.visibleCandles = 2;
  checkLocks();
  render();
}

function openQuizForCurrentGame() {
  state.position = null;
  state.quizOpen = true;
  state.quizResultText = "";
  render();
}

function answerQuiz(isCorrect) {
  const g = currentGame();
  if (isCorrect) {
    adjustDiscipline(4, `Reto acertado en ${g.badge}`);
    state.quizResultText = `✔ ${g.quiz.feedbackOk} (+4 disciplina)`;
  } else {
    adjustDiscipline(-4, `Reto fallado en ${g.badge}`);
    state.quizResultText = `✖ ${g.quiz.feedbackBad} (-4 disciplina)`;
  }
  checkLocks();
  render();
}

function onEnter() {
  setActionGuide("ENTER");
  if (state.locked || state.position || state.quizOpen) return;

  if (state.cooldownLeft > 0) {
    adjustDiscipline(-15, `Intento de entrar durante pausa (${state.cooldownLeft}s)`);
    checkLocks();
    render();
    return;
  }

  const plan = computePlan();
  const series = visibleSeries();
  const last = series[series.length - 1];
  const fomoHit = Boolean(last && last.fomo);
  const units = Math.min(plan.maxUnits, 2);

  state.trades += 1;
  state.position = {
    units,
    asset: plan.asset,
    stopTicks: plan.stopTicks,
    tpTicks: plan.tpTicks
  };

  if (fomoHit) {
    adjustDiscipline(-12, `Entraste en vela estirada (FOMO) con ${units}x ${plan.asset.symbol}`);
  } else {
    adjustDiscipline(5, `Entraste con ${units}x ${plan.asset.symbol} (${plan.stopPreset.label})`);
  }

  checkLocks();
  render();
}

function onNext() {
  setActionGuide("NEXT");
  if (state.locked || state.quizOpen) return;
  const g = currentGame();
  if (state.visibleCandles < g.candles.length) {
    state.visibleCandles += 1;
    adjustDiscipline(2, "Observaste el siguiente turno con calma");
    checkLocks();
    render();
  } else {
    openQuizForCurrentGame();
  }
}

function onBe() {
  setActionGuide("BE");
  if (state.locked || !state.position || state.quizOpen) return;
  const g = currentGame();
  const early = g.badge.includes("Minijuego 2/6") && state.visibleCandles < g.candles.length;
  if (early) {
    adjustDiscipline(-8, "Subiste a punto cero demasiado pronto en medio del retroceso");
  } else {
    adjustDiscipline(4, "Ajustaste el punto cero con criterio");
  }
  checkLocks();
  render();
}

function onMoveStop() {
  setActionGuide("MOVE_STOP");
  if (state.locked || !state.position || state.quizOpen) return;
  state.position.stopTicks += 8;
  adjustDiscipline(-18, "Alejaste el golpe en contra (+8 ticks más de riesgo)");
  checkLocks();
  render();
}

function onClose(mode) {
  setActionGuide(mode === "TP" ? "TP" : "SL");
  if (state.locked || !state.position || state.quizOpen) return;
  const pos = state.position;
  const plan = computePlan();
  const ticks = mode === "TP" ? pos.tpTicks : -pos.stopTicks;
  const gross = ticks * pos.asset.tickValue * pos.units;
  const fee = pos.asset.commissionRT * pos.units;
  const net = gross - fee;

  state.balance += net;
  state.position = null;

  logLine(`Cierre (${mode}): Bruto ${gross >= 0 ? "+" : ""}$${gross.toFixed(2)} | Comisión -$${fee.toFixed(2)} | Neto ${net >= 0 ? "+" : ""}$${net.toFixed(2)}`);

  if (mode === "SL") {
    startCooldown();
  }

  if (state.visibleCandles < currentGame().candles.length) {
    state.visibleCandles += 1;
    checkLocks();
    render();
  } else {
    checkLocks();
    if (!state.locked) {
      openQuizForCurrentGame();
    } else {
      render();
    }
  }
}

function drawChart() {
  const canvas = el("chart");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(260, Math.floor(rect.width * dpr));
  canvas.height = Math.max(155, Math.floor(rect.height * dpr));
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const candles = visibleSeries();
  const maxP = Math.max(...candles.map((c) => c.h)) + 1.5;
  const minP = Math.min(...candles.map((c) => c.l)) - 1.5;
  const toY = (p) => h - 20 - ((p - minP) / Math.max(0.5, maxP - minP)) * (h - 40);

  const step = (w - 48) / Math.max(1, candles.length);
  candles.forEach((c, idx) => {
    const x = 24 + idx * step + step * 0.22;
    const bw = Math.max(14, Math.min(36, step * 0.45));
    const cx = x + bw / 2;
    const up = c.c >= c.o;

    ctx.strokeStyle = "#98a7b9";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, toY(c.h));
    ctx.lineTo(cx, toY(c.l));
    ctx.stroke();

    const top = toY(Math.max(c.o, c.c));
    const bot = toY(Math.min(c.o, c.c));
    ctx.fillStyle = up ? "#2ea043" : "#f85149";
    ctx.fillRect(x, top, bw, Math.max(3, bot - top));

    if (c.fomo) {
      ctx.strokeStyle = "#d29922";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 3, top - 3, bw + 6, Math.max(9, bot - top + 6));
    }
  });
}

function renderGlossary() {
  el("glossaryGrid").innerHTML = GLOSSARY_TERMS.map((item) => {
    const exHtml = (item.examples || []).map((ex) => `<li>${ex}</li>`).join("");
    return `<div class="gloss-item"><strong>${item.term}</strong><div style="margin-top:0.2rem; color:#dbe5f0;">${item.plain}</div><ul class="analogy-list">${exHtml}</ul></div>`;
  }).join("");
}

function renderQuiz() {
  const g = currentGame();
  const box = el("quizBox");
  if (!state.quizOpen || state.locked) {
    box.style.display = "none";
    return;
  }
  box.style.display = "block";
  el("quizQuestion").textContent = g.quiz.question;
  el("quizFeedback").textContent = state.quizResultText;
  el("quizOptions").innerHTML = "";

  g.quiz.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "b-small b-mut";
    btn.textContent = opt.label;
    btn.onclick = () => answerQuiz(opt.correct);
    el("quizOptions").appendChild(btn);
  });

  const nextBtn = document.createElement("button");
  nextBtn.className = "b-small b-blue";
  nextBtn.textContent = "Pasar al siguiente minijuego";
  nextBtn.onclick = goToNextGame;
  el("quizOptions").appendChild(nextBtn);
}

function render() {
  const g = currentGame();
  const plan = computePlan();
  const loss = Math.max(0, state.startBalance - state.balance);

  el("gameBadge").textContent = g.badge;
  el("gamePrompt").textContent = g.prompt;
  el("gameHint").textContent = g.hint;
  el("presetPlain").textContent = `${plan.stopPreset.plain} ${plan.tpPreset.plain}`;

  el("valBalance").textContent = "$" + state.balance.toFixed(2);
  el("valDiscipline").textContent = `${state.discipline} / 100`;
  el("valTrades").textContent = `${state.trades} / ${state.maxTrades}`;
  el("valLoss").textContent = `$${loss.toFixed(2)} / $${state.maxDailyLoss.toFixed(2)}`;
  el("valPause").textContent = state.cooldownLeft > 0 ? `${state.cooldownLeft}s` : "Listo";

  const estGain = (plan.tpTicks * plan.asset.tickValue - plan.asset.commissionRT).toFixed(2);
  el("summaryBox").innerHTML =
    `Presupuesto máx. (${state.riskPct}%): <strong>$${plan.riskBudget.toFixed(2)}</strong><br>` +
    `Si salta la red (${plan.stopTicks} ticks + com.): <strong>-$${plan.perUnitRisk.toFixed(2)}</strong> / ud.<br>` +
    `Si llega a meta (${plan.tpTicks} ticks - com.): <strong>+$${estGain}</strong> / ud.<br>` +
    `Tamaño prudente máx.: <strong>${plan.maxUnits}</strong> ud. · Peaje mínimo BE: <strong>~${plan.beTicks} tick(s)</strong>`;

  const lockBanner = el("lockBanner");
  lockBanner.style.display = state.locked ? "block" : "none";
  if (state.locked) lockBanner.textContent = state.lockText;

  const posBanner = el("posBanner");
  posBanner.style.display = !state.locked && state.position ? "block" : "none";
  if (!state.locked && state.position) {
    posBanner.textContent = `Jugada abierta: ${state.position.units}x ${state.position.asset.symbol} · Red a ${state.position.stopTicks} ticks · Meta a ${state.position.tpTicks} ticks`;
  }

  const hasPos = Boolean(state.position);
  const blockedByQuiz = state.quizOpen;
  el("btnEnter").disabled = state.locked || hasPos || blockedByQuiz;
  el("btnNext").disabled = state.locked || blockedByQuiz;
  el("btnBe").disabled = state.locked || !hasPos || blockedByQuiz;
  el("btnMoveStop").disabled = state.locked || !hasPos || blockedByQuiz;
  el("btnTp").disabled = state.locked || !hasPos || blockedByQuiz;
  el("btnSl").disabled = state.locked || !hasPos || blockedByQuiz;

  renderActionGuide();
  renderQuiz();
  drawChart();
}

function bind() {
  el("assetSelect").onchange = render;
  el("stopPresetSelect").onchange = render;
  el("tpPresetSelect").onchange = render;
  el("btnCycleAnalogy").onclick = cycleAnalogy;
  el("btnEnter").onclick = onEnter;
  el("btnNext").onclick = onNext;
  el("btnBe").onclick = onBe;
  el("btnMoveStop").onclick = onMoveStop;
  el("btnTp").onclick = () => onClose("TP");
  el("btnSl").onclick = () => onClose("SL");
  el("btnReset").onclick = () => {
    if (timer) clearInterval(timer);
    timer = null;
    state = freshState();
    analogyIdx = 0;
    el("log").textContent = "";
    setActionGuide("ENTER");
    logLine("Juego reiniciado con múltiples ejemplos cotidianos por acción.");
    render();
  };
  window.onresize = drawChart;
}

renderGlossary();
bind();
setActionGuide("ENTER");
logLine("Cargados múltiples ejemplos cotidianos por acción y término del glosario.");
render();
