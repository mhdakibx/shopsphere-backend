import express from "express";

import {
    getProfile,
    updateProfile,
    changePassword,
    getAllUsers,
    getUserById,
    updateUserStatus,
} from "../controllers/user.controller.js";

import {
    protect,
    authorize,
} from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.middleware.js";

import {
    updateProfileSchema,
    changePasswordSchema,
} from "../validators/auth.validator.js";

const router = express.Router();

// Customer routes
router.get("/profile", protect, getProfile);

router.patch(
    "/profile",
    protect,
    validate(updateProfileSchema),
    updateProfile
);

router.patch(
    "/change-password",
    protect,
    validate(changePasswordSchema),
    changePassword
);

// Admin routes
router.get("/", protect, authorize("admin"), getAllUsers);

router.get("/:id", protect, authorize("admin"), getUserById);

router.patch(
    "/:id/status",
    protect,
    authorize("admin"),
    updateUserStatus
);

export default router;