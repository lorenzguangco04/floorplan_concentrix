import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message);
  process.exit(1);
}
