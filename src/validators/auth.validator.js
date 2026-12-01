import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(3).max(50),

    email: z.string().trim().email(),

    password: z.string().min(8),

    confirmPassword: z.string().min(8),
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    }
);

export const loginSchema = z.object({
    email: z.string().trim().email(),

    password: z.string().min(1),
});

export const updateProfileSchema = z.object({
    name: z.string().trim().min(3).max(50).optional(),

    phone: z.string().trim().max(20).nullable().optional(),

    avatar: z.string().url().nullable().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required" }
);

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),

    newPassword: z.string().min(8),
});