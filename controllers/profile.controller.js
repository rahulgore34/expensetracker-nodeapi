const User = require("../models/User");

exports.updateProfile = async (req, res) => {
    try {
        const { name, mobile, city, pincode } = req.body;
        const userId = req.user.userId;
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                name,
                mobile,
                city,
                pincode
            },
            {
                new: true,
                runValidators: true
            }

        ).select("-otp -otpExpiry -otpSentAt");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            data: updatedUser
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};