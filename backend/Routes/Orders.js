// Routes/Orders.js
// Buy now flow. A visitor asks for a course, the admin approves, and the account is created or the course is added.
//   POST /lms/orders/create          public, or logged in (one tap)
//   POST /lms/orders/mine            logged in: owned course codes + my requests
//   POST /lms/orders/admin/list      admin: { status? }
//   POST /lms/orders/admin/approve   admin: { id, paid? }
//   POST /lms/orders/admin/reject    admin: { id, note? }
//   POST /lms/orders/admin/resend    admin: { id } new set-password link for an account made by that order
const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const rateLimit = require('express-rate-limit');
const Router = express.Router();

const User = require('../model/User');
const Subject = require('../model/Subject');
const Order = require('../model/OrderModal');
const SetPasswordToken = require('../model/SetPasswordToken');
const { authenticate, authorizeRoles } = require('../middleware/auth'); // ADJUST: the file that exports authenticate / authorizeRoles
const { sendNewOrderEmail, sendSetPasswordEmail, sendCourseAddedEmail } = require('../utils/orderMailer');

const TOKEN_HOURS = 48;
const adminOnly = [authenticate, authorizeRoles('admin')];

// Only plain strings get through, so an object can never reach a query
const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');

// 10 requests per hour per IP. The route is public and sends email, so it needs a limit.
const createLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Please try again later.' },
});

// Logged-in learners get req.user, visitors pass through without it
function optionalAuth(req, _res, next) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ') && process.env.JWT_SECRET) {
        try {
            req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET).user;
        } catch (_) {
            /* bad or expired token: treat as a visitor */
        }
    }
    next();
}

async function issueSetPasswordLink(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    await SetPasswordToken.deleteMany({ userId }); // one live link per account
    await SetPasswordToken.create({
        userId,
        tokenHash: SetPasswordToken.hashToken(token),
        expiresAt: new Date(Date.now() + TOKEN_HOURS * 60 * 60 * 1000),
    });
    const base = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
    return `${base}/set-password?token=${token}`;
}

// ---------- create ----------
Router.post('/orders/create', createLimiter, optionalAuth, async (req, res) => {
    try {
        const body = req.body || {};
        const code = Number(text(body.courseCode));
        if (!Number.isInteger(code)) {
            return res.status(400).json({ success: false, error: 'Please select an available course.' });
        }

        const course = await Subject.findOne({ code, isAvailable: true }).select('name price').lean();
        if (!course) {
            return res.status(400).json({ success: false, error: 'This course is not available yet.' });
        }

        let account = null;
        let name;
        let email;

        if (req.user) {
            // Logged in: no form needed, we already know who this is
            account = await User.findById(req.user._id).select('name email courses');
            if (!account) return res.status(401).json({ success: false, error: 'Please log in again.' });
            if ((account.courses || []).includes(code)) {
                return res.status(409).json({ success: false, error: 'You already own this course.' });
            }
            name = account.name;
            email = account.email;
        } else {
            name = text(body.name).trim();
            // Same rule the login route uses (express-validator normalizeEmail), otherwise the new account could not log in
            email = validator.normalizeEmail(text(body.email).trim());
            if (!name || !email || !validator.isEmail(email)) {
                return res.status(400).json({ success: false, error: 'Please enter your name and a valid email.' });
            }
            const existingUser = await User.findOne({ email }).select('_id').lean();
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    error: 'You are already registered with this email. Please log in to buy this course from your dashboard.',
                });
            }
        }

        // A repeat request gets the same answer, and a visitor learns nothing about which emails have accounts
        const existing = await Order.findOne({ email, courseCode: code, status: 'pending' }).select('_id').lean();
        if (existing) {
            return res.status(200).json({ success: true, message: 'Your request is already with us.' });
        }

        const order = await Order.create({
            name,
            email,
            phone: text(body.phone).trim(),
            message: text(body.message),
            courseCode: code,
            courseName: course.name,
            price: course.price || 0,
            userId: account ? account._id : null,
        });

        // Saved already, so an email problem must not fail the request
        sendNewOrderEmail(order).catch((e) => console.error('Order email error:', e.message));

        res.status(201).json({ success: true, message: 'Request received. We will contact you soon.', id: order._id });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, error: Object.values(error.errors)[0].message });
        }
        console.error('Order create error:', error.message);
        res.status(500).json({ success: false, error: 'Something went wrong. Please try again.' });
    }
});

// ---------- mine ----------
Router.post('/orders/mine', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('email courses').lean();
        if (!user) return res.status(401).json({ success: false, error: 'Please log in again.' });

        const orders = await Order.find({ $or: [{ userId: user._id }, { email: user.email }] })
            .select('courseCode status createdAt')
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.json({ success: true, courses: user.courses || [], orders });
    } catch (error) {
        console.error('Orders mine error:', error.message);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// ---------- admin: list ----------
Router.post('/orders/admin/list', ...adminOnly, async (req, res) => {
    try {
        const wanted = text(req.body && req.body.status);
        const status = ['pending', 'approved', 'rejected'].includes(wanted) ? wanted : 'pending';
        const orders = await Order.find({ status }).sort({ createdAt: -1 }).limit(200).lean();
        res.json({ success: true, orders });
    } catch (error) {
        console.error('Orders list error:', error.message);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// ---------- admin: approve ----------
Router.post('/orders/admin/approve', ...adminOnly, async (req, res) => {
    const body = req.body || {};
    const id = text(body.id);
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ success: false, error: 'Invalid order id.' });
    }

    try {
        // Claim the order first, so a double click cannot approve it twice
        const order = await Order.findOneAndUpdate(
            { _id: id, status: 'pending' },
            { status: 'approved', reviewedBy: req.user._id, reviewedAt: new Date(), paid: body.paid === true },
            { new: true }
        );
        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found or already handled.' });
        }

        let user;
        let newAccount = false;
        try {
            user = await User.findOne({ email: order.email });
            if (user) {
                // Returning learner: just add the course
                await User.updateOne({ _id: user._id }, { $addToSet: { courses: order.courseCode } });
            } else {
                // New learner: random password they never see, they set their own with the emailed link
                const randomPassword = crypto.randomBytes(24).toString('hex');
                user = await User.create({
                    name: order.name,
                    email: order.email,
                    password: await bcrypt.hash(randomPassword, 10),
                    nickname: order.name.split(' ')[0],
                    courses: [order.courseCode],
                });
                newAccount = true;
            }
            await Order.updateOne({ _id: order._id }, { userId: user._id, newAccount });
        } catch (error) {
            // Put the order back so it can be approved again
            await Order.updateOne({ _id: order._id }, { status: 'pending', reviewedBy: null, reviewedAt: null, paid: false });
            console.error('Approve error:', error.message);
            return res.status(500).json({ success: false, error: 'Could not approve this order. Please try again.' });
        }

        let emailSent = false;
        try {
            if (newAccount) {
                const link = await issueSetPasswordLink(user._id);
                emailSent = await sendSetPasswordEmail({ to: [user.email], name: user.name, courseName: order.courseName, link, hours: TOKEN_HOURS });
            } else {
                emailSent = await sendCourseAddedEmail({ to: [user.email], name: user.name, courseName: order.courseName });
            }
        } catch (error) {
            console.error('Approval email error:', error.message);
        }

        // The order is approved either way. If the email did not go, the admin can use Resend.
        res.json({ success: true, newAccount, emailSent });
    } catch (error) {
        console.error('Approve error:', error.message);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// ---------- admin: reject ----------
Router.post('/orders/admin/reject', ...adminOnly, async (req, res) => {
    try {
        const body = req.body || {};
        const id = text(body.id);
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, error: 'Invalid order id.' });
        }
        const order = await Order.findOneAndUpdate(
            { _id: id, status: 'pending' },
            { status: 'rejected', reviewedBy: req.user._id, reviewedAt: new Date(), note: text(body.note).slice(0, 500) },
            { new: true }
        );
        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found or already handled.' });
        }
        res.json({ success: true });
    } catch (error) {
        console.error('Reject error:', error.message);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// ---------- admin: resend the set-password link ----------
Router.post('/orders/admin/resend', ...adminOnly, async (req, res) => {
    try {
        const id = text(req.body && req.body.id);
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, error: 'Invalid order id.' });
        }
        // Only for accounts this order created, so it cannot be used to send reset links to anyone else
        const order = await Order.findOne({ _id: id, status: 'approved', newAccount: true });
        const user = order && order.userId ? await User.findById(order.userId).select('name email') : null;
        if (!user) {
            return res.status(404).json({ success: false, error: 'No new account found for this order.' });
        }
        const link = await issueSetPasswordLink(user._id);
        const emailSent = await sendSetPasswordEmail({ to: [user.email], name: user.name, courseName: order.courseName, link, hours: TOKEN_HOURS });
        res.json({ success: true, emailSent });
    } catch (error) {
        console.error('Resend error:', error.message);
        res.status(500).json({ success: false, error: 'Could not send the email.' });
    }
});

module.exports = Router;