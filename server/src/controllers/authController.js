import crypto from 'node:crypto';
import User from '../models/User.js';

function verifyPassword(password, encodedHash) {
  const [salt, hash] = encodedHash.split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

export async function login(req, res, next) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const user = await User.findOne({ username });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    return res.json({
      username: user.username,
      displayName: user.displayName || user.username
    });
  } catch (error) {
    return next(error);
  }
}
