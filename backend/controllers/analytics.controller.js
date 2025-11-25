const db = require("../models");
const Task = db.task;
const Project = db.project;
const User = db.user;
const { Op } = require("sequelize");
const sequelize = db.sequelize;

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;
    console.log(`Fetching analytics for user ${userId}`);

    // 1. Total Projects (that the user is a member of)
    // Using findAll + length to ensure accurate count with associations
    const projects = await Project.findAll({
        include: [{
            model: User,
            as: 'members',
            where: { id: userId },
            attributes: []
        }]
    });
    const projectCount = projects.length;
    console.log(`Found ${projectCount} projects for user ${userId}`);

    // 2. Total Tasks (Assigned to user)
    const tasks = await Task.findAll({
        include: [{
            model: User,
            as: 'users',
            where: { id: userId },
            attributes: []
        }]
    });
    const taskCount = tasks.length;
    console.log(`Found ${taskCount} tasks for user ${userId}`);

    // 3. Tasks by Status (for the user)
    const tasksByStatus = await Task.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('tasks.id')), 'count']],
        include: [{
            model: User,
            as: 'users',
            where: { id: userId },
            attributes: []
        }],
        group: ['status']
    });

    // 4. Tasks by Priority (for the user)
    const tasksByPriority = await Task.findAll({
        attributes: ['priority', [sequelize.fn('COUNT', sequelize.col('tasks.id')), 'count']],
        include: [{
            model: User,
            as: 'users',
            where: { id: userId },
            attributes: []
        }],
        group: ['priority']
    });

    // 5. Completion over time (last 7 days) - simplified
    // We'll look at tasks updated to 'Done' in the last 7 days.
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const completedTasks = await Task.findAll({
        where: {
            status: 'Done',
            updatedAt: {
                [Op.gte]: sevenDaysAgo
            }
        },
        attributes: [
            [sequelize.fn('date_trunc', 'day', sequelize.col('updatedAt')), 'date'],
            [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: [sequelize.fn('date_trunc', 'day', sequelize.col('updatedAt'))],
        order: [[sequelize.fn('date_trunc', 'day', sequelize.col('updatedAt')), 'ASC']]
    });

    res.status(200).send({
        totalProjects: projectCount,
        totalTasks: taskCount,
        tasksByStatus,
        tasksByPriority,
        completedTasks
    });

  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).send({ message: error.message });
  }
};
