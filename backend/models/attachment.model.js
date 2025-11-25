module.exports = (sequelize, Sequelize) => {
  const Attachment = sequelize.define("attachments", {
    filename: {
      type: Sequelize.STRING,
      allowNull: false
    },
    originalName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    path: {
      type: Sequelize.STRING,
      allowNull: false
    },
    mimetype: {
      type: Sequelize.STRING
    },
    size: {
      type: Sequelize.INTEGER
    }
  });

  return Attachment;
};
