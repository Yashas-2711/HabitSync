import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import HabitCard from '../components/HabitCard';
import AddHabitModal from '../components/AddHabitModal';

const PlusIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
);

const Dashboard = () => {
    const [habits,       setHabits]       = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [isModalOpen,  setIsModalOpen]  = useState(false);
    const [activeFilter, setActiveFilter] = useState('All');

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric',
    });

    const fetchHabits = useCallback(async () => {
        try {
            const { data } = await api.get('/habits');
            setHabits(data);
        } catch (err) { console.error(err.message); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchHabits(); }, [fetchHabits]);

    const handleAdd    = (h)  => setHabits(prev => [h, ...prev]);
    const handleDelete = (id) => setHabits(prev => prev.filter(h => h._id !== id));

    // Category filter
    const cats     = ['All', ...new Set(habits.map(h => h.category))];
    const filtered = activeFilter === 'All' ? habits : habits.filter(h => h.category === activeFilter);

    // Stats
    const totalStreak = habits.reduce((s, h) => s + (h.streak || 0), 0);
    const bestStreak  = habits.length ? Math.max(...habits.map(h => h.streak || 0)) : 0;

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner spinner-primary spinner-lg" />
                <p style={{ color:'var(--text-2)', fontSize:14 }}>Loading your habits…</p>
            </div>
        );
    }

    return (
        <div className="anim-fade-in">
            {/* Page header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">{today}</p>
                </div>
                <button
                    id="open-add-habit"
                    className="btn btn-primary"
                    onClick={() => setIsModalOpen(true)}
                >
                    <PlusIcon /> New Habit
                </button>
            </div>

            {/* Stats row */}
            {habits.length > 0 && (
                <div className="stats-row">
                    <div className="stat-card anim-fade-in-up stagger-1">
                        <div className="stat-icon stat-icon-purple">📋</div>
                        <div>
                            <p className="stat-value">{habits.length}</p>
                            <p className="stat-label">Total Habits</p>
                        </div>
                    </div>
                    <div className="stat-card anim-fade-in-up stagger-2">
                        <div className="stat-icon stat-icon-orange">🔥</div>
                        <div>
                            <p className="stat-value">{totalStreak}</p>
                            <p className="stat-label">Combined Streak</p>
                        </div>
                    </div>
                    <div className="stat-card anim-fade-in-up stagger-3">
                        <div className="stat-icon stat-icon-yellow">🏆</div>
                        <div>
                            <p className="stat-value">{bestStreak}d</p>
                            <p className="stat-label">Best Streak</p>
                        </div>
                    </div>
                    <div className="stat-card anim-fade-in-up stagger-4">
                        <div className="stat-icon stat-icon-blue">🗂️</div>
                        <div>
                            <p className="stat-value">{cats.length - 1}</p>
                            <p className="stat-label">Categories</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Filter tabs */}
            {habits.length > 0 && (
                <div className="filter-row">
                    {cats.map(cat => (
                        <button
                            key={cat}
                            className={`filter-tab${activeFilter === cat ? ' active' : ''}`}
                            onClick={() => setActiveFilter(cat)}
                        >
                            {cat} ({cat === 'All' ? habits.length : habits.filter(h => h.category === cat).length})
                        </button>
                    ))}
                </div>
            )}

            {/* Habits grid */}
            {habits.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🌱</div>
                    <p className="empty-title">No habits yet</p>
                    <p className="empty-desc">
                        Start building your routine by adding your first habit to track daily.
                    </p>
                    <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                        <PlusIcon /> Create Your First Habit
                    </button>
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <p style={{ color:'var(--text-2)', fontSize:14 }}>
                        No habits in <strong style={{color:'var(--text)'}}>{activeFilter}</strong>.
                    </p>
                    <button className="btn btn-ghost btn-sm" style={{marginTop:12}} onClick={() => setActiveFilter('All')}>
                        Show all
                    </button>
                </div>
            ) : (
                <div className="grid-auto">
                    {filtered.map(habit => (
                        <HabitCard key={habit._id} habit={habit} onDelete={handleDelete} />
                    ))}
                </div>
            )}

            <AddHabitModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAdd}
            />
        </div>
    );
};

export default Dashboard;
