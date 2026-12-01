import bcrypt from "bcryptjs";
import User from "../models/user.model.js";

// GET PROFILE
export const getProfile = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user,
    });
};

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
    try {
        const { name, phone, avatar } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    ...(name !== undefined && { name }),
                    ...(phone !== undefined && { phone }),
                    ...(avatar !== undefined && { avatar }),
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Profile update failed",
        });
    }
};

// CHANGE PASSWORD
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id)
            .select("+password");

        const isValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect",
            });
        }

        const samePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (samePassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different",
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        // Invalidate refresh session
        user.refreshTokenHash = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again.",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Password change failed",
        });
    }
};

// ADMIN: GET ALL USERS
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-refreshTokenHash")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch users",
        });
    }
};

// ADMIN: GET SINGLE USER
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
    }
};

// ADMIN: UPDATE USER STATUS
export const updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be boolean",
            });
        }

        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account",
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                $set: { isActive },
                $unset: { refreshTokenHash: 1 },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "User status updated",
            user,
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Unable to update user status",
        });
    }
};