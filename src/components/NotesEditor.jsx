import { useState } from 'react';
import { createNote, formatDate } from '../utils/tradeUtils';

function NotesEditor({ trade, onSaveNotes, onClose }) {
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState('general');
  const [notes, setNotes] = useState(trade?.notes || []);

  const handleAddNote = () => {
    if (!newNote.trim()) return;

    const note = createNote({
      content: newNote,
      type: noteType
    });

    const updatedNotes = [...notes, note];
    setNotes(updatedNotes);
    onSaveNotes(updatedNotes);
    setNewNote('');
  };

  const handleDeleteNote = (noteId) => {
    const updatedNotes = notes.filter(n => n.id !== noteId);
    setNotes(updatedNotes);
    onSaveNotes(updatedNotes);
  };

  const getNoteTypeLabel = (type) => {
    const labels = {
      general: '普通',
      reflection: '反思',
      mistake: '错误',
      setup: '交易设置'
    };
    return labels[type] || '普通';
  };

  const getNoteTypeColor = (type) => {
    const colors = {
      general: '#e0e7ff',
      reflection: '#dcfce7',
      mistake: '#fee2e2',
      setup: '#fef3c7'
    };
    return colors[type] || '#e0e7ff';
  };

  return (
    <div className="notes-editor">
      <div className="note-input-section">
        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <textarea
              className="form-textarea"
              placeholder="记录你的交易笔记、反思、观察..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={3}
            />
          </div>
          <div className="form-group" style={{ width: '140px' }}>
            <select
              className="form-select"
              value={noteType}
              onChange={(e) => setNoteType(e.target.value)}
            >
              <option value="general">普通笔记</option>
              <option value="reflection">交易反思</option>
              <option value="mistake">错误总结</option>
              <option value="setup">交易设置</option>
            </select>
          </div>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleAddNote}
          disabled={!newNote.trim()}
        >
          添加笔记
        </button>
      </div>

      <div className="notes-list">
        {notes.length === 0 ? (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
            暂无笔记，点击上方添加你的第一笔笔记
          </p>
        ) : (
          notes.slice().reverse().map(note => (
            <div key={note.id} className="note-card">
              <div className="note-header">
                <span 
                  className="note-type"
                  style={{ background: getNoteTypeColor(note.type) }}
                >
                  {getNoteTypeLabel(note.type)}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="note-date">{formatDate(note.createdAt)}</span>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    删除
                  </button>
                </div>
              </div>
              <div className="note-content">
                {note.content}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="form-actions" style={{ marginTop: '20px' }}>
        <button className="btn btn-outline" onClick={onClose}>
          关闭
        </button>
      </div>
    </div>
  );
}

export default NotesEditor;
