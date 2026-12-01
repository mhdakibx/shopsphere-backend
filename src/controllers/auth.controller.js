import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import config from "../../config/config.js";

const generateAccessToken = (user) => {
    return jwt.sign(
        {
            userId: user._id,
            role: user.role,
        },
        config.JWT_ACCESS_SECRET,
        {
            expiresIn: config.JWT_ACCESS_EXPIRES || "15m",
        }
    );
};

const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            userId: user._id,
        },
        config.JWT_REFRESH_SECRET,
        {
            expiresIn: config.JWT_REFRESH_EXPIRES || "7d",
        }
    );
};

const cookieOptions = () => ({
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
});

const createSession = async (user, res) => {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store only hashed refresh token in database
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await user.save();

    res.cookie("refreshToken", refreshToken, cookieOptions());

    return accessToken;
};

// REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        const accessToken = await createSession(user, res);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed",
        });
    }
};

// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email })
            .select("+password +refreshTokenHash");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const accessToken = await createSession(user, res);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
};

// REFRESH TOKEN
export const refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing",
            });
        }

        const decoded = jwt.verify(
            token,
            config.JWT_REFRESH_SECRET
        );

        const user = await User.findById(decoded.userId)
            .select("+refreshTokenHash");

        if (!user || !user.isActive || !user.refreshTokenHash) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token",
            });
        }

        const isValid = await bcrypt.compare(
            token,
            user.refreshTokenHash
        );

        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token",
            });
        }

        const accessToken = await createSession(user, res);

        return res.status(200).json({
            success: true,
            message: "Token refreshed",
            accessToken,
        });

    } catch (error) {
        res.clearCookie("refreshToken", cookieOptions());

        return res.status(401).json({
            success: false,
            message: "Refresh token expired or invalid",
        });
    }
};

// LOGOUT
export const logout = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            $unset: { refreshTokenHash: 1 },
        });

        res.clearCookie("refreshToken", cookieOptions());

        return res.status(200).json({
            success: true,
            message: "Logout successful",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed",
        });
    }
};

// CURRENT USER
export const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user,
    });
};