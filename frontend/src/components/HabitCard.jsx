import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const BADGE_CLASS = {
    Health: 'badge-health', Fitness: 'badge-fitness', Productivity: 'badge-productivity',
    Learning: 'badge-learning', Mindfulness: 'badge-mindfulness', Finance: 'badge-finance',
    Social: 'badge-social', Other: 'badge-other',
};

const CAT_EMOJI = {
    Health:'🏥', Fitness:'💪', Productivity:'⚡', Learning:'📚',
    Mindfulness:'🧘', Finance:'💰', Social:'🤝', Other:'✨',
};

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
    </svg>
);

const XIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
);

const TrashIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
    </svg>
);

const HabitCard = ({ habit, onDelete }) => {
    const [streak,      setStreak]      = useState(habit.streak ?? 0);
    const [todayStatus, setTodayStatus] = useState(null);
    const [logging,     setLogging]     = useState(false);

    const today = new Date().toISOString().split('T')[0];

    const fetchTodayLog = useCallback(async () => {
        try {
            const { data } = await api.get(`/habits/${habit._id}/log`);
            const log = data.find(l => l.date === today);
            if (log) setTodayStatus(log.status);
        } catch (err) { console.error(err.message); }
    }, [habit._id, today]);

    useEffect(() => { fetchTodayLog(); }, [fetchTodayLog]);

    const handleLog = async (status) => {
        if (logging) return;
        setLogging(true);
        try {
            const { data } = await api.post(`/habits/${habit._id}/log`, { date: today, status });
            setStreak(data.streak);
            setTodayStatus(status);
        } catch (err) { console.error(err.message); }
        finally { setLogging(false); }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${habit.title}"?`)) return;
        try {
            await api.delete(`/habits/${habit._id}`);
            onDelete(habit._id);
        } catch (err) { console.error(err.message); }
    };

    const badgeClass = BADGE_CLASS[habit.category] || 'badge-other';
    const catEmoji   = CAT_EMOJI[habit.category]   || '✨';

    const createdDate = new Date(habit.createdAt).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric'
    });

    return (
        <div className="habit-card anim-fade-in-up">
            {/* Header */}
            <div className="habit-card-header">
                <div style={{ flex:1, minWidth:0 }}>
                    <p className="habit-title">{habit.title}</p>
                    <span className={`badge ${badgeClass}`}>{catEmoji} {habit.category}</span>
                </div>
                <button className="habit-delete-btn" onClick={handleDelete} title="Delete habit">
                    <TrashIcon />
                </button>
            </div>

            {/* Streak + date */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div className={`streak-chip ${streak > 0 ? 'streak-chip-active' : 'streak-chip-zero'}`}>
                    <span>{streak > 0 ? '🔥' : '💤'}</span>
                    <span style={{ fontVariantNumeric:'tabular-nums' }}>{streak}</span>
                    <span style={{ fontSize:11, opacity:0.7 }}>{streak === 1 ? 'day' : 'days'}</span>
                </div>
                <span style={{ fontSize:11, color:'var(--text-3)' }}>Since {createdDate}</span>
            </div>

            {/* Today indicator */}
            {todayStatus && (
                <div className="today-indicator">
                    <div className="today-dot" style={{ background: todayStatus === 'done' ? 'var(--green)' : 'var(--red)' }} />
                    <span style={{ color: todayStatus === 'done' ? 'var(--green)' : 'var(--red)' }}>
                        Today: {todayStatus === 'done' ? 'Completed ✓' : 'Missed ✗'}
                    </span>
                </div>
            )}

            {/* Action buttons */}
            <div className="habit-actions">
                <button
                    className={`action-btn${todayStatus === 'done' ? ' action-btn-done' : ''}`}
                    onClick={() => handleLog('done')}
                    disabled={logging}
                >
                    {logging ? <div className="spinner" style={{width:14,height:14,borderWidth:2}} /> : <CheckIcon />}
                    Done
                </button>
                <button
                    className={`action-btn${todayStatus === 'missed' ? ' action-btn-missed' : ''}`}
                    onClick={() => handleLog('missed')}
                    disabled={logging}
                >
                    {logging ? <div className="spinner" style={{width:14,height:14,borderWidth:2}} /> : <XIcon />}
                    Missed
                </button>
            </div>
        </div>
    );
};

export default HabitCard;
