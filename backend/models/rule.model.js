module.exports = (sequelize, Sequelize) => {
  const Rule = sequelize.define("rules", {
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    description: {
      type: Sequelize.STRING
    },
    triggerType: {
      type: Sequelize.STRING, // e.g., 'TASK_CREATED', 'TASK_MOVED'
      allowNull: false
    },
    triggerValue: {
      type: Sequelize.STRING // e.g., 'To-Do' (for list specific triggers)
    },
    actionType: {
      type: Sequelize.STRING, // e.g., 'SET_PRIORITY', 'ASSIGN_MEMBER'
      allowNull: false
    },
    actionValue: {
      type: Sequelize.STRING // e.g., 'HIGH', 'user_id_1'
    },
    isActive: {
      type: Sequelize.BOOLEAN,
      defaultValue: true
    }
  });

  return Rule;
};
