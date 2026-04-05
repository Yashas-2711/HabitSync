const Log      = require('../models/Log');
const mongoose = require('mongoose');

const getAnalytics = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        /* ── 1. Overview stats ─────────────────────────────── */
        const [overviewResult] = await Log.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: null,
                    total:     { $sum: 1 },
                    completed: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalCompleted: '$completed',
                    completionPercentage: {
                        $round: [
                            { $multiply: [{ $divide: ['$completed', '$total'] }, 100] },
                            1,
                        ],
                    },
                },
            },
        ]);

        const overview = overviewResult ?? { totalCompleted: 0, completionPercentage: 0 };

        /* ── 2. Habit-wise stats ────────────────────────────── */
        const habitStats = await Log.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id:       '$habit',
                    completed: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
                    missed:    { $sum: { $cond: [{ $eq: ['$status', 'missed'] }, 1, 0] } },
                    total:     { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from:         'habits',
                    localField:   '_id',
                    foreignField: '_id',
                    as:           'habitInfo',
                },
            },
            { $unwind: '$habitInfo' },
            {
                $project: {
                    habitId:        '$_id',
                    title:          '$habitInfo.title',
                    category:       '$habitInfo.category',
                    completed:      1,
                    missed:         1,
                    total:          1,
                    completionRate: {
                        $round: [
                            { $multiply: [{ $divide: ['$completed', '$total'] }, 100] },
                            1,
                        ],
                    },
                },
            },
            { $sort: { completionRate: -1 } },
        ]);

        /* ── 3. Activity per day (all history, sorted ASC) ─── */
        const weeklyActivity = await Log.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id:       '$date',
                    completed: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
                    missed:    { $sum: { $cond: [{ $eq: ['$status', 'missed'] }, 1, 0] } },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id:  0,
                    date: '$_id',
                    completed: 1,
                    missed:    1,
                },
            },
        ]);

        res.status(200).json({ overview, habitStats, weeklyActivity });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAnalytics };
