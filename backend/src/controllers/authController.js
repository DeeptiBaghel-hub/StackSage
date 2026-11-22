const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getFirebaseAuth } = require('../config/firebaseAdmin');

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function toPublicUser(user) {
  return { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt };
}

async function createFirebaseSession(req, res) {
  let decodedToken;
  try {
    decodedToken = await getFirebaseAuth().verifyIdToken(req.body.idToken);
  } catch (error) {
    if (error.status) throw error;
    if (error.code && error.code.startsWith('auth/')) {
      return res.status(401).json({ message: 'Your Firebase session is invalid. Sign in again.' });
    }
    throw error;
  }

  if (!decodedToken.email || !decodedToken.email_verified) {
    return res.status(403).json({ message: 'Verify your email address before signing in.' });
  }

  const email = decodedToken.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    try {
      user = await User.create({
        name: decodedToken.name || email.split('@')[0],
        email,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      user = await User.findOne({ email });
      if (!user) throw error;
    }
  }

  const token = signToken(user);
  res.json({ token, user: toPublicUser(user) });
}

async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) {
    return res.status(404).json({ message: 'Account no longer exists.' });
  }
  res.json({ user: toPublicUser(user) });
}

async function updateProfile(req, res) {
  const user = await User.findById(req.userId);
  if (!user) {
    return res.status(404).json({ message: 'Account no longer exists.' });
  }

  const { name } = req.body;

  if (name) {
    user.name = name;
  }

  await user.save();
  res.json({ user: toPublicUser(user) });
}

module.exports = { createFirebaseSession, me, updateProfile };
