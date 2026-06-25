const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  referralCode: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

const generateContentSchema = z.object({
  jobDescription: z.string().min(10, 'Job description must be at least 10 characters').max(10000, 'Job description is too long'),
  profileId: z.string().min(1, 'Profile ID is required'),
  type: z.string().optional(),
  tone: z.string().optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  generateContentSchema
};
