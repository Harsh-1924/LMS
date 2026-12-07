const express = require('express');
const Router = express.Router();
const User = require('../model/User');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

Router.post(
  '/login',
  [
    body('email', 'Valid email is required').isEmail().normalizeEmail(),
    body('password', 'Password is required').isLength({ min: 5 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, anyError: errors.array() });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, error: 'Server configuration error' });
    }

    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ success: false, anyError: 'Incorrect credentials. Please try again!' });
      }

      const passCmp = await bcrypt.compare(password, user.password);
      if (!passCmp) {
        return res.status(401).json({ success: false, anyError: 'Incorrect credentials. Please try again!' });
      }

      const payload = {
        user: {
          _id: user._id.toString(),
          role: user.role || 'learner',
        },
      };
      const authtoken = jwt.sign(payload, secret, { expiresIn: '1h' });

      const safeUser = {
        _id: user._id,
        name: user.name,
        email: user.email,
        nickname: user.nickname,
        age: user.age,
        description: user.description,
        role: user.role || 'learner',
      };

      return res.json({ success: true, authtoken, id: user._id, user: safeUser });
    } catch (error) {
      console.error('Login error:', error.message);
      return res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
  }
);

module.exports = Router;
