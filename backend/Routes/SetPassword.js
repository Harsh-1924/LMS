// Routes/SetPassword.js
// POST /lms/auth/set-password  { token, password }
// Success: { success: true }   Error: 4xx { success: false, error }
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const Router = express.Router();
const User = require('../model/User');
const Instructor = require('../model/Instructor');
const SetPasswordToken = require('../model/SetPasswordToken');
const { sendSetPasswordEmail } = require('../utils/OrderMailer');

const text = (v) => (typeof v === 'string' ? v : '');

Router.post('/auth/set-password', async (req, res) => {
    try {
        const token = text(req.body && req.body.token);
        const password = text(req.body && req.body.password);

        if (!/^[a-f0-9]{64}$/.test(token)) {
            return res.status(400).json({ success: false, error: 'This link is not valid.' });
        }
        if (password.length < 8 || password.length > 100) {
            return res.status(400).json({ success: false, error: 'Password must be 8 to 100 characters.' });
        }

        // Find and delete in one step, so a link works only once even if it is opened twice at the same time
        const record = await SetPasswordToken.findOneAndDelete({
            tokenHash: SetPasswordToken.hashToken(token),
            expiresAt: { $gt: new Date() },
        });
        if (!record) {
            return res.status(400).json({ success: false, error: 'This link is invalid or has expired.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRes = await User.updateOne({ _id: record.userId }, { password: hashedPassword });
        if (userRes.matchedCount === 0) {
            await Instructor.updateOne({ _id: record.userId }, { password: hashedPassword });
        }
        res.json({ success: true });
    } catch (error) {
        console.error('Set password error:', error.message);
        res.status(500).json({ success: false, error: 'Something went wrong. Please try again.' });
    }
});

// POST /lms/auth/forgot-password  { email }
Router.post('/auth/forgot-password', async (req, res) => {
    try {
        const rawEmail = text(req.body && req.body.email).trim();
        const email = validator.normalizeEmail(rawEmail);
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ success: false, error: 'Please enter a valid email.' });
        }

        let account = await User.findOne({ email }).select('_id name email').lean();
        if (!account) {
            account = await Instructor.findOne({ email }).select('_id name email').lean();
        }
        if (account) {
            const token = crypto.randomBytes(32).toString('hex');
            await SetPasswordToken.deleteMany({ userId: account._id });
            await SetPasswordToken.create({
                userId: account._id,
                tokenHash: SetPasswordToken.hashToken(token),
                expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
            });
            const base = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
            const link = `${base}/set-password?token=${token}`;
            await sendSetPasswordEmail({
                to: [account.email],
                name: account.name,
                courseName: 'your Sneak Smart account',
                link,
            });
        }

        return res.json({
            success: true,
            message: 'If an account exists for that email, a password reset link has been sent.',
        });
    } catch (error) {
        console.error('Forgot password error:', error.message);
        return res.status(500).json({ success: false, error: 'Something went wrong. Please try again.' });
    }
});

module.exports = Router;