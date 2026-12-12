import { z } from 'zod';

export const emailSchema = z.string().trim().min(1, 'Email is required').email('Enter a valid email');

export const passwordSchema = z
  .string()
  .min(8, 'At least 8 characters')
  .regex(/[a-zA-Z]/, 'Include a letter')
  .regex(/[0-9]/, 'Include a number');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Tell us your name'),
    email: emailSchema,
    college: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required'),
  email: emailSchema,
  subject: z.string().trim().min(3, 'Add a short subject'),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters)'),
});

export const memberSchema = z.object({
  name: z.string().trim().min(2, 'Member name is required'),
  email: emailSchema,
  phone: z.string().trim().optional(),
  college: z.string().trim().optional(),
});

export const teamSchema = (minSize = 2) =>
  z.object({
    name: z.string().trim().min(3, 'Team name needs at least 3 characters').max(120),
    track: z.string().min(1, 'Choose a track'),
    members: z
      .array(memberSchema)
      .min(Math.max(minSize - 1, 0), `Add at least ${Math.max(minSize - 1, 0)} teammate(s)`)
      .max(9),
  });

export const projectSchema = z.object({
  project_name: z.string().trim().min(2, 'Project name is required'),
  tagline: z.string().trim().max(240).optional(),
  description: z.string().trim().min(20, 'Describe your project in at least 20 characters'),
  problem_statement: z.string().trim().optional(),
  tech_stack: z.string().trim().optional(),
  repo_url: z.string().trim().url('Enter a valid URL').or(z.literal('')).optional(),
  demo_url: z.string().trim().url('Enter a valid URL').or(z.literal('')).optional(),
  video_url: z.string().trim().url('Enter a valid URL').or(z.literal('')).optional(),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  summary: z.string().trim().max(300).optional(),
  description: z.string().trim().optional(),
  category: z.string().min(1),
  start_at: z.string().min(1, 'Start date is required'),
  end_at: z.string().optional(),
  venue: z.string().trim().optional(),
  mode: z.string().min(1),
  registration_url: z.string().trim().url('Enter a valid URL').or(z.literal('')).optional(),
  capacity: z.coerce.number().int().min(1).optional().or(z.literal('')),
  status: z.enum(['draft', 'published', 'archived']),
  is_featured: z.boolean().optional(),
  tags: z.string().optional(),
});
