const express = require('express');
const Router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../model/Admin');

Router.post(
  '/admin-login',
  [
    body('username', 'Username is required').trim().notEmpty(),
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
      const username = String(req.body.username).trim().toLowerCase();
      const admin = await Admin.findOne({ username });
      if (!admin) {
        return res.status(401).json({ success: false, error: 'Invalid username or password' });
      }

      const ok = await bcrypt.compare(req.body.password, admin.password);
      if (!ok) {
        return res.status(401).json({ success: false, error: 'Invalid username or password' });
      }

      const payload = { user: { _id: admin._id.toString(), role: 'admin' } };
      const authtoken = jwt.sign(payload, secret, { expiresIn: '2h' });

      return res.json({
        success: true,
        authtoken,
        id: admin._id,
        user: { _id: admin._id, username: admin.username, role: 'admin' },
      });
    } catch (error) {
      console.error('Admin login error:', error.message);
      return res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
  }
);

module.exports = Router;
