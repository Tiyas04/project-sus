export type SheetResourceKey =
  | "issues"
  | "events"
  | "news"
  | "achievements"
  | "people"
  | "labs"
  | "gallery"
  | "campus"
  | "leadership";

export interface SheetTemplateSpec {
  resource: SheetResourceKey;
  label: string;
  headers: string[];
  sampleRow: Record<string, string | number>;
  notes: string;
}

export const SHEET_TEMPLATES: Record<SheetResourceKey, SheetTemplateSpec> = {
  issues: {
    resource: "issues",
    label: "Ec-ho Pulse Issues (PDF)",
    headers: [
      "issueNumber",
      "volume",
      "title",
      "subtitle",
      "theme",
      "publishedDate",
      "seasonLabel",
      "pageCount",
      "pdfUrl",
      "coverImage",
      "editorName",
      "editorsNote",
      "highlights",
    ],
    sampleRow: {
      issueNumber: "Issue 03",
      volume: "Vol. 01",
      title: "Silicon & Spectrum",
      subtitle: "Inside VLSI tapeouts, RF measurements, and student prototypes.",
      theme: "Mixed-Signal & Embedded Systems",
      publishedDate: "May 2026",
      seasonLabel: "Spring",
      pageCount: 8,
      pdfUrl: "/issues/ec-ho-pulse-issue-02.pdf",
      coverImage: "/images/cover-issue-02.svg",
      editorName: "Sreya Nayak · Editor-in-Chief",
      editorsNote: "Notes from our spring editorial sprint across ECE labs.",
      highlights: "65nm Tapeout Log;20 GHz VNA Lab Walkthrough",
    },
    notes: "Separate multiple highlights with semicolons (;).",
  },
  events: {
    resource: "events",
    label: "Events Schedule",
    headers: [
      "title",
      "eventDate",
      "location",
      "category",
      "description",
      "highlights",
      "image",
      "status",
    ],
    sampleRow: {
      title: "Analog Bench Soldering Jam",
      eventDate: "May 22, 2026 · 5:30 PM",
      location: "Analog Lab 2 · ECE Block",
      category: "Workshop",
      description: "Hands-on op-amp and 555 timer bench session for all batches.",
      highlights: "Oscilloscope Intro;Free Components Kit",
      image: "/images/story-hardware-hack.svg",
      status: "Upcoming",
    },
    notes:
      "category: Workshop | Talk | Hackathon | Community. status: Upcoming | Recap. Separate highlights with ;.",
  },
  news: {
    resource: "news",
    label: "Department News",
    headers: [
      "code",
      "title",
      "category",
      "newsType",
      "dateLabel",
      "authorOrSource",
      "summary",
      "body",
      "tags",
    ],
    sampleRow: {
      code: "NEWS-06 // LAB",
      title: "Mixed-Signal Bench Upgrades Open for Summer Projects",
      category: "Lab Notice",
      newsType: "Lab Announcement",
      dateLabel: "May 18, 2026",
      authorOrSource: "ECE Department Office",
      summary: "New logic analyzers and function generators installed in Lab 3.",
      body: "Students working on summer hardware projects can book bench slots.|Orientation runs every Monday at 4 PM.",
      tags: "Labs,Equipment,Summer",
    },
    notes:
      "category: Department | Research | Academic | Alumni & Careers | Lab Notice. Separate body paragraphs with | or newlines; tags with commas.",
  },
  achievements: {
    resource: "achievements",
    label: "Achievements",
    headers: ["title", "recipient", "category", "dateLabel", "summary", "tag"],
    sampleRow: {
      title: "Best Hardware Demo — Eastern Region",
      recipient: "Team PulseWave (ECE '27)",
      category: "Hardware",
      dateLabel: "May 2026",
      summary: "Designed an ultra-low-power LoRa biomedical telemetry node.",
      tag: "National Podium",
    },
    notes: "category: Research | Competition | Hardware | Community.",
  },
  people: {
    resource: "people",
    label: "People, Faculty & Alumni",
    headers: [
      "name",
      "role",
      "category",
      "batchOrLab",
      "bio",
      "works",
      "quote",
      "photoUrl",
      "initials",
      "avatarColor",
    ],
    sampleRow: {
      name: "Dr. R. K. Mohanty",
      role: "Associate Professor · RF & Microwave",
      category: "Faculty",
      batchOrLab: "Microwave & Antenna Lab",
      bio: "Researches compact metamaterial antennas and wideband phased arrays.",
      works: "Metamaterial Patch Arrays;mmWave Front-end Modules",
      quote: "Measure early, simulate often.",
      photoUrl: "",
      initials: "RM",
      avatarColor: "#1E6F68",
    },
    notes:
      "category: Faculty | Alumni | ECE-RNC Member | Student. Separate works with ;. photoUrl can be a Supabase Bucket or ImageKit URL.",
  },
  labs: {
    resource: "labs",
    label: "Faculty & Department Labs",
    headers: [
      "code",
      "name",
      "leadFaculty",
      "focusAreas",
      "equipment",
      "summary",
      "recentWork",
    ],
    sampleRow: {
      code: "LAB // 05",
      name: "Photonic & Optoelectronics Lab",
      leadFaculty: "Prof. D. Dash",
      focusAreas: "Optical Fiber Sensors,Photonic Crystals",
      equipment: "Optical Spectrum Analyzer,Tunable Laser Source",
      summary: "Investigates integrated optical waveguides and biosensors.",
      recentWork: "Published refractive-index SPR fiber sensor prototype in IEEE Sensors.",
    },
    notes: "Separate focusAreas and equipment with commas or semicolons.",
  },
  gallery: {
    resource: "gallery",
    label: "Gallery Photos",
    headers: [
      "frameCode",
      "title",
      "caption",
      "photographer",
      "dateLabel",
      "location",
      "exposure",
      "category",
      "imageUrl",
      "alt",
      "aspect",
    ],
    sampleRow: {
      frameCode: "08A",
      title: "Midnight Oscilloscope Sweep",
      caption: "Dual-trace ring oscillator tune-up during hardware week.",
      photographer: "ECE-RNC Media Desk",
      dateLabel: "May 2026",
      location: "Analog Lab 2",
      exposure: "35mm Film Scan",
      category: "Labs",
      imageUrl: "/images/gallery-oscilloscope.svg",
      alt: "Oscilloscope waveform on lab bench",
      aspect: "wide",
    },
    notes: "aspect: wide | tall | square. Use ImageKit or Supabase Bucket image URLs.",
  },
  campus: {
    resource: "campus",
    label: "Campus Life Stories",
    headers: [
      "title",
      "dek",
      "zoneId",
      "category",
      "authorName",
      "authorRole",
      "publishedDate",
      "heroImage",
      "heroCredit",
      "heroAlt",
      "pullQuote",
      "tags",
      "body",
    ],
    sampleRow: {
      title: "Monsoon Evening Outside the ECE Arches",
      dek: "Why the 6 PM breeze after signal processing lab feels unbeatable.",
      zoneId: "department",
      category: "Campus Life",
      authorName: "Rohan Das",
      authorRole: "Third Year ECE",
      publishedDate: "May 2026",
      heroImage: "/images/gallery-campus-dawn.svg",
      heroCredit: "ECE-RNC Photo Desk",
      heroAlt: "ECE department corridor",
      pullQuote: "Half the best project ideas happen on the stairs after rain.",
      tags: "Campus Life,ECE Block",
      body: "Right after evening lab wraps up, students gather by the corridor steps.|Coffee mugs and multimeters travel together here.",
    },
    notes:
      "zoneId: floor2 | whiteboard | canteen | department. category: Campus Life | Department | Hostel & Labs | Culture. Separate body paragraphs with |.",
  },
  leadership: {
    resource: "leadership",
    label: "HoD & Leadership Messages",
    headers: [
      "stamp",
      "roleTitle",
      "personName",
      "designation",
      "initials",
      "accentColor",
      "headline",
      "message",
      "signoff",
      "sortOrder",
    ],
    sampleRow: {
      stamp: "04 // DEAN'S GREETING",
      roleTitle: "Dean, Student Welfare",
      personName: "Prof. K. Rao",
      designation: "Professor, ECE & Student Affairs",
      initials: "KR",
      accentColor: "#1E6F68",
      headline: "Curiosity Beyond the Timetable",
      message: "Student publications and lab collectives build lasting departmental culture.",
      signoff: "Keep creating together.",
      sortOrder: 4,
    },
    notes: "sortOrder controls homepage display order (1, 2, 3...).",
  },
};

function normalizeKeyLookup(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    out[cleanKey] = v === undefined || v === null ? "" : String(v).trim();
  }
  return out;
}

function getField(norm: Record<string, string>, ...candidates: string[]): string {
  for (const c of candidates) {
    const key = c.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (norm[key]) return norm[key];
  }
  return "";
}

function splitList(raw: string, preferPipe = false): string[] {
  if (!raw) return [];
  const sep = preferPipe ? /\||\r?\n/ : /;|\||\r?\n/;
  const parts = raw
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 1 && !preferPipe && parts[0].includes(",")) {
    return parts[0]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return parts;
}

export function normalizeSheetRowForResource(
  resource: SheetResourceKey,
  rawRow: Record<string, unknown>,
): Record<string, unknown> {
  const n = normalizeKeyLookup(rawRow);

  switch (resource) {
    case "issues":
      return {
        issueNumber: getField(n, "issueNumber", "issue_number", "issue"),
        volume: getField(n, "volume") || "Vol. 01",
        title: getField(n, "title"),
        subtitle: getField(n, "subtitle", "dek"),
        theme: getField(n, "theme") || "ECE Community & Engineering",
        publishedDate: getField(n, "publishedDate", "published_date", "date"),
        seasonLabel: getField(n, "seasonLabel", "season_label", "season") || "Spring",
        pageCount: Number(getField(n, "pageCount", "page_count", "pages") || 8),
        pdfUrl: getField(n, "pdfUrl", "pdf_url", "pdf"),
        coverImage:
          getField(n, "coverImage", "cover_image", "cover") || "/images/cover-issue-02.svg",
        editorName: getField(n, "editorName", "editor_name", "editor") || "ECE-RNC Editorial",
        editorsNote: getField(n, "editorsNote", "editors_note", "note"),
        highlights: splitList(getField(n, "highlights")),
      };

    case "events":
      return {
        title: getField(n, "title"),
        eventDate: getField(n, "eventDate", "event_date", "date"),
        location: getField(n, "location", "venue"),
        category: getField(n, "category") || "Workshop",
        description: getField(n, "description", "summary"),
        highlights: splitList(getField(n, "highlights")),
        image: getField(n, "image", "imageUrl") || "/images/story-hardware-hack.svg",
        status: getField(n, "status") || "Upcoming",
      };

    case "news":
      return {
        code: getField(n, "code") || "NEWS // SHEET",
        title: getField(n, "title"),
        category: getField(n, "category") || "Department",
        newsType: getField(n, "newsType", "news_type", "type") || "Department Dispatch",
        dateLabel: getField(n, "dateLabel", "date_label", "date"),
        authorOrSource:
          getField(n, "authorOrSource", "author_or_source", "source", "author") ||
          "ECE Department",
        summary: getField(n, "summary", "dek"),
        body: splitList(getField(n, "body"), true),
        tags: splitList(getField(n, "tags")),
      };

    case "achievements":
      return {
        title: getField(n, "title"),
        recipient: getField(n, "recipient", "student", "team"),
        category: getField(n, "category") || "Research",
        dateLabel: getField(n, "dateLabel", "date_label", "date"),
        summary: getField(n, "summary", "description"),
        tag: getField(n, "tag", "badge") || "Recognition",
      };

    case "people": {
      const name = getField(n, "name");
      const fallbackInitials = name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 3)
        .toUpperCase();
      return {
        name,
        role: getField(n, "role", "designation"),
        category: getField(n, "category") || "Student",
        batchOrLab: getField(n, "batchOrLab", "batch_or_lab", "batch", "lab"),
        bio: getField(n, "bio", "summary"),
        works: splitList(getField(n, "works")),
        quote: getField(n, "quote") || "Building with the ECE-RNC community.",
        photoUrl: getField(n, "photoUrl", "photo_url", "imageUrl", "photo") || undefined,
        initials: getField(n, "initials") || fallbackInitials || "EC",
        avatarColor: getField(n, "avatarColor", "avatar_color") || "#1E6F68",
      };
    }

    case "labs":
      return {
        code: getField(n, "code"),
        name: getField(n, "name"),
        leadFaculty: getField(n, "leadFaculty", "lead_faculty", "faculty"),
        focusAreas: splitList(getField(n, "focusAreas", "focus_areas")),
        equipment: splitList(getField(n, "equipment")),
        summary: getField(n, "summary", "description"),
        recentWork: getField(n, "recentWork", "recent_work"),
      };

    case "gallery":
      return {
        frameCode: getField(n, "frameCode", "frame_code") || "08A",
        title: getField(n, "title"),
        caption: getField(n, "caption", "description"),
        photographer: getField(n, "photographer") || "ECE-RNC Media",
        dateLabel: getField(n, "dateLabel", "date_label", "date"),
        location: getField(n, "location"),
        exposure: getField(n, "exposure") || "35mm Film Scan",
        category: getField(n, "category") || "Campus Life",
        imageUrl: getField(n, "imageUrl", "image_url", "image", "url"),
        alt: getField(n, "alt") || getField(n, "title") || "ECE gallery photograph",
        aspect: getField(n, "aspect") || "wide",
      };

    case "campus":
      return {
        title: getField(n, "title"),
        dek: getField(n, "dek", "summary"),
        zoneId: getField(n, "zoneId", "zone_id", "zone") || "department",
        category: getField(n, "category") || "Campus Life",
        authorName: getField(n, "authorName", "author_name", "author") || "ECE-RNC Desk",
        authorRole: getField(n, "authorRole", "author_role") || "Student Contributor",
        publishedDate: getField(n, "publishedDate", "published_date", "date"),
        heroImage:
          getField(n, "heroImage", "hero_image", "imageUrl") ||
          "/images/gallery-campus-dawn.svg",
        heroCredit: getField(n, "heroCredit", "hero_credit") || "ECE-RNC",
        heroAlt: getField(n, "heroAlt", "hero_alt") || "Campus story illustration",
        pullQuote: getField(n, "pullQuote", "pull_quote") || undefined,
        tags: splitList(getField(n, "tags")),
        body: splitList(getField(n, "body"), true),
      };

    case "leadership":
      return {
        stamp: getField(n, "stamp"),
        roleTitle: getField(n, "roleTitle", "role_title", "role"),
        personName: getField(n, "personName", "person_name", "name"),
        designation: getField(n, "designation"),
        initials: getField(n, "initials") || "EC",
        accentColor: getField(n, "accentColor", "accent_color") || "#1E6F68",
        headline: getField(n, "headline", "title"),
        message: getField(n, "message", "body"),
        signoff: getField(n, "signoff") || "Stay curious.",
        sortOrder: Number(getField(n, "sortOrder", "sort_order") || 10),
      };
  }
}

export function buildCsvTemplate(resource: SheetResourceKey): string {
  const spec = SHEET_TEMPLATES[resource];
  const escapeCsv = (val: unknown) => {
    const s = String(val ?? "");
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headerLine = spec.headers.map(escapeCsv).join(",");
  const sampleLine = spec.headers.map((h) => escapeCsv(spec.sampleRow[h] ?? "")).join(",");
  return `${headerLine}\n${sampleLine}\n`;
}
