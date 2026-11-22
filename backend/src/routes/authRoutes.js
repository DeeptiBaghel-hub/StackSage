const express = require('express');
const { body } = require('express-validator');
const { createFirebaseSession, me, updateProfile } = require('../controllers/authController');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { authLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.post(
  '/firebase/session',
  authLimiter,
  [body('idToken').notEmpty().withMessage('Firebase ID token is required.')],
  validate,
  asyncHandler(createFirebaseSession)
);

router.get('/me', requireAuth, asyncHandler(me));

router.put(
  '/profile',
  requireAuth,
  [body('name').optional().trim().notEmpty().withMessage('Name can\'t be empty.')],
  validate,
  asyncHandler(updateProfile)
);

module.exports = router;
