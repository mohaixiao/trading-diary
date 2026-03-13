import { formatCurrency, formatDate, calculatePnL, getTradeStatus, TradeStatus } from '../utils/tradeUtils';

function TradeList({ trades, onTradeClick, onEditTrade, onDeleteTrade }) {
  if (!trades || trades.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <h3>暂无交易记录</h3>
        <p>点击上方"添加交易"按钮来记录你的第一笔交易</p>
      </div>
    );
  }

  const getStatusClass = (status) => {
    if (status === TradeStatus.WIN) return 'positive';
    if (status === TradeStatus.LOSS) return 'negative';
    return '';
  };

  return (
    <div className="trade-list">
      {trades.map(trade => {
        const pnl = calculatePnL(trade);
        const status = getTradeStatus(trade);
        
        return (
          <div
            key={trade.id}
            className="trade-card"
          >
            <div className="trade-info" onClick={() => onTradeClick(trade)} style={{ cursor: 'pointer' }}>
              <h3>{trade.symbol}</h3>
              <p>{formatDate(trade.entryDate)} → {formatDate(trade.exitDate)}</p>
            </div>

            <div className="trade-info" onClick={() => onTradeClick(trade)} style={{ cursor: 'pointer' }}>
              <p>入场: {formatCurrency(trade.entryPrice)}</p>
              <p>出场: {formatCurrency(trade.exitPrice)}</p>
            </div>

            <div className="trade-pnl" onClick={() => onTradeClick(trade)} style={{ cursor: 'pointer' }}>
              <span className={getStatusClass(status)}>
                {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
              </span>
            </div>

            <div className="trade-tags" onClick={() => onTradeClick(trade)} style={{ cursor: 'pointer' }}>
              {trade.strategy && (
                <span className="tag strategy">{trade.strategy}</span>
              )}
              {trade.tags.slice(0, 2).map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>

            <div className="trade-actions" style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-outline"
                onClick={(e) => { e.stopPropagation(); onEditTrade(trade); }}
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                编辑
              </button>
              <button
                className="btn btn-outline"
                onClick={(e) => { e.stopPropagation(); onDeleteTrade(trade.id); }}
                style={{ padding: '6px 12px', fontSize: '12px', color: '#ef4444', borderColor: '#ef4444' }}
              >
                删除
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TradeList;
