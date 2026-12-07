const express = require('express');
const Router = express.Router();
const User = require('../model/User');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');

Router.post(
  '/signup',
  [
    body('email', 'Valid email is required').isEmail().normalizeEmail(),
    body('password', 'Password must be at least 8 characters').isLength({ min: 8 }),
    body('name', 'Name must be at least 3 characters').trim().isLength({ min: 3 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, anyError: errors.array() });
    }

    try {
      const existing = await User.findOne({ email: req.body.email });
      if (existing) {
        return res.status(409).json({ success: false, anyError: 'An account with this email already exists' });
      }

      const salt = await bcrypt.genSalt(12);
      const securePassword = await bcrypt.hash(req.body.password, salt);

      await User.create({
        name: req.body.name,
        email: req.body.email,
        password: securePassword,
        nickname: req.body.nickname,
        age: req.body.age,
        description: req.body.description,
        role: 'learner',
      });

      return res.status(201).json({ success: true });
    } catch (error) {
      console.error('Signup error:', error.message);
      return res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
  }
);

module.exports = Router;
