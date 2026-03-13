import { calculatePnL, getTradeStatus, TradeStatus, formatCurrency } from '../utils/tradeUtils';

function Dashboard({ trades }) {
  // 计算统计数据
  const stats = trades.reduce((acc, trade) => {
    const pnl = calculatePnL(trade);
    const status = getTradeStatus(trade);
    
    acc.totalTrades += 1;
    acc.totalPnL += pnl;
    
    if (status === TradeStatus.WIN) acc.wins += 1;
    if (status === TradeStatus.LOSS) acc.losses += 1;
    if (status === TradeStatus.BREAKEVEN) acc.breakeven += 1;
    
    return acc;
  }, { totalTrades: 0, totalPnL: 0, wins: 0, losses: 0, breakeven: 0 });

  const winRate = stats.totalTrades > 0 
    ? ((stats.wins / stats.totalTrades) * 100).toFixed(1) 
    : 0;

  const avgWin = stats.wins > 0 
    ? trades.filter(t => getTradeStatus(t) === TradeStatus.WIN)
      .reduce((sum, t) => sum + calculatePnL(t), 0) / stats.wins 
    : 0;

  const avgLoss = stats.losses > 0 
    ? trades.filter(t => getTradeStatus(t) === TradeStatus.LOSS)
      .reduce((sum, t) => sum + calculatePnL(t), 0) / stats.losses 
    : 0;

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">总盈亏</div>
          <div className={`stat-card-value ${stats.totalPnL >= 0 ? 'positive' : 'negative'}`}>
            {stats.totalPnL >= 0 ? '+' : ''}{formatCurrency(stats.totalPnL)}
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">交易次数</div>
          <div className="stat-card-value">{stats.totalTrades}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">胜率</div>
          <div className="stat-card-value">{winRate}%</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">盈利/亏损比</div>
          <div className="stat-card-value">
            {avgLoss !== 0 ? Math.abs(avgWin / avgLoss).toFixed(2) : '-'}
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">盈利交易</div>
          <div className="stat-card-value positive">{stats.wins}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">亏损交易</div>
          <div className="stat-card-value negative">{stats.losses}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">平均盈利</div>
          <div className="stat-card-value positive">{formatCurrency(avgWin)}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-label">平均亏损</div>
          <div className="stat-card-value negative">{formatCurrency(avgLoss)}</div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
