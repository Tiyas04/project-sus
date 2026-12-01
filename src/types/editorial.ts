export type EditorialStatus =
  | "Unreviewed draft"
  | "Approved"
  | "Rejected"
  | "In editing"
  | "Scheduled"
  | "Published";

export type NewsletterSection =
  | "Cover story"
  | "The people"
  | "ECE, explained"
  | "Around campus"
  | "Made in ECE"
  | "Then & now"
  | "Small wins"
  | "Open page";

export interface IssueEdition {
  id?: string;
  slug: string;
  issueNumber: string;
  volume: string;
  title: string;
  subtitle: string;
  theme: string;
  publishedDate: string;
  seasonLabel: string;
  pageCount: number;
  pdfUrl: string;
  pdfFileSize: string;
  coverImage: string;
  coverAccent: string;
  editorsNote: string;
  editorName: string;
  featuredStorySlugs: string[];
  highlights: string[];
  status: EditorialStatus;
}

export interface Story {
  slug: string;
  title: string;
  dek: string;
  section: NewsletterSection;
  topicSlug: string;
  issueSlug: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  readingTime: string;
  heroImage: string;
  heroCredit: string;
  heroAlt: string;
  pullQuote?: string;
  tags: string[];
  featured?: boolean;
  isLabResearch?: boolean;
  labId?: string;
  body: string[];
  status: EditorialStatus;
}

export interface PersonProfile {
  id: string;
  name: string;
  role: string;
  category: "Faculty" | "Alumni" | "Student" | "ECE-RNC Member";
  batchOrLab: string;
  bio: string;
  works?: string[];
  quote: string;
  photoUrl?: string;
  avatarColor: string;
  initials: string;
  consentVerified: boolean;
}

export interface DepartmentLab {
  id: string;
  code: string;
  name: string;
  leadFaculty: string;
  focusAreas: string[];
  equipment: string[];
  summary: string;
  recentWork: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  category: "Workshop" | "Talk" | "Hackathon" | "Community";
  description: string;
  highlights: string[];
  image: string;
  recapStorySlug?: string;
  status: "Upcoming" | "Recap";
}

export interface AchievementItem {
  id: string;
  title: string;
  recipient: string;
  category: "Research" | "Competition" | "Hardware" | "Community";
  date: string;
  summary: string;
  tag: string;
}

export interface GalleryItem {
  id: string;
  frameCode: string;
  title: string;
  caption: string;
  photographer: string;
  date: string;
  location: string;
  exposure: string;
  category: string;
  image: string;
  alt: string;
  aspect: "wide" | "tall" | "square";
}

export interface TopicInfo {
  slug: string;
  name: string;
  department: NewsletterSection;
  description: string;
  badgeColor: string;
}

export interface DepartmentNewsItem {
  id: string;
  slug: string;
  code: string;
  title: string;
  category: "Department" | "Research" | "Academic" | "Alumni & Careers" | "Lab Notice";
  date: string;
  authorOrSource: string;
  readTime: string;
  summary: string;
  body: string[];
  tags: string[];
}

export interface LeadershipMessage {
  id: string;
  stamp: string;
  roleTitle: string;
  personName: string;
  designation: string;
  initials: string;
  accentColor: string;
  headline: string;
  message: string;
  signoff: string;
}

export interface CampusStory {
  id: string;
  slug: string;
  title: string;
  dek: string;
  zoneId: "floor2" | "whiteboard" | "canteen" | "department";
  category: "Campus Life" | "Department" | "Hostel & Labs" | "Culture";
  authorName: string;
  authorRole: string;
  publishedDate: string;
  readingTime: string;
  heroImage: string;
  heroCredit: string;
  heroAlt: string;
  pullQuote?: string;
  tags: string[];
  body: string[];
}

export interface UnverifiedSubmission {
  id: string;
  submissionType: "achievement_nomination" | "campus_story" | "department_news" | "report";
  category: string;
  newsType?: string;
  title: string;
  dek: string;
  body: string;
  pullQuote?: string;
  recipientOrSubject?: string;
  submitterName: string;
  submitterContact: string;
  submitterAffiliation: string;
  attachmentUrl?: string;
  status: "Unverified" | "Approved" | "Rejected";
  reviewerNote?: string;
  reviewedBy?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface EditorialUser {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  role: "admin" | "student_body";
  authProvider?: string;
  approvalStatus: "pending" | "approved" | "rejected";
  requestNote?: string;
  isActive: boolean;
  createdAt: string;
}
