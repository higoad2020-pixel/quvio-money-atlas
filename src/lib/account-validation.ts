import { z } from "zod";
export const usernameSchema = z.string().trim().min(3, "Username must have at least 3 characters.").max(30, "Username must have at most 30 characters.").regex(/^[a-zA-Z0-9_-]+$/, "Use letters, numbers, underscores or hyphens for your username.");
export const accountSignupSchema = z.object({ username: usernameSchema, email: z.email("Enter a valid email address."), password: z.string().min(8, "Use a password with at least 8 characters.") });
