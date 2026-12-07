const express = require('express');
const Router = express.Router();
const User = require('../model/User');
const Admin = require('../model/Admin');
const Instructor = require('../model/Instructor');
const { authenticate } = require('../middleware/auth');

Router.get('/userdata', authenticate, async (req, res) => {
  try {
    const { _id, role } = req.user;
    let userData = null;

    if (role === 'admin') {
      userData = await Admin.findById(_id).select('-password').lean();
      if (userData) userData.role = 'admin';
    } else if (role === 'instructor') {
      userData = await Instructor.findById(_id).select('-password').lean();
      if (userData) userData.role = 'instructor';
    } else {
      userData = await User.findById(_id).select('-password').lean();
    }

    if (!userData) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.json({ success: true, userData });
  } catch (error) {
    console.error('GetUserData error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

module.exports = Router;
