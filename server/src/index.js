import 'dotenv/config';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import app from './app.js';
import User from './models/User.js';

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  const bootstrapUsername = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const bootstrapPassword = process.env.ADMIN_PASSWORD;
  if (bootstrapUsername && bootstrapPassword) {
    const existingUser = await User.findOne({ username: bootstrapUsername });
    if (!existingUser) {
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${crypto.scryptSync(bootstrapPassword, salt, 64).toString('hex')}`;
      await User.create({
        username: bootstrapUsername,
        passwordHash,
        displayName: 'Administrator'
      });
      console.log(`Created bootstrap administrator: ${bootstrapUsername}`);
    }
  }

  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message);
  process.exit(1);
}
