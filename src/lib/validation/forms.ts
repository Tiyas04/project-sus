import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export const studentBodyUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  affiliation: z.string().trim().min(2, "Enter batch or cell role (e.g., ECE '27 · Media)."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const accessRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  affiliation: z.string().trim().min(2, "Enter your batch or cell (e.g., ECE '27 · Editorial)."),
  password: z.string().min(8, "Choose a password of at least 8 characters."),
  requestNote: z.string().trim().max(300).optional(),
});

export const SUBMISSION_TYPES = [
  "achievement_nomination",
  "campus_story",
  "department_news",
  "report",
] as const;

export const unverifiedSubmissionSchema = z.object({
  submissionType: z.enum(SUBMISSION_TYPES),
  category: z.string().trim().min(2, "Select a category."),
  newsType: z.string().trim().optional(),
  title: z.string().trim().min(4, "Title must be at least 4 characters."),
  dek: z.string().trim().min(10, "Add a short summary (10+ characters)."),
  body: z.string().trim().min(25, "Please write at least 25 characters of details."),
  pullQuote: z.string().trim().optional(),
  recipientOrSubject: z.string().trim().optional(),
  submitterName: z.string().trim().min(2, "Please provide your name."),
  submitterContact: z.string().trim().email("Please provide a valid contact email."),
  submitterAffiliation: z.string().trim().min(2, "Enter your batch, lab, or affiliation."),
  attachmentUrl: z.string().trim().optional(),
  consentChecked: z.literal(true, {
    error: "Please confirm accuracy and editorial verification consent.",
  }),
});

export const submissionReviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reviewerNote: z.string().trim().max(500).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please add a subject."),
  message: z.string().trim().min(15, "Please write a message (at least 15 characters)."),
});

// CMS Resource Schemas
export const cmsEventSchema = z.object({
  title: z.string().trim().min(3),
  eventDate: z.string().trim().min(3),
  location: z.string().trim().min(2),
  category: z.enum(["Workshop", "Talk", "Hackathon", "Community"]),
  description: z.string().trim().min(10),
  highlights: z.array(z.string().trim()).default([]),
  image: z.string().trim().min(1).default("/images/story-hardware-hack.svg"),
  status: z.enum(["Upcoming", "Recap"]).default("Upcoming"),
});

export const cmsIssueSchema = z.object({
  issueNumber: z.string().trim().min(2),
  volume: z.string().trim().default("Vol. 01"),
  title: z.string().trim().min(3),
  subtitle: z.string().trim().min(10),
  theme: z.string().trim().min(3),
  publishedDate: z.string().trim().min(3),
  seasonLabel: z.string().trim().min(2),
  pageCount: z.coerce.number().int().min(1).max(100).default(8),
  pdfUrl: z.string().trim().min(1),
  coverImage: z.string().trim().min(1).default("/images/cover-issue-02.svg"),
  editorsNote: z.string().trim().min(10),
  editorName: z.string().trim().min(2),
  highlights: z.array(z.string().trim()).default([]),
});

export const cmsPersonSchema = z.object({
  name: z.string().trim().min(2),
  role: z.string().trim().min(2),
  category: z.enum(["Faculty", "Alumni", "ECE-RNC Member", "Student"]),
  batchOrLab: z.string().trim().min(2),
  bio: z.string().trim().min(10),
  works: z.array(z.string().trim()).default([]),
  quote: z.string().trim().min(5),
  photoUrl: z.string().trim().optional(),
  initials: z.string().trim().min(1).max(4),
  avatarColor: z.string().trim().default("#1E6F68"),
});

export const cmsLabSchema = z.object({
  code: z.string().trim().min(2),
  name: z.string().trim().min(3),
  leadFaculty: z.string().trim().min(2),
  focusAreas: z.array(z.string().trim()).default([]),
  equipment: z.array(z.string().trim()).default([]),
  summary: z.string().trim().min(10),
  recentWork: z.string().trim().min(5),
});

export const cmsGallerySchema = z.object({
  frameCode: z.string().trim().min(2).default("07A"),
  title: z.string().trim().min(2),
  caption: z.string().trim().min(5),
  photographer: z.string().trim().min(2),
  dateLabel: z.string().trim().min(2),
  location: z.string().trim().min(2),
  exposure: z.string().trim().default("35mm Film Scan"),
  category: z.string().trim().min(2),
  imageUrl: z.string().trim().min(1),
  alt: z.string().trim().min(4),
  aspect: z.enum(["wide", "tall", "square"]).default("wide"),
});

export const cmsCampusSchema = z.object({
  title: z.string().trim().min(4),
  dek: z.string().trim().min(10),
  zoneId: z.enum(["floor2", "whiteboard", "canteen", "department"]).default("department"),
  category: z.enum(["Campus Life", "Department", "Hostel & Labs", "Culture"]),
  authorName: z.string().trim().min(2),
  authorRole: z.string().trim().min(2),
  publishedDate: z.string().trim().min(2),
  heroImage: z.string().trim().default("/images/gallery-campus-dawn.svg"),
  heroCredit: z.string().trim().default("ECE-RNC"),
  heroAlt: z.string().trim().default("Campus story illustration"),
  pullQuote: z.string().trim().optional(),
  tags: z.array(z.string().trim()).default([]),
  body: z.array(z.string().trim().min(1)).min(1),
});

export const cmsNewsSchema = z.object({
  code: z.string().trim().min(2),
  title: z.string().trim().min(4),
  category: z.enum(["Department", "Research", "Academic", "Alumni & Careers", "Lab Notice"]),
  newsType: z.string().trim().default("Department Dispatch"),
  dateLabel: z.string().trim().min(2),
  authorOrSource: z.string().trim().min(2),
  summary: z.string().trim().min(10),
  body: z.array(z.string().trim().min(1)).min(1),
  tags: z.array(z.string().trim()).default([]),
});

export const cmsAchievementSchema = z.object({
  title: z.string().trim().min(3),
  recipient: z.string().trim().min(2),
  category: z.enum(["Research", "Competition", "Hardware", "Community"]),
  dateLabel: z.string().trim().min(2),
  summary: z.string().trim().min(10),
  tag: z.string().trim().min(2),
});

export const cmsLeadershipSchema = z.object({
  stamp: z.string().trim().min(2),
  roleTitle: z.string().trim().min(2),
  personName: z.string().trim().min(2),
  designation: z.string().trim().min(2),
  initials: z.string().trim().min(1).max(4).default("EC"),
  accentColor: z.string().trim().default("#1E6F68"),
  headline: z.string().trim().min(4),
  message: z.string().trim().min(10),
  signoff: z.string().trim().min(2),
  sortOrder: z.coerce.number().int().default(10),
});
