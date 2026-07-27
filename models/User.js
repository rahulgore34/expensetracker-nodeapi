const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            unique: true
        },
        isOtpVerified: {
            type: Boolean,
            default: false
        },
        otp: {
            type: Number
        },
        otpExpiry: {
            type: Date
        },
        otpSentAt: {
            type: Date //for cooldown mechanism
        },
        // Profile
        name: {
            type: String,
            trim: true
        },

        mobile: {
            type: String
        },

        city: {
            type: String
        },
        pincode: {
            type: String,
            maxlength: 6
        },
        refreshToken: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        collection: 'users'
    }
);

module.exports = mongoose.model('User', userSchema);
