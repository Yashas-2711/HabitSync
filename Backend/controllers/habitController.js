const Habit = require('../models/Habit');
const Log   = require('../models/Log');

/* ── Helpers ─────────────────────────────────────────────── */

/**
 * Recalculates the streak for a given habit accurately:
 * - Walks backwards through dates from today
 * - Increments streak only for consecutive days with status 'done'
 * - Stops on 'missed' or a missing entry
 */
const recalculateStreak = async (habitId, userId) => {
    const logs = await Log.find({ habit: habitId, user: userId })
        .sort({ date: -1 })
        .lean();

    if (!logs.length) return 0;

    let streak = 0;
    let expectedDate = new Date().toISOString().split('T')[0]; // today (IST/UTC)

    for (const log of logs) {
        if (log.date === expectedDate) {
            if (log.status === 'done') {
                streak++;
                // Move to previous day
                const d = new Date(expectedDate + 'T00:00:00');
                d.setDate(d.getDate() - 1);
                expectedDate = d.toISOString().split('T')[0];
            } else {
                // missed today → streak = 0
                break;
            }
        } else if (log.date < expectedDate) {
            // Gap in days → streak broken
            break;
        }
        // log.date > expectedDate: skip future entries (shouldn't happen)
    }

    return streak;
};

/* ── Controllers ─────────────────────────────────────────── */

const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createHabit = async (req, res) => {
    const { title, category } = req.body;
    if (!title || !title.trim()) {
        return res.status(400).json({ message: 'Habit title is required.' });
    }
    try {
        const habit = await Habit.create({
            user: req.user.id,
            title: title.trim(),
            category: category || 'Other',
        });
        res.status(201).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteHabit = async (req, res) => {
    try {
        const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if (!habit) return res.status(404).json({ message: 'Habit not found.' });
        await Log.deleteMany({ habit: req.params.id });
        res.status(200).json({ message: 'Habit deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const logHabit = async (req, res) => {
    const { date, status } = req.body;
    const habitId = req.params.id;

    if (!date || !status) {
        return res.status(400).json({ message: 'date and status are required.' });
    }
    if (!['done', 'missed'].includes(status)) {
        return res.status(400).json({ message: 'status must be "done" or "missed".' });
    }

    try {
        const habit = await Habit.findOne({ _id: habitId, user: req.user.id });
        if (!habit) return res.status(404).json({ message: 'Habit not found.' });

        // Upsert log for this date
        let log = await Log.findOne({ habit: habitId, user: req.user.id, date });
        if (log) {
            log.status = status;
            await log.save();
        } else {
            log = await Log.create({ habit: habitId, user: req.user.id, date, status });
        }

        // Recalculate streak accurately
        const newStreak = await recalculateStreak(habitId, req.user.id);
        habit.streak = newStreak;
        await habit.save();

        res.status(200).json({ log, streak: newStreak });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLogs = async (req, res) => {
    try {
        const logs = await Log.find({ habit: req.params.id, user: req.user.id }).sort({ date: -1 });
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getHabits, createHabit, deleteHabit, logHabit, getLogs };
