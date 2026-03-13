import { useState } from 'react';
import Dashboard from './components/Dashboard';
import TradeList from './components/TradeList';
import TradeForm from './components/TradeForm';
import NotesEditor from './components/NotesEditor';
import { createTrade, formatDate } from './utils/tradeUtils';
import './index.css';

// 模拟初始数据
const initialTrades = [
  {
    id: '1',
    symbol: 'AAPL',
    type: 'stock',
    entryPrice: 175.50,
    exitPrice: 180.25,
    quantity: 100,
    entryDate: '2024-01-15',
    exitDate: '2024-01-18',
    strategy: '突破买入',
    tags: ['科技股', '日内交易'],
    notes: [
      { id: '1', content: '很好的突破交易，入场时机准确', type: 'reflection', createdAt: '2024-01-18' }
    ]
  },
  {
    id: '2',
    symbol: 'TSLA',
    type: 'stock',
    entryPrice: 245.00,
    exitPrice: 238.50,
    quantity: 50,
    entryDate: '2024-01-20',
    exitDate: '2024-01-22',
    strategy: '回调买入',
    tags: ['新能源汽车', '趋势交易'],
    notes: [
      { id: '1', content: '入场过早，没有等待更好的位置', type: 'mistake', createdAt: '2024-01-22' }
    ]
  },
  {
    id: '3',
    symbol: 'NVDA',
    type: 'stock',
    entryPrice: 520.00,
    exitPrice: 575.00,
    quantity: 30,
    entryDate: '2024-02-01',
    exitDate: '2024-02-05',
    strategy: '趋势跟随',
    tags: ['AI概念', '长线'],
    notes: []
  }
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [trades, setTrades] = useState(initialTrades);
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState(null);

  const handleAddTrade = () => {
    setSelectedTrade(null);
    setShowTradeModal(true);
  };

  const handleEditTrade = (trade) => {
    setSelectedTrade(trade);
    setShowTradeModal(true);
  };

  const handleSaveTrade = (tradeData) => {
    if (selectedTrade) {
      // 编辑现有交易
      setTrades(prev => prev.map(t => 
        t.id === selectedTrade.id ? { ...t, ...tradeData } : t
      ));
    } else {
      // 添加新交易
      const newTrade = createTrade(tradeData);
      setTrades(prev => [newTrade, ...prev]);
    }
    setShowTradeModal(false);
    setSelectedTrade(null);
  };

  const handleTradeClick = (trade) => {
    setSelectedTrade(trade);
    setShowNotesModal(true);
  };

  const handleDeleteTrade = (tradeId) => {
    if (confirm('确定要删除这条交易记录吗？')) {
      setTrades(prev => prev.filter(t => t.id !== tradeId));
    }
  };

  const handleSaveNotes = (notes) => {
    setTrades(prev => prev.map(t => 
      t.id === selectedTrade.id ? { ...t, notes } : t
    ));
    setShowNotesModal(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard trades={trades} />;
      case 'trades':
        return (
          <>
            <div className="page-header">
              <h2 className="page-title">交易记录</h2>
              <button className="btn btn-primary" onClick={handleAddTrade}>
                + 添加交易
              </button>
            </div>
            <TradeList trades={trades} onTradeClick={handleTradeClick} onEditTrade={handleEditTrade} onDeleteTrade={handleDeleteTrade} />
          </>
        );
      case 'notes':
        return (
          <>
            <div className="page-header">
              <h2 className="page-title">所有笔记</h2>
            </div>
            {trades.filter(t => t.notes.length > 0).length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3>暂无笔记</h3>
                <p>点击交易记录添加笔记</p>
              </div>
            ) : (
              <div className="notes-list">
                {trades
                  .filter(t => t.notes.length > 0)
                  .map(trade => (
                    <div key={trade.id} style={{ marginBottom: '24px' }}>
                      <h3 style={{ marginBottom: '12px' }}>{trade.symbol} - {trade.strategy} <span style={{ color: '#64748b', fontWeight: 400, fontSize: '14px' }}>({formatDate(trade.entryDate)} ~ {formatDate(trade.exitDate)})</span></h3>
                      {trade.notes.map(note => (
                        <div key={note.id} className="note-card">
                          <div className="note-content">{note.content}</div>
                        </div>
                      ))}
                    </div>
                  ))}
              </div>
            )}
          </>
        );
      default:
        return <Dashboard trades={trades} />;
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <span>📈</span> Trading Diary
        </div>
        
        <div 
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <span>📊</span> 仪表盘
        </div>
        
        <div 
          className={`nav-item ${activeTab === 'trades' ? 'active' : ''}`}
          onClick={() => setActiveTab('trades')}
        >
          <span>📋</span> 交易记录
        </div>
        
        <div 
          className={`nav-item ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <span>📝</span> 笔记
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {renderContent()}
      </div>

      {/* Trade Modal */}
      {showTradeModal && (
        <div className="modal-overlay" onClick={() => setShowTradeModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {selectedTrade ? '编辑交易' : '添加交易'}
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowTradeModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <TradeForm 
                trade={selectedTrade}
                onSave={handleSaveTrade}
                onCancel={() => setShowTradeModal(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {showNotesModal && selectedTrade && (
        <div className="modal-overlay" onClick={() => setShowNotesModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3 className="modal-title">
                {selectedTrade.symbol} - 交易笔记
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowNotesModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <NotesEditor 
                trade={selectedTrade}
                onSaveNotes={handleSaveNotes}
                onClose={() => setShowNotesModal(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
