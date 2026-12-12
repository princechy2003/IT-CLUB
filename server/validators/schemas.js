import { z } from 'zod';

const trimmed = (max) => z.string().trim().max(max);

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[a-zA-Z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z.object({
  name: trimmed(120).min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: passwordSchema,
  phone: trimmed(30).optional().or(z.literal('')),
  college: trimmed(160).optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: trimmed(120).min(2).optional(),
  phone: trimmed(30).optional(),
  college: trimmed(160).optional(),
  avatar_url: trimmed(500).optional(),
  opt_in_directory: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
});

const dateLike = z
  .string()
  .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid date')
  .transform((v) => new Date(v));

export const eventSchema = z.object({
  title: trimmed(180).min(3, 'Title is required'),
  summary: trimmed(300).optional().or(z.literal('')),
  description: z.string().max(20000).optional().or(z.literal('')),
  category: z
    .enum(['workshop', 'hackathon', 'seminar', 'competition', 'meetup', 'bootcamp', 'other'])
    .default('workshop'),
  cover_url: trimmed(500).optional().or(z.literal('')),
  start_at: dateLike,
  end_at: dateLike.optional().nullable(),
  venue: trimmed(200).optional().or(z.literal('')),
  mode: z.enum(['offline', 'online', 'hybrid']).default('offline'),
  registration_url: trimmed(500).optional().or(z.literal('')),
  capacity: z.coerce.number().int().min(1).max(100000).optional().nullable(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  tags: z.array(z.string().trim().max(40)).max(10).default([]),
});

export const eventUpdateSchema = eventSchema.partial();

const prizeSchema = z.object({
  place: trimmed(60).min(1),
  title: trimmed(120).min(1),
  reward: trimmed(120).optional().default(''),
  perks: z.array(z.string().trim().max(120)).max(8).optional().default([]),
});

const timelineSchema = z.object({
  title: trimmed(120).min(1),
  description: trimmed(400).optional().default(''),
  date: dateLike.optional().nullable(),
  status: z.enum(['upcoming', 'active', 'done']).optional().default('upcoming'),
});

const trackSchema = z.object({
  name: trimmed(120).min(1),
  description: trimmed(400).optional().default(''),
});

const faqSchema = z.object({
  question: trimmed(240).min(1),
  answer: trimmed(1500).min(1),
});

const sponsorSchema = z.object({
  name: trimmed(120).min(1),
  logo_url: trimmed(500).optional().default(''),
  url: trimmed(500).optional().default(''),
  tier: z.enum(['title', 'platinum', 'gold', 'silver', 'partner']).optional().default('partner'),
});

export const hackathonSchema = z.object({
  name: trimmed(180).min(3, 'Event name is required'),
  tagline: trimmed(240).optional().or(z.literal('')),
  description: z.string().max(30000).optional().or(z.literal('')),
  theme: trimmed(160).optional().or(z.literal('')),
  edition: trimmed(60).optional().or(z.literal('')),
  year: z.coerce.number().int().min(2020).max(2100).optional().nullable(),
  start_at: dateLike,
  end_at: dateLike.optional().nullable(),
  registration_opens_at: dateLike.optional().nullable(),
  registration_deadline: dateLike.optional().nullable(),
  submission_deadline: dateLike.optional().nullable(),
  venue: trimmed(200).optional().or(z.literal('')),
  mode: z.enum(['offline', 'online', 'hybrid']).default('offline'),
  hero_url: trimmed(500).optional().or(z.literal('')),
  prize_pool: trimmed(120).optional().or(z.literal('')),
  prizes: z.array(prizeSchema).max(10).default([]),
  timeline: z.array(timelineSchema).max(20).default([]),
  tracks: z.array(trackSchema).max(12).default([]),
  rules: z.array(z.string().trim().max(600)).max(30).default([]),
  faqs: z.array(faqSchema).max(20).default([]),
  sponsors: z.array(sponsorSchema).max(20).default([]),
  min_team_size: z.coerce.number().int().min(1).max(10).default(2),
  max_team_size: z.coerce.number().int().min(1).max(10).default(4),
  registration_fee: z.coerce.number().int().min(0).max(1000000).default(0),
  registration_open: z.boolean().default(true),
  status: z.enum(['draft', 'live', 'completed']).default('draft'),
  contact_email: z.string().trim().email().optional().or(z.literal('')),
  contact_phone: trimmed(30).optional().or(z.literal('')),
});

export const hackathonUpdateSchema = hackathonSchema.partial();

export const teamCreateSchema = z.object({
  name: trimmed(120).min(3, 'Team name must be at least 3 characters'),
  track: trimmed(120).min(1, 'Pick a track'),
  hackathon_id: z.coerce.number().int().positive().optional(),
  members: z
    .array(
      z.object({
        name: trimmed(120).min(2, 'Member name is required'),
        email: z.string().trim().toLowerCase().email('Member email is invalid'),
        phone: trimmed(30).optional().or(z.literal('')),
        college: trimmed(160).optional().or(z.literal('')),
      })
    )
    .max(9)
    .default([]),
});

export const teamUpdateSchema = z.object({
  name: trimmed(120).min(3).optional(),
  track: trimmed(120).min(1).optional(),
});

export const teamStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'disqualified']),
  rejection_reason: trimmed(300).optional(),
  table_no: trimmed(20).optional(),
});

export const joinTeamSchema = z.object({
  invite_code: trimmed(8).min(4, 'Enter the team invite code'),
});

export const addMemberSchema = z.object({
  name: trimmed(120).min(2, 'Member name is required'),
  email: z.string().trim().toLowerCase().email('Member email is invalid'),
  phone: trimmed(30).optional().or(z.literal('')),
  college: trimmed(160).optional().or(z.literal('')),
});

export const submissionSchema = z.object({
  project_name: trimmed(180).min(2, 'Project name is required'),
  tagline: trimmed(240).optional().or(z.literal('')),
  description: z.string().max(20000).min(20, 'Describe your project in at least 20 characters'),
  problem_statement: z.string().max(10000).optional().or(z.literal('')),
  tech_stack: z.array(z.string().trim().max(40)).max(20).default([]),
  repo_url: z.string().trim().url('Repository URL must be a valid URL').optional().or(z.literal('')),
  demo_url: z.string().trim().url('Demo URL must be a valid URL').optional().or(z.literal('')),
  video_url: z.string().trim().url('Video URL must be a valid URL').optional().or(z.literal('')),
  ppt_url: z.string().trim().url('PPT URL must be a valid URL').optional().or(z.literal('')),
  screenshot_url: trimmed(1000).optional().or(z.literal('')),
});

export const scoreSchema = z
  .object({
    innovation: z.coerce.number().int().min(0).max(10),
    technical: z.coerce.number().int().min(0).max(10),
    design: z.coerce.number().int().min(0).max(10),
    impact: z.coerce.number().int().min(0).max(10),
    presentation: z.coerce.number().int().min(0).max(10),
    feedback: z.string().max(4000).optional().or(z.literal('')),
  })
  .strict();

export const judgeCreateSchema = z.object({
  name: trimmed(120).min(2, 'Judge name is required'),
  email: z.string().trim().toLowerCase().email('Judge email is invalid'),
  password: passwordSchema,
  hackathon_id: z.coerce.number().int().positive(),
  expertise: trimmed(200).optional().or(z.literal('')),
  organization: trimmed(160).optional().or(z.literal('')),
  bio: z.string().max(3000).optional().or(z.literal('')),
});

export const announcementSchema = z.object({
  title: trimmed(200).min(3, 'Title is required'),
  body: z.string().trim().min(5, 'Body is required').max(8000),
  category: z.enum(['general', 'hackathon', 'deadline', 'result', 'event']).default('general'),
  hackathon_id: z.coerce.number().int().positive().optional().nullable(),
  is_pinned: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const contactSchema = z.object({
  name: trimmed(120).min(2, 'Your name is required'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  subject: trimmed(200).min(3, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
});

export const replyContactSchema = z.object({
  reply_message: z.string().trim().min(2, 'Reply message is required').max(5000),
});

export const feedbackSchema = z.object({
  q1: trimmed(40).optional().or(z.literal('')),
  q2: z.string().trim().min(2, 'Please tell us a little more').max(4000),
  page: trimmed(300).optional().or(z.literal('')),
});

export const eventRegistrationSchema = z.object({
  name: trimmed(120).min(2, 'Your name is required'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  phone: trimmed(30).optional().or(z.literal('')),
  college: trimmed(160).optional().or(z.literal('')),
});

export const newsletterSendSchema = z.object({
  subject: trimmed(160).min(3, 'Subject is required'),
  message: z.string().trim().min(20, 'Write at least 20 characters').max(20000),
  testEmail: z.string().trim().toLowerCase().email('Enter a valid email').optional().or(z.literal('')),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: passwordSchema,
});

export const settingSchema = z.object({
  club_name: trimmed(160).optional(),
  tagline: trimmed(200).optional(),
  about: z.string().max(20000).optional(),
  mission: z.string().max(5000).optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  phone: trimmed(30).optional(),
  address: trimmed(240).optional(),
  socials: z
    .object({
      facebook: trimmed(300).optional(),
      instagram: trimmed(300).optional(),
      github: trimmed(300).optional(),
      linkedin: trimmed(300).optional(),
      tiktok: trimmed(300).optional(),
      youtube: trimmed(300).optional(),
    })
    .partial()
    .optional(),
  stats: z
    .array(z.object({ label: trimmed(60), value: trimmed(30) }))
    .max(8)
    .optional(),
  // These come back as NULL from MySQL for an empty value, so null must be allowed.
  hero_image: z.string().max(500).optional().nullable(),
  hero_title: trimmed(200).optional().or(z.literal('')).nullable(),
  hero_subtitle: z.string().max(600).optional().or(z.literal('')).nullable(),
  achievers: z
    .array(
      z.object({
        name: trimmed(120),
        program: trimmed(120).optional().or(z.literal('')),
        achievement: trimmed(240).optional().or(z.literal('')),
        year: trimmed(20).optional().or(z.literal('')),
        photo_url: trimmed(500).optional().or(z.literal('')),
        visible: z.boolean().optional(),
      })
    )
    .max(12)
    .optional(),
  moments: z
    .array(
      z.object({
        title: trimmed(160),
        caption: trimmed(240).optional().or(z.literal('')),
        image_url: trimmed(500).optional().or(z.literal('')),
        date: trimmed(40).optional().or(z.literal('')),
        visible: z.boolean().optional(),
      })
    )
    .max(12)
    .optional(),
  wings: z
    .array(
      z.object({
        name: trimmed(120),
        label: trimmed(60).optional().or(z.literal('')),
        description: trimmed(400).optional().or(z.literal('')),
        href: trimmed(300).optional().or(z.literal('')),
        tone: z.enum(['green', 'navy', 'coral', 'crimson', 'violet', 'amber']).optional(),
        logo: z.enum(['forest', 'midnight', 'royal', 'crimson', 'teal', 'mono']).optional(),
        image_url: trimmed(500).optional().or(z.literal('')),
        visible: z.boolean().optional(),
      })
    )
    .max(8)
    .optional(),
  team: z
    .array(
      z.object({
        name: trimmed(120),
        role: trimmed(80).optional().or(z.literal('')),
        department: trimmed(120).optional().or(z.literal('')),
        bio: trimmed(240).optional().or(z.literal('')),
        photo_url: trimmed(500).optional().or(z.literal('')),
        instagram: trimmed(300).optional().or(z.literal('')),
        github: trimmed(300).optional().or(z.literal('')),
        linkedin: trimmed(300).optional().or(z.literal('')),
        visible: z.boolean().optional(),
      })
    )
    .max(24)
    .optional(),
  projects: z
    .array(
      z.object({
        title: trimmed(140),
        summary: trimmed(240).optional().or(z.literal('')),
        description: z.string().max(600).optional().or(z.literal('')),
        team: trimmed(160).optional().or(z.literal('')),
        year: trimmed(20).optional().or(z.literal('')),
        stack: z.array(trimmed(40)).max(10).optional(),
        repo_url: trimmed(300).optional().or(z.literal('')),
        demo_url: trimmed(300).optional().or(z.literal('')),
        cover_url: trimmed(500).optional().or(z.literal('')),
        visible: z.boolean().optional(),
      })
    )
    .max(24)
    .optional(),
  packages: z
    .array(
      z.object({
        tier: trimmed(80),
        price: trimmed(40).optional().or(z.literal('')),
        deadline: trimmed(80).optional().or(z.literal('')),
        contact: trimmed(120).optional().or(z.literal('')),
        note: trimmed(240).optional().or(z.literal('')),
        benefits: z.array(trimmed(160)).max(12).optional(),
        visible: z.boolean().optional(),
      })
    )
    .max(8)
    .optional(),
});
