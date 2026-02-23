const Task = require('../models/Task');

// Get all tasks for user
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.findByUserId(req.user.id);
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a new task
const addTask = async (req, res) => {
    const { title, subject, deadline, priority, estimatedHours } = req.body;
    try {
        const task = await Task.create({
            userId: req.user.id,
            title,
            subject,
            deadline,
            priority,
            estimatedHours,
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update task completion
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.userId !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updates = {
            completed: req.body.completed !== undefined ? req.body.completed : task.completed,
        };

        const updatedTask = await Task.update(req.params.id, updates);
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a task
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.userId !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Task.delete(req.params.id);
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// AI Logic: Calculate task urgency and smart schedule
const getSmartSchedule = async (req, res) => {
    try {
        const tasks = await Task.findByUserId(req.user.id);
        const incompleteTasks = tasks.filter(task => !task.completed);

        // Simple AI algorithm to calculate urgency score
        const scheduledTasks = incompleteTasks.map(task => {
            const now = new Date();
            const deadlineDate = new Date(task.deadline);
            const daysRemaining = Math.max((deadlineDate - now) / (1000 * 60 * 60 * 24), 1);

            let priorityMultiplier = 1;
            if (task.priority === 'High') priorityMultiplier = 1.5;
            if (task.priority === 'Low') priorityMultiplier = 0.8;

            // Urgency score calculation
            const urgencyScore = (task.estimatedHours / daysRemaining) * priorityMultiplier;

            return {
                ...task,
                urgencyScore: urgencyScore,
                recommendedDailyHours: (task.estimatedHours / daysRemaining).toFixed(2)
            };
        });

        // Sort by descending urgency score
        scheduledTasks.sort((a, b) => b.urgencyScore - a.urgencyScore);

        res.json(scheduledTasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getTasks, addTask, updateTask, deleteTask, getSmartSchedule };
