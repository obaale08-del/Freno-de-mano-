const ASSETS = {
  NES: {
    symbol: "NES",
    name: "E-nano S&P 500 (1/100 Mini)",
    tickSize: 0.50,
    tickValue: 0.25,
    commissionRT: 0.60
  },
  NNQ: {
    symbol: "NNQ",
    name: "E-nano Nasdaq 100 (1/100 Mini)",
    tickSize: 0.50,
    tickValue: 0.10,
    commissionRT: 0.60
  },
  MES: {
    symbol: "MES",
    name: "Micro S&P 500 (1/10 Mini)",
    tickSize: 0.25,
    tickValue: 1.25,
    commissionRT: 1.20
  },
  MNQ: {
    symbol: "MNQ",
    name: "Micro Nasdaq 100 (1/10 Mini)",
    tickSize: 0.25,
    tickValue: 0.50,
    commissionRT: 1.20
  },
  ES: {
    symbol: "ES",
    name: "E-mini S&P 500 (Tamaño base)",
    tickSize: 0.25,
    tickValue: 12.50,
    commissionRT: 4.50
  },
  NQ: {
    symbol: "NQ",
    name: "E-mini Nasdaq 100 (Tamaño base)",
    tickSize: 0.25,
    tickValue: 5.00,
    commissionRT: 4.50
  }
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
