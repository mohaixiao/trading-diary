import { useState, useEffect } from 'react';
import { createTrade, TradeType } from '../utils/tradeUtils';
import ImageUpload from './ImageUpload';

function TradeForm({ trade, onSave, onCancel }) {
  const [formData, setFormData] = useState(
    trade || createTrade()
  );
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (trade) {
      setFormData(trade);
    }
  }, [trade]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTagsChange = (e) => {
    const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
    setFormData(prev => ({ ...prev, tags }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleExtracted = (extractedData, image) => {
    setFormData(prev => ({
      ...prev,
      ...extractedData
    }));
    setPreviewImage(image);
    setShowImageUpload(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 截图识别按钮 */}
      {!trade && (
        <div style={{ marginBottom: '20px' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setShowImageUpload(!showImageUpload)}
            style={{ width: '100%' }}
          >
            📷 从截图识别交易信息
          </button>
          
          {showImageUpload && (
            <div style={{ marginTop: '16px' }}>
              <ImageUpload
                onExtracted={handleExtracted}
                onClose={() => setShowImageUpload(false)}
              />
            </div>
          )}

          {previewImage && !showImageUpload && (
            <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
              <img
                src={previewImage}
                alt="截图预览"
                style={{ maxWidth: '100px', maxHeight: '60px', borderRadius: '4px', marginRight: '12px' }}
              />
              <span style={{ fontSize: '13px', color: '#64748b' }}>已从截图提取信息</span>
            </div>
          )}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">交易品种代码</label>
        <input
          type="text"
          name="symbol"
          className="form-input"
          placeholder="如: AAPL, TSLA"
          value={formData.symbol}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">交易类型</label>
          <select
            name="type"
            className="form-select"
            value={formData.type}
            onChange={handleChange}
          >
            <option value={TradeType.STOCK}>股票 (Stock)</option>
            <option value={TradeType.OPTIONS}>期权 (Options)</option>
            <option value={TradeType.FUTURES}>期货 (Futures)</option>
            <option value={TradeType.FOREX}>外汇 (Forex)</option>
            <option value={TradeType.CRYPTO}>加密货币 (Crypto)</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">交易策略</label>
          <input
            type="text"
            name="strategy"
            className="form-input"
            placeholder="如: 突破买入, 均线回调"
            value={formData.strategy}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">入场价格</label>
          <input
            type="number"
            name="entryPrice"
            className="form-input"
            step="0.01"
            value={formData.entryPrice}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">出场价格</label>
          <input
            type="number"
            name="exitPrice"
            className="form-input"
            step="0.01"
            value={formData.exitPrice}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">入场日期</label>
          <input
            type="date"
            name="entryDate"
            className="form-input"
            value={formData.entryDate}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">出场日期</label>
          <input
            type="date"
            name="exitDate"
            className="form-input"
            value={formData.exitDate}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">数量</label>
        <input
          type="number"
          name="quantity"
          className="form-input"
          value={formData.quantity}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">标签 (用逗号分隔)</label>
        <input
          type="text"
          className="form-input"
          placeholder="如: 新手, 突破, 亏损"
          value={formData.tags.join(', ')}
          onChange={handleTagsChange}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          取消
        </button>
        <button type="submit" className="btn btn-primary">
          保存交易
        </button>
      </div>
    </form>
  );
}

export default TradeForm;
