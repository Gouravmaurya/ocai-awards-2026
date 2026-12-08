require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./seed/seedData');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    // When running with automatic in-memory MongoDB in development, auto-seed sample data
    if (!process.env.MONGO_URI || !process.env.MONGO_URI.trim()) {
      await seedIfEmpty();
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
