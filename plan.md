# ECE-RNC Website Plan

## 1. Project overview

**Project:** ECE-RNC --- a student-run editorial and community platform
associated with the Electronics and Communication Engineering (ECE)
Department at NIT Rourkela.

**Repository:** `ece-rnc-website`\
**Domain:** An official NIT Rourkela subdomain, subject to institutional
approval.\
**Brand assets:** Official ECE department logo paired with an ECE-RNC
wordmark. Do not modify the official logo without approval.\
**Newsletter name:** Keep configurable until the team finalizes a name.

### Core idea

Build a casual, student-friendly website with the personality of a
**campus magazine**: warm, creative, editorial, and a little retro. It
should feel like something students want to browse and contribute
to---not a formal institutional portal or a traditional newspaper.

The magazine can cover ECE life broadly: student stories, research
explained accessibly, interviews, events, achievements, alumni
experiences, creative work, and lighter campus moments. Departmental
accuracy and respectful editorial review still matter, but the tone
should be approachable and lively.

## 2. Product principles

-   **Magazine first:** Prioritize features, profiles, interviews, photo
    stories, explainers, columns, and creative contributions over a
    rigid news-page format.
-   **Student-friendly:** Use clear language, lively headlines, short
    sections, pull quotes, and visual storytelling.
-   **Editorial, not corporate:** Let the design feel like a
    thoughtfully made print magazine brought online.
-   **Reliable and inclusive:** Fact-check claims, respect privacy,
    obtain permissions, and provide accessible digital content.
-   **Easy to maintain:** Student editors should be able to publish and
    archive content without editing code.
-   **Flexible identity:** Keep the magazine title, issue numbering,
    colors, and recurring sections configurable.

## 3. Visual identity

### Art direction

A **retro campus magazine** look: warm paper tones, red/orange accents,
expressive headlines, playful editorial labels, and image-led layouts.
Use visual texture sparingly so the site remains readable and fast.

Suggested palette:

  Token        Color       Use
  ------------ ----------- ---------------------------------
  Paper        `#FFF4E6`   Main background
  Paper deep   `#F2E2CF`   Cards and alternate sections
  Ink          `#2A1B18`   Main text
  Red          `#B8322A`   Primary accent
  Dark red     `#7E211E`   Hover states and strong accents
  Orange       `#E66A2C`   Highlights and labels
  Rust         `#C65336`   Secondary accent
  Muted        `#765F55`   Supporting text
  Rule         `#D9BFAE`   Borders and dividers
  Warm white   `#FFFCF7`   Content surfaces

### Typography

Use expressive display type for headlines and a highly readable
sans-serif for body text. Possible pairings:

-   **Headlines:** DM Serif Display or Bree Serif
-   **Body/UI:** Inter or DM Sans
-   **Small labels/issue metadata:** IBM Plex Mono

Use fonts with appropriate web licenses and provide sensible system
fallbacks.

### Design motifs

-   Editorial grids, oversized issue titles, bylines, dates, section
    labels, and pull quotes
-   Image-led feature cards and photo essays
-   Small retro details such as issue stamps, paper-like surfaces, and
    subtle grain
-   A flexible mix of clean layouts and playful accent treatments
-   Responsive layouts that work just as well on mobile
-   Respectful use of department branding; the magazine identity should
    complement, not impersonate, official NIT Rourkela communications

## 4. Website structure

### Public routes

-   `/` --- Homepage
-   `/magazine` --- Magazine issues/archive
-   `/magazine/[issue]` --- Individual issue landing page
-   `/stories/[slug]` --- Individual article or feature
-   `/topics/[slug]` --- Topic/section archive
-   `/campus` --- Campus life and student community
-   `/research` --- Research stories and accessible explainers
-   `/people` --- Student, faculty, and alumni profiles
-   `/events` --- Events and recaps
-   `/achievements` --- Student, faculty, and departmental achievements
-   `/gallery` --- Photo stories and event galleries
-   `/contribute` --- Submission guidelines and contribution form
-   `/about` --- About ECE-RNC and the magazine
-   `/contact` --- Contact/editorial team
-   `/admin/login` --- Editorial sign-in
-   `/admin` --- Protected editorial dashboard

Keep routes modular so sections can be added or renamed as the
publication evolves.

## 5. Magazine format and editorial approach

### Editorial format

Each issue should feel like a **casual magazine**, not a newspaper.
Avoid a fixed "front page / local news / world news" structure. Instead,
use a flexible collection of stories with a strong cover feature, varied
lengths, and visual rhythm.

A typical issue may contain **7--10 designed pages** in its PDF edition,
while the online version should be readable as individual articles and
as a guided issue experience. The page count is a target, not a rule
that forces filler content.

Possible recurring departments:

-   **Cover story:** A compelling profile, student experience, research
    feature, or theme
-   **The people:** Student, faculty, lab, or alumni interviews
-   **ECE, explained:** Friendly explainers of concepts, projects, and
    research
-   **Around campus:** Events, clubs, student life, and photo stories
-   **Made in ECE:** Projects, prototypes, creative work, and lab
    highlights
-   **Then & now:** Alumni stories, department memories, and campus
    history
-   **Small wins:** Achievements, milestones, and community shout-outs
-   **Open page:** Student submissions, illustrations, opinion columns,
    or short creative pieces

Sections can change from issue to issue. The editor should be able to
feature, reorder, rename, or omit sections.

### Online issue experience

-   Issue cover with title, issue number/date, and a short editor's note
-   Visual table of contents or story grid
-   Article pages with author, section, reading time, hero image, and
    related stories
-   Optional "read this issue" sequence for a magazine-like flow
-   A downloadable PDF when available, without making PDF the only
    accessible format
-   Archive filters by issue, topic, author, and year

### Editorial workflow

Suggested statuses:

`Draft → Submitted for review → In editing → Approved → Scheduled → Published`

Editors should be able to request revisions, leave internal notes,
schedule stories, and unpublish or archive content when needed.
Establish a clear correction process for published factual errors.

## 6. Homepage blueprint

1.  **Magazine masthead:** ECE-RNC identity, navigation, current issue,
    and a compact menu.
2.  **Cover feature:** Large editorial image, expressive headline, short
    dek, author, and issue label.
3.  **This issue:** A curated set of stories with varied card sizes and
    clear section labels.
4.  **Fresh from the department:** Recent research, events,
    announcements, or achievements presented with magazine-style
    storytelling.
5.  **People and perspectives:** Interview, alumni profile, student
    voice, or faculty feature.
6.  **Visual break:** Photo essay, gallery, or a short campus moment.
7.  **From the community:** Selected submissions and a clear
    contribution invitation.
8.  **Archive and footer:** Past issues, about, contact, social links,
    and submission guidance.

The homepage should prioritize the current issue and editorial features,
while still making department updates easy to find.

## 7. Content types and data model

Use a CMS-style content model so editors can create different kinds of
magazine content without custom development each time.

### Core content types

-   **Issue:** title, slug, issue number, date, cover image, editor's
    note, theme, featured stories, optional PDF, publication status
-   **Story:** title, slug, dek/summary, body, hero image,
    author/byline, section, tags, issue, reading time, publish date,
    status
-   **Person/profile:** display name, role/affiliation, bio, approved
    photo, interview/story links, consent status where relevant
-   **Event:** title, date, location, description, images, recap link,
    status
-   **Gallery/photo story:** title, caption, image set, photographer
    credits, alt text, permissions
-   **Submission:** contributor contact, proposed title, content or
    attachment, consent, review status
-   **Site settings:** logo, magazine title, navigation, social links,
    footer details

### Editorial fields

Include image credits, alt text, source links, fact-check/review notes,
and publication dates where applicable. Keep private contributor contact
details out of public pages.

## 8. Frontend architecture

### Recommended stack

-   **Next.js App Router** with TypeScript
-   **Tailwind CSS** for styling
-   **shadcn/ui** for accessible interface primitives where useful
-   **Lucide** icons
-   **Supabase** for PostgreSQL, authentication, and image/file storage
-   **React Hook Form + Zod** for validated forms
-   Optional **Tiptap** rich-text editor for structured article
    authoring
-   Optional **PDF.js** for an in-browser PDF reader, if a PDF edition
    is offered

Prefer server-rendered pages and Server Components by default. Add
client-side interactivity only where it improves the experience.

### Suggested folder structure

``` text
ece-rnc-website/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── magazine/
│   │   ├── stories/[slug]/
│   │   ├── topics/[slug]/
│   │   ├── people/
│   │   ├── research/
│   │   ├── events/
│   │   ├── achievements/
│   │   ├── gallery/
│   │   ├── contribute/
│   │   ├── about/
│   │   └── contact/
│   ├── admin/
│   │   ├── login/
│   │   └── (protected)/
│   ├── api/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── layout/
│   ├── magazine/
│   ├── stories/
│   ├── people/
│   ├── forms/
│   └── ui/
├── lib/
│   ├── supabase/
│   ├── validation/
│   ├── permissions/
│   └── utils/
├── types/
├── public/
│   ├── images/
│   ├── fonts/
│   └── brand/
├── supabase/
│   └── migrations/
└── README.md
```

### Reusable components

-   `SiteHeader`, `SiteFooter`, `MobileNav`
-   `MagazineMasthead`, `IssueBadge`, `SectionLabel`
-   `CoverFeature`, `StoryCard`, `StoryGrid`, `StoryHero`
-   `Byline`, `ReadingTime`, `PullQuote`, `RelatedStories`
-   `IssueCover`, `IssueContents`, `IssueArchive`
-   `PhotoEssay`, `GalleryGrid`
-   `ContributionForm`, `ContactForm`
-   Admin components for editorial status, scheduling, and review

## 9. Backend and editorial admin

### Backend services

Use Supabase for:

-   PostgreSQL database
-   Authentication for editors and administrators
-   Storage for approved images, cover art, and optional PDFs
-   Row Level Security (RLS) for access control

Keep privileged service keys server-side only. Never expose them in
browser code.

### Roles

-   **Reader:** Public access to published content
-   **Contributor:** Submit content and view submission status if that
    feature is enabled
-   **Writer:** Create and edit own drafts
-   **Editor:** Review, edit, schedule, publish, and archive stories
-   **Administrator:** Manage users, settings, roles, and site
    configuration

Use least-privilege permissions and require authenticated, authorized
access for all editorial actions.

### Admin dashboard modules

-   Overview of drafts, submissions, scheduled stories, and recent
    activity
-   Story editor with preview
-   Issue builder for selecting and ordering stories
-   Media library with credits and alt-text fields
-   Submission review queue
-   Event and gallery management
-   User/role management for authorized administrators
-   Site settings and navigation controls

## 10. Security, privacy, and governance

-   Enable RLS for tables containing non-public or editorial data.
-   Validate and sanitize user-submitted content and uploaded files.
-   Apply file size/type limits and protect upload endpoints.
-   Keep secrets and service credentials on the server.
-   Collect only the personal information needed for submissions.
-   Obtain consent before publishing identifiable photos, interviews, or
    personal stories where required.
-   Do not publish private email addresses, phone numbers, or student
    records without explicit permission.
-   Establish editorial review and correction procedures.
-   Confirm permission to use department logos, photographs, and
    institutional hosting.
-   Clearly distinguish student-magazine content from official
    institutional notices.

## 11. Accessibility, SEO, and performance

### Accessibility

-   Semantic headings and landmarks
-   Keyboard-accessible navigation and controls
-   Visible focus states
-   Sufficient contrast despite the warm palette
-   Descriptive alt text and image credits
-   Captions or transcripts for media where applicable
-   Reduced-motion support
-   Accessible article content independent of PDF downloads

### SEO and sharing

-   Unique page titles and descriptions
-   Open Graph images for issues and stories
-   Canonical URLs and sitemap
-   Structured metadata for articles where appropriate
-   Clean, readable URLs
-   Social sharing previews that use approved images

### Performance

-   Optimize and responsively serve images
-   Lazy-load below-the-fold media
-   Avoid heavy animation and excessive texture
-   Use caching and static rendering where appropriate
-   Monitor Core Web Vitals and broken links

## 12. Development roadmap

### Phase 1 --- Foundation

-   Confirm the publication name, visual identity, and content ownership
-   Set up repository, Next.js, TypeScript, Tailwind, and deployment
-   Build shared layout, navigation, typography, and design tokens
-   Create homepage and responsive story templates

### Phase 2 --- Publishing

-   Implement database schema and Supabase authentication
-   Build story editor, issue builder, media library, and review
    workflow
-   Add magazine archive, issue pages, article pages, and
    search/filtering
-   Add optional PDF upload and download

### Phase 3 --- Community

-   Add contribution form and editorial review queue
-   Add profiles, events, galleries, achievements, and research stories
-   Add author pages and topic archives
-   Add analytics with privacy-conscious settings

### Phase 4 --- Polish and launch

-   Accessibility, mobile, and browser testing
-   Security and permission review
-   Content proofreading and image-rights checks
-   Confirm institutional branding/domain approval
-   Train student editors and document publishing procedures

## 13. MVP launch checklist

-   [ ] Homepage with a featured cover story and current issue
-   [ ] Magazine archive and individual issue pages
-   [ ] Story pages with byline, section, images, and related stories
-   [ ] Admin login and role-protected publishing workflow
-   [ ] Contribution/contact forms with spam protection
-   [ ] Responsive, accessible navigation and layouts
-   [ ] Image credits, alt text, and privacy checks
-   [ ] SEO metadata and social previews
-   [ ] Approved logo and domain/hosting arrangements
-   [ ] Editorial process documented for future student teams

## 14. Immediate next steps

1.  Decide the magazine name and whether the first issue has a theme.
2.  Select a small set of recurring sections, while keeping them
    flexible.
3.  Collect approved logo files, a suitable ECE lab/research photograph,
    and sample stories.
4.  Sketch the homepage and an issue page before building the admin
    system.
5.  Confirm who can submit, edit, approve, and publish content.
6.  Build the public magazine experience first, then add the editorial
    dashboard.
