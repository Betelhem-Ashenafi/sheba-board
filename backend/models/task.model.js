module.exports = (sequelize, Sequelize) => {
  const Task = sequelize.define("tasks", {
    title: {
      type: Sequelize.STRING
    },
    description: {
      type: Sequelize.STRING
    },
    status: {
      type: Sequelize.STRING // To-Do, In Progress, Review, Done
    },
    priority: {
      type: Sequelize.STRING
    },
    position: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    deadline: {
      type: Sequelize.DATE
    }
  });

  return Task;
};
