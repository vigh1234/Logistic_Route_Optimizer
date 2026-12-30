const { z } = require("zod");

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
exports.signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  // bcrypt ignores everything after 72 bytes, so longer input is rejected.
  password: z.string().min(8, "Use at least 8 characters")
    .refine((value) => Buffer.byteLength(value) <= 72, "Use at most 72 characters")
});
exports.loginSchema = z.object({ email, password: z.string().min(1).max(200) });
exports.roleSchema = z.object({ role: z.enum(["admin", "dispatcher", "viewer"]) });
