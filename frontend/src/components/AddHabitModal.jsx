import { useState } from 'react';
import api from '../api/axios';

const CATEGORIES = [
    { name: 'Health',       emoji: '🏥' },
    { name: 'Fitness',      emoji: '💪' },
    { name: 'Productivity', emoji: '⚡' },
    { name: 'Learning',     emoji: '📚' },
    { name: 'Mindfulness',  emoji: '🧘' },
    { name: 'Finance',      emoji: '💰' },
    { name: 'Social',       emoji: '🤝' },
    { name: 'Other',        emoji: '✨' },
];

const AddHabitModal = ({ isOpen, onClose, onAdd }) => {
    const [title, setTitle]       = useState('');
    const [category, setCategory] = useState('Health');
    const [loading, setLoading]   = useState(false);
    const [error, setError]       = useState('');

    if (!isOpen) return null;

    const handleBackdrop = (e) => { if (e.target === e.currentTarget) onClose(); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) { setError('Please enter a habit title.'); return; }
        setError('');
        setLoading(true);
        try {
            const { data } = await api.post('/habits', { title: title.trim(), category });
            onAdd(data);
            setTitle('');
            setCategory('Health');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create habit.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay anim-fade-in" onClick={handleBackdrop}>
            <div className="modal-box anim-scale-in">
                {/* Header */}
                <div className="modal-header">
                    <div>
                        <p className="modal-title">Add New Habit</p>
                        <p className="modal-subtitle">Small steps build big results</p>
                    </div>
                    <button className="modal-close" onClick={onClose}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                </div>

                {error && <div className="alert alert-error" style={{ marginBottom: 18 }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
                    {/* Title */}
                    <div className="form-group">
                        <label className="label">Habit Title</label>
                        <input
                            id="habit-title"
                            type="text"
                            className="input"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Morning jog, Read 20 pages…"
                            autoFocus
                            maxLength={60}
                            required
                        />
                        <span className="char-count">{title.length}/60</span>
                    </div>

                    {/* Category */}
                    <div className="form-group">
                        <label className="label">Category</label>
                        <div className="category-grid">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat.name}
                                    type="button"
                                    className={`cat-btn${category === cat.name ? ' selected' : ''}`}
                                    onClick={() => setCategory(cat.name)}
                                >
                                    <span className="cat-btn-emoji">{cat.emoji}</span>
                                    <span>{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" style={{ flex:1 }} onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={loading}>
                            {loading ? <><div className="spinner" />Adding…</> : <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                                Add Habit
                            </>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddHabitModal;
