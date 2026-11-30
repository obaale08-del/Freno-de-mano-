const ASSETS = {
  MES: { symbol: "MES", name: "Futuro Micro S&P 500", tickValue: 1.25, commissionRT: 1.20 },
  MNQ: { symbol: "MNQ", name: "Futuro Micro Nasdaq 100", tickValue: 0.50, commissionRT: 1.20 },
  ACC: { symbol: "ACC-SIM", name: "Acción / CFD simulada", tickValue: 1.00, commissionRT: 1.00 }
};

function freshState() {
  return {
    startBalance: 10000,
    balance: 10000,
    discipline: 100,
    trades: 0,
    maxTrades: 8,
    riskPct: 1.5,
    maxDailyLoss: 450,
    cooldownSec: 8,
    cooldownLeft: 0,
    locked: false,
    lockText: "",
    gameIdx: 0,
    visibleCandles: 2,
    position: null,
    activeActionKey: "ENTER",
    quizOpen: false,
    quizResultText: ""
  };
}
