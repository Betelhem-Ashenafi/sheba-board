const config = require("../config/db.config.js");
const Sequelize = require("sequelize");

const sequelize = new Sequelize(
  config.DB,
  config.USER,
  config.PASSWORD,
  {
    host: config.HOST,
    dialect: config.dialect,
    pool: {
      max: config.pool.max,
      min: config.pool.min,
      acquire: config.pool.acquire,
      idle: config.pool.idle
    }
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.user = require("./user.model.js")(sequelize, Sequelize);
db.organization = require("./organization.model.js")(sequelize, Sequelize);
db.workspace = require("./workspace.model.js")(sequelize, Sequelize);
db.project = require("./project.model.js")(sequelize, Sequelize);
db.task = require("./task.model.js")(sequelize, Sequelize);
db.comment = require("./comment.model.js")(sequelize, Sequelize);
db.activityLog = require("./activityLog.model.js")(sequelize, Sequelize);
db.attachment = require("./attachment.model.js")(sequelize, Sequelize);
db.rule = require("./rule.model.js")(sequelize, Sequelize);

// Relationships
db.organization.hasMany(db.user, { as: "users" });
db.user.belongsTo(db.organization, {
  foreignKey: "organizationId",
  as: "organization",
});

db.user.hasMany(db.workspace, { as: "workspaces" });
db.workspace.belongsTo(db.user, {
  foreignKey: "userId",
  as: "owner",
});

db.workspace.hasMany(db.project, { as: "projects" });
db.project.belongsTo(db.workspace, {
  foreignKey: "workspaceId",
  as: "workspace",
});

db.organization.hasMany(db.project, { as: "projects" });
db.project.belongsTo(db.organization, {
  foreignKey: "organizationId",
  as: "organization",
});

db.project.hasMany(db.task, { as: "tasks" });
db.task.belongsTo(db.project, {
  foreignKey: "projectId",
  as: "project",
});

db.user.belongsToMany(db.task, { through: "user_tasks", as: "tasks", foreignKey: "userId" });
db.task.belongsToMany(db.user, { through: "user_tasks", as: "users", foreignKey: "taskId" });

db.task.hasMany(db.comment, { as: "comments" });
db.comment.belongsTo(db.task, {
  foreignKey: "taskId",
  as: "task",
});

db.user.hasMany(db.comment, { as: "comments" });
db.comment.belongsTo(db.user, {
  foreignKey: "userId",
  as: "user",
});

db.task.hasMany(db.activityLog, { as: "activities" });
db.activityLog.belongsTo(db.task, {
  foreignKey: "taskId",
  as: "task",
});

db.user.hasMany(db.activityLog, { as: "activities" });
db.activityLog.belongsTo(db.user, {
  foreignKey: "userId",
  as: "user",
});

db.task.hasMany(db.attachment, { as: "attachments" });
db.attachment.belongsTo(db.task, {
  foreignKey: "taskId",
  as: "task",
});

db.user.hasMany(db.attachment, { as: "attachments" });
db.attachment.belongsTo(db.user, {
  foreignKey: "userId",
  as: "uploader",
});

db.project.hasMany(db.rule, { as: "rules" });
db.rule.belongsTo(db.project, {
  foreignKey: "projectId",
  as: "project",
});

db.user.belongsToMany(db.project, { through: "user_projects", as: "joinedProjects", foreignKey: "userId" });
db.project.belongsToMany(db.user, { through: "user_projects", as: "members", foreignKey: "projectId" });

module.exports = db;
