import { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';

function ImageUpload({ onExtracted, onClose }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processImage(file);
    }
  };

  const handlePaste = async (e) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          processImage(file);
          break;
        }
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    }
  };

  const processImage = (file) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target.result;
      setImage(imageData);
      setLoading(true);
      setProgress(0);

      try {
        const result = await Tesseract.recognize(imageData, 'eng', {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
            }
          }
        });

        setExtractedText(result.data.text);
        const extractedData = parseTradingInfo(result.data.text);
        onExtracted(extractedData, imageData);
      } catch (error) {
        console.error('OCR Error:', error);
        alert('图片识别失败，请重试');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const parseTradingInfo = (text) => {
    const info = {
      symbol: '',
      entryPrice: '',
      exitPrice: '',
      quantity: '',
      type: 'stock',
      strategy: ''
    };

    // 提取股票代码 (1-5个大写字母)
    const symbolMatch = text.match(/\b([A-Z]{1,5})\b/);
    if (symbolMatch) {
      info.symbol = symbolMatch[1];
    }

    // 提取价格 (支持多种格式)
    const pricePatterns = [
      /(?:entry|买入|开仓|in|buy|long)[:\s]*\$?([\d,]+\.?\d*)/i,
      /(?:exit|卖出|平仓|out|sell)[:\s]*\$?([\d,]+\.?\d*)/i,
      /(?:price|价格)[:\s]*\$?([\d,]+\.?\d*)/i,
    ];

    const prices = text.matchAll(/\$?([\d,]+\.?\d{2})/g);
    const priceList = [...prices].map(m => m[1].replace(',', ''));

    // 尝试匹配入场价和出场价
    const entryMatch = text.match(/(?:entry|买入|开仓|in|buy|long)[:\s]*\$?([\d,]+\.?\d*)/i);
    const exitMatch = text.match(/(?:exit|卖出|平仓|out|sell)[:\s]*\$?([\d,]+\.?\d*)/i);

    if (entryMatch) info.entryPrice = entryMatch[1].replace(',', '');
    if (exitMatch) info.exitPrice = exitMatch[1].replace(',', '');

    // 如果没有明确标记，使用找到的前两个价格
    if (!info.entryPrice && priceList.length >= 1) {
      info.entryPrice = priceList[0];
    }
    if (!info.exitPrice && priceList.length >= 2) {
      info.exitPrice = priceList[1];
    }

    // 提取数量
    const quantityPatterns = [
      /(?:qty|quantity|shares|股数|数量)[:\s]*([\d,]+)/i,
      /(?:size|仓位)[:\s]*([\d,]+)/i,
      /×\s*([\d,]+)/,
    ];

    for (const pattern of quantityPatterns) {
      const match = text.match(pattern);
      if (match) {
        info.quantity = match[1].replace(',', '');
        break;
      }
    }

    // 提取交易类型
    if (/option|期权/i.test(text)) info.type = 'options';
    else if (/future|期货/i.test(text)) info.type = 'futures';
    else if (/forex|外汇/i.test(text)) info.type = 'forex';
    else if (/crypto|加密|btc|eth/i.test(text)) info.type = 'crypto';

    // 提取策略
    const strategyMatch = text.match(/(?:strategy|策略|setup)[:\s]*([^\n]+)/i);
    if (strategyMatch) {
      info.strategy = strategyMatch[1].trim().substring(0, 30);
    }

    return info;
  };

  return (
    <div className="image-upload-container">
      <div
        className="drop-zone"
        onPaste={handlePaste}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        tabIndex={0}
        style={{
          border: '2px dashed #e2e8f0',
          borderRadius: '12px',
          padding: '40px',
          textAlign: 'center',
          cursor: 'pointer',
          marginBottom: '20px',
          backgroundColor: image ? '#f8fafc' : 'transparent'
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        {image ? (
          <div>
            <img
              src={image}
              alt="上传的截图"
              style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }}
            />
            {loading && (
              <div style={{ marginTop: '12px' }}>
                <div style={{ 
                  width: '100%', 
                  height: '8px', 
                  backgroundColor: '#e2e8f0',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${progress}%`,
                    height: '100%',
                    backgroundColor: '#3b82f6',
                    transition: 'width 0.3s'
                  }} />
                </div>
                <p style={{ marginTop: '8px', color: '#64748b', fontSize: '14px' }}>
                  正在识别... {progress}%
                </p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📷</div>
            <p style={{ color: '#64748b', marginBottom: '8px' }}>
              点击上传截图，或直接粘贴 (Ctrl+V / Cmd+V)
            </p>
            <p style={{ color: '#94a3b8', fontSize: '13px' }}>
              支持 PNG, JPG, WEBP 格式
            </p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {extractedText && (
        <div style={{ 
          backgroundColor: '#f8fafc', 
          padding: '12px', 
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          <h4 style={{ marginBottom: '8px', fontSize: '14px' }}>识别结果:</h4>
          <pre style={{ 
            fontSize: '12px', 
            whiteSpace: 'pre-wrap',
            color: '#64748b',
            maxHeight: '100px',
            overflow: 'auto'
          }}>
            {extractedText}
          </pre>
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-outline" onClick={onClose}>
          取消
        </button>
        {image && !loading && (
          <button className="btn btn-primary" onClick={onClose}>
            使用识别结果
          </button>
        )}
      </div>
    </div>
  );
}

export default ImageUpload;
