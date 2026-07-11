require('dotenv').config();
const express = require('express');
const cors = require('cors');

const usersRouter = require('./routes/users');
const questsRouter = require('./routes/quests');
const weeklyReviewsRouter = require('./routes/weeklyReviews');
const aiCompanionsRouter = require('./routes/aiCompanions');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// In production, set CLIENT_URL to your deployed client's address so only
// that site can talk to this server, e.g. https://ego100.vercel.app
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/users', usersRouter);
app.use('/api/quests', questsRouter);
app.use('/api/weekly-reviews', weeklyReviewsRouter);
app.use('/api/companions', aiCompanionsRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`ego100 server running on http://localhost:${PORT}`);
});
