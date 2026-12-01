export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface SiteConfig {
  siteName: string;
  siteFullName: string;
  siteTagline: string;
  newsletterName: string;
  newsletterTagline: string;
  organizationName: string;
  departmentName: string;
  institutionName: string;
  disclaimer: string;
  contactEmail: string;
  socialLinks: {
    label: string;
    href: string;
    handle: string;
  }[];
  primaryNav: NavItem[];
  secondaryNav: NavItem[];
  editorialStatuses: readonly string[];
}

export const siteConfig: SiteConfig = {
  siteName: "ECE-RNC",
  siteFullName: "ECE Relations & Newsletter Cell · NIT Rourkela",
  siteTagline: "Student Body for Relations, Department Chronicles & Ec-ho Pulse",
  newsletterName: "Ec-ho Pulse",
  newsletterTagline: "The Official Newsletter from the Department of ECE",
  organizationName: "ECE-RNC",
  departmentName: "Department of Electronics & Communication Engineering",
  institutionName: "NIT Rourkela",
  disclaimer:
    "ECE-RNC is the student-run Relations & Newsletter Cell of the Department of ECE, NIT Rourkela, publishing Ec-ho Pulse. Student stories and newsletter features represent contributors' views and complement—not replace—official NIT Rourkela notices.",
  contactEmail: "editorial@ece-rnc.example.edu",
  socialLinks: [
    { label: "Instagram", href: "https://instagram.com", handle: "@ece.rnc.nitr" },
    { label: "LinkedIn", href: "https://linkedin.com", handle: "ECE-RNC NIT Rourkela" },
    { label: "GitHub", href: "https://github.com", handle: "ece-rnc" },
  ],
  primaryNav: [
    { label: "Dept. News", href: "/news", description: "Recent department announcements & updates" },
    { label: "Ec-ho Pulse", href: "/newsletter", description: "Departmental newsletter PDF editions" },
    { label: "Labs & Faculty", href: "/research", description: "Faculty works & research labs" },
    { label: "People", href: "/people", description: "Faculty, alumni, students & ECE-RNC members" },
    { label: "Campus", href: "/campus", description: "ECE corkboard & student life" },
    { label: "Achievements", href: "/achievements", description: "Student & faculty honors" },
    { label: "Events", href: "/events", description: "Workshops, talks & recaps" },
    { label: "Gallery", href: "/gallery", description: "35mm contact sheet & Polaroids" },
  ],
  secondaryNav: [
    { label: "Submit Draft", href: "/contribute" },
    { label: "About Us", href: "/#about-us" },
    { label: "Contact", href: "/contact" },
    { label: "Editorial Login", href: "/admin/login" },
    { label: "Editorial Studio", href: "/admin" },
  ],
  editorialStatuses: [
    "Unreviewed draft",
    "Approved",
    "Rejected",
    "In editing",
    "Scheduled",
    "Published",
  ] as const,
};
