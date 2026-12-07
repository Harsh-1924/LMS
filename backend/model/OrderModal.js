const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        name: { type: String, required: [true, 'Please enter your name.'], trim: true, maxlength: [100, 'Name is too long.'] },
        // Stored normalized (same rules as the login route), so it matches the account created at approval
        email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200 },
        phone: { type: String, default: '', trim: true, maxlength: [30, 'Phone number is too long.'] },
        message: { type: String, default: '', trim: true, maxlength: [1000, 'Message is too long (1000 characters max).'] },

        courseCode: { type: Number, required: true },
        courseName: { type: String, default: '' },
        price: { type: Number, default: 0 },

        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'lmsUser', default: null },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        paid: { type: Boolean, default: false }, // set by hand for now; a payment gateway can set it later
        newAccount: { type: Boolean, default: false }, // true when approval created the account

        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'lmsUser', default: null },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: '', maxlength: 500 },
    },
    { timestamps: true }
);

orderSchema.index({ email: 1, courseCode: 1, status: 1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('lmsOrder', orderSchema);