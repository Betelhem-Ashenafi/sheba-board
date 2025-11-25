module.exports = (sequelize, Sequelize) => {
  const ActivityLog = sequelize.define("activity_logs", {
    action: {
      type: Sequelize.STRING // e.g., 'UPDATED_STATUS', 'COMMENTED', 'CREATED'
    },
    details: {
      type: Sequelize.STRING // e.g., 'Changed status from To-Do to In Progress'
    }
  });

  return ActivityLog;
};
