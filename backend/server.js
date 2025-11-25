const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./models');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ShebaBoard API' });
});

require('./routes/auth.routes')(app);
require('./routes/workspace.routes')(app);
require('./routes/project.routes')(app);
require('./routes/task.routes')(app);
require('./routes/comment.routes')(app);
require('./routes/activityLog.routes')(app);
require('./routes/user.routes')(app);
require('./routes/attachment.routes')(app);
require('./routes/rule.routes')(app);
require('./routes/analytics.routes')(app);

const PORT = process.env.PORT || 8082;

db.sequelize.sync({ alter: true })
  .then(() => {
    console.log("Synced db.");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}.`);
    });
  })
  .catch((err) => {
    console.log("Failed to sync db: " + err.message);
  });
