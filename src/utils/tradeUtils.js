// 交易记录类型定义
export const TradeStatus = {
  WIN: 'win',
  LOSS: 'loss',
  BREAKEVEN: 'breakeven'
};

export const TradeType = {
  STOCK: 'stock',
  OPTIONS: 'options',
  FUTURES: 'futures',
  FOREX: 'forex',
  CRYPTO: 'crypto'
};

// 创建新交易
export function createTrade(data = {}) {
  return {
    id: Date.now().toString(),
    symbol: data.symbol || '',
    type: data.type || TradeType.STOCK,
    entryPrice: data.entryPrice || 0,
    exitPrice: data.exitPrice || 0,
    quantity: data.quantity || 0,
    entryDate: data.entryDate || new Date().toISOString().split('T')[0],
    exitDate: data.exitDate || '',
    strategy: data.strategy || '',
    tags: data.tags || [],
    notes: data.notes || [],
    status: data.status || '',
    createdAt: data.createdAt || new Date().toISOString()
  };
}

// 创建笔记
export function createNote(data = {}) {
  return {
    id: Date.now().toString(),
    content: data.content || '',
    type: data.type || 'general', // general, reflection, mistake, setup
    createdAt: data.createdAt || new Date().toISOString()
  };
}

// 计算交易盈亏
export function calculatePnL(trade) {
  const { entryPrice, exitPrice, quantity, type } = trade;
  if (!entryPrice || !exitPrice || !quantity) return 0;

  let pnl = 0;
  if (type === TradeType.OPTIONS) {
    // 期权合约乘数为100
    pnl = (exitPrice - entryPrice) * quantity * 100;
  } else {
    pnl = (exitPrice - entryPrice) * quantity;
  }
  return pnl;
}

// 确定交易状态
export function getTradeStatus(trade) {
  const pnl = calculatePnL(trade);
  if (pnl > 0) return TradeStatus.WIN;
  if (pnl < 0) return TradeStatus.LOSS;
  return TradeStatus.BREAKEVEN;
}

// 格式化货币
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// 格式化日期
export function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
