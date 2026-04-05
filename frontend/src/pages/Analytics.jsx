import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend, AreaChart, Area,
} from 'recharts';

/* ── Custom recharts Tooltip ──────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background:'var(--bg-2)', border:'1px solid var(--border-2)', borderRadius:10, padding:'10px 14px', fontSize:13, boxShadow:'var(--shadow-lg)' }}>
            <p style={{ color:'var(--text-2)', marginBottom:6, fontWeight:600 }}>{label}</p>
            {payload.map(p => (
                <div key={p.dataKey} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:2 }}>
                    <div style={{ width:8, height:8, borderRadius:2, background:p.color, flexShrink:0 }} />
                    <span style={{ color:'var(--text-2)' }}>{p.name}:</span>
                    <strong style={{ color:'#fff' }}>{p.value}</strong>
                </div>
            ))}
        </div>
    );
};

/* ── Overview Card ────────────────────────────── */
const OverviewCard = ({ label, value, sub, gradientFrom, icon, delay }) => (
    <div className={`overview-card anim-fade-in-up ${delay}`}>
        <div className="overview-card-glow"
            style={{ background: `radial-gradient(circle at 0% 0%, ${gradientFrom}, transparent)` }} />
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', position:'relative', zIndex:1 }}>
            <p className="overview-meta">{label}</p>
            <span style={{ fontSize:22 }}>{icon}</span>
        </div>
        <p className="overview-value" style={{ position:'relative', zIndex:1 }}>{value}</p>
        {sub && <p className="overview-sub" style={{ position:'relative', zIndex:1 }}>{sub}</p>}
    </div>
);

/* ── Analytics Page ───────────────────────────── */
const Analytics = () => {
    const [data,    setData]    = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState('');

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            const { data: res } = await api.get('/analytics');
            setData(res);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load analytics.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner spinner-primary spinner-lg" />
                <p style={{ color:'var(--text-2)', fontSize:14 }}>Crunching your data…</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="loading-screen" style={{ gap:16 }}>
                <span style={{ fontSize:40 }}>⚠️</span>
                <p style={{ color:'var(--red)', fontSize:15, fontWeight:600 }}>{error}</p>
                <button className="btn btn-secondary btn-sm" onClick={fetchAnalytics}>Retry</button>
            </div>
        );
    }

    const { overview, habitStats, weeklyActivity } = data;
    const hasActivity = weeklyActivity?.length > 0;
    const hasStats    = habitStats?.length > 0;

    // Format date labels
    const chartData = (weeklyActivity || []).map(d => ({
        ...d,
        label: new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

    const axisProps = {
        tick: { fill: '#475569', fontSize: 11, fontFamily: 'Inter, sans-serif' },
        axisLine: false, tickLine: false,
    };

    const gridProps = {
        strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.05)', vertical: false,
    };

    return (
        <div className="anim-fade-in">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">Analytics</h1>
                    <p className="page-subtitle">Your habit performance at a glance</p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={fetchAnalytics}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
                    </svg>
                    Refresh
                </button>
            </div>

            {/* Overview stats */}
            <div className="analytics-overview">
                <OverviewCard label="Total Completed"  value={overview?.totalCompleted ?? 0}       sub='logged as "done"'     gradientFrom="rgba(124,58,237,0.5)"  icon="✅" delay="stagger-1" />
                <OverviewCard label="Completion Rate"  value={`${overview?.completionPercentage ?? 0}%`} sub="of all tracked days" gradientFrom="rgba(236,72,153,0.5)"  icon="📈" delay="stagger-2" />
                <OverviewCard label="Habits Tracked"   value={habitStats?.length ?? 0}             sub="unique habits"         gradientFrom="rgba(59,130,246,0.5)"  icon="🗂️" delay="stagger-3" />
                <OverviewCard label="Days with Data"   value={weeklyActivity?.length ?? 0}         sub="days in history"       gradientFrom="rgba(16,185,129,0.5)"  icon="📅" delay="stagger-4" />
            </div>

            {/* Charts */}
            <div className="charts-row">
                {/* Bar chart */}
                <div className="chart-card">
                    <p className="chart-title">Daily Activity</p>
                    <p className="chart-sub">Done vs. Missed per day</p>
                    {hasActivity ? (
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top:4, right:8, left:-20, bottom:0 }} barGap={4}>
                                    <CartesianGrid {...gridProps} />
                                    <XAxis dataKey="label" {...axisProps} />
                                    <YAxis {...axisProps} allowDecimals={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Legend wrapperStyle={{ fontSize:12, color:'var(--text-3)', paddingTop:12 }} />
                                    <Bar dataKey="completed" name="Done"   fill="#10b981" radius={[5,5,0,0]} maxBarSize={28} />
                                    <Bar dataKey="missed"    name="Missed" fill="#ef4444" radius={[5,5,0,0]} maxBarSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div style={{ height:240, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10 }}>
                            <span style={{ fontSize:36, opacity:0.25 }}>📊</span>
                            <p style={{ color:'var(--text-3)', fontSize:13, textAlign:'center' }}>No activity yet.<br />Start tracking your habits!</p>
                        </div>
                    )}
                </div>

                {/* Area chart */}
                <div className="chart-card">
                    <p className="chart-title">Completion Trend</p>
                    <p className="chart-sub">Running completion count over time</p>
                    {hasActivity ? (
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top:4, right:8, left:-20, bottom:0 }}>
                                    <defs>
                                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%"  stopColor="#7c3aed" stopOpacity={0.35} />
                                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid {...gridProps} />
                                    <XAxis dataKey="label" {...axisProps} />
                                    <YAxis {...axisProps} allowDecimals={false} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Area
                                        type="monotone" dataKey="completed" name="Done"
                                        stroke="#9f67ff" strokeWidth={2.5}
                                        fill="url(#areaGrad)"
                                        dot={{ fill:'#7c3aed', r:3, strokeWidth:0 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div style={{ height:240, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10 }}>
                            <span style={{ fontSize:36, opacity:0.25 }}>📉</span>
                            <p style={{ color:'var(--text-3)', fontSize:13, textAlign:'center' }}>No trend data yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Habits breakdown table */}
            <div className="habits-table-card">
                <div style={{ marginBottom:18 }}>
                    <p className="chart-title">Habit Breakdown</p>
                    <p className="chart-sub" style={{ marginBottom:0 }}>Individual completion rates, sorted by performance</p>
                </div>
                {hasStats ? (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Habit</th>
                                    <th>Category</th>
                                    <th style={{ textAlign:'center' }}>Done</th>
                                    <th style={{ textAlign:'center' }}>Missed</th>
                                    <th style={{ textAlign:'center' }}>Total</th>
                                    <th style={{ minWidth:160 }}>Rate</th>
                                </tr>
                            </thead>
                            <tbody>
                                {habitStats.map(stat => (
                                    <tr key={stat.habitId}>
                                        <td style={{ fontWeight:600, color:'#fff' }}>{stat.title}</td>
                                        <td style={{ color:'var(--text-2)', fontSize:13 }}>{stat.category}</td>
                                        <td style={{ textAlign:'center', color:'var(--green)', fontWeight:700 }}>{stat.completed}</td>
                                        <td style={{ textAlign:'center', color:'var(--red)',   fontWeight:700 }}>{stat.missed}</td>
                                        <td style={{ textAlign:'center', color:'var(--text-2)' }}>{stat.total}</td>
                                        <td>
                                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                                <div className="progress-bar" style={{ flex:1 }}>
                                                    <div className="progress-fill" style={{ width:`${stat.completionRate}%` }} />
                                                </div>
                                                <span style={{ fontSize:12, fontWeight:700, color:'var(--text-2)', minWidth:38, textAlign:'right' }}>
                                                    {stat.completionRate}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ padding:'48px 32px', textAlign:'center' }}>
                        <span style={{ fontSize:40, opacity:0.25, display:'block', marginBottom:12 }}>🗂️</span>
                        <p style={{ color:'var(--text-3)', fontSize:14 }}>
                            No habit data yet.<br />Add habits and start logging to see stats here.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Analytics;
