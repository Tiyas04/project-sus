import * as XLSX from "xlsx";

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

export const MASTER_SECTION_ORDER: SheetResourceKey[] = [
  "issues",
  "events",
  "news",
  "achievements",
  "people",
  "labs",
  "gallery",
  "campus",
  "leadership",
];

export interface SheetTemplateSpec {
  resource: SheetResourceKey;
  label: string;
  headers: string[];
  aliases: string[];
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
    aliases: [
      "issues",
      "issue",
      "echopulseissues",
      "echopulse",
      "newsletter",
      "newsletters",
      "editions",
      "pdfs",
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
    aliases: ["events", "event", "eventschedule", "schedule", "eventsschedule", "workshops"],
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
    aliases: ["news", "departmentnews", "deptnews", "dispatches", "notices"],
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
    aliases: ["achievements", "achievement", "awards", "honors", "wins"],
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
    aliases: ["people", "person", "peopleprofiles", "faculty", "alumni", "members", "directory", "team"],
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
    aliases: ["labs", "lab", "labsequipment", "research", "researchlabs", "facultylabs"],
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
    aliases: ["gallery", "galleryphotos", "galleryitems", "photos", "photographs", "media"],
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
    aliases: ["campus", "campusstories", "campuslife", "corkboard", "stories"],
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
    aliases: ["leadership", "leadershipmessages", "hod", "messages", "greetings"],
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

export const MASTER_UNIFIED_HEADERS: string[] = Array.from(
  new Set([
    "section",
    ...MASTER_SECTION_ORDER.flatMap((key) => SHEET_TEMPLATES[key].headers),
  ]),
);

const HEADER_MATCH_HINTS: Record<SheetResourceKey, string[]> = {
  issues: [
    "issuenumber",
    "issue",
    "issuetitle",
    "title",
    "subtitle",
    "publisheddate",
    "seasondate",
    "pdfurl",
    "pdf",
    "volume",
  ],
  events: [
    "title",
    "eventtitle",
    "eventdate",
    "datetime",
    "date",
    "location",
    "venuelab",
    "venue",
    "category",
    "description",
    "eventsummarysyllabus",
    "status",
  ],
  news: [
    "title",
    "headline",
    "code",
    "newscode",
    "category",
    "newstype",
    "sectionsublabel",
    "datelabel",
    "authororsource",
    "sourcebyline",
    "summary",
    "onelinesummary",
    "body",
    "fullarticleparagraphs",
  ],
  achievements: [
    "title",
    "achievementtitle",
    "recipient",
    "recipientteambatch",
    "winner",
    "category",
    "datelabel",
    "summary",
    "tag",
    "recognition",
  ],
  people: [
    "name",
    "fullname",
    "role",
    "roletitle",
    "designation",
    "category",
    "profiletype",
    "batchorlab",
    "bio",
    "bioabout",
    "works",
    "keyworksresearch",
    "photourl",
    "optionalportraiturl",
  ],
  labs: [
    "code",
    "labcode",
    "name",
    "labname",
    "leadfaculty",
    "faculty",
    "focusareas",
    "equipment",
    "instrumentsequipment",
    "summary",
    "laboverview",
    "recentwork",
    "recentlabresearchhighlight",
  ],
  gallery: [
    "framecode",
    "title",
    "phototitle",
    "caption",
    "photographer",
    "photographercredit",
    "imageurl",
    "photourl",
    "image",
    "location",
    "aspect",
  ],
  campus: [
    "title",
    "storyheadline",
    "dek",
    "summarydek",
    "zoneid",
    "zone",
    "category",
    "sectioncategory",
    "authorname",
    "authordesk",
    "heroimage",
    "storyphotourl",
    "body",
    "storybodyparagraphs",
  ],
  leadership: [
    "stamp",
    "messagecode",
    "roletitle",
    "personname",
    "designation",
    "headline",
    "messageheadline",
    "message",
    "fullmessage",
    "signoff",
    "signoffline",
  ],
};

function cleanCell(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/^\uFEFF/, "")
    .trim();
}

function cleanHeaderKey(raw: string): string {
  return raw
    .replace(/^\uFEFF/, "")
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function slugifySheetText(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `item-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Extracts row objects from an XLSX worksheet reliably:
 * - Reads formatted text (`raw: false`) so Excel dates/numbers stay human-readable
 * - Automatically finds the header row even when a sheet has top title banners or blank spacer rows
 * - Skips blank trailing rows cleanly
 */
export function extractRowsFromWorksheet(
  worksheet: XLSX.WorkSheet,
  expectedResource?: SheetResourceKey,
): Record<string, string>[] {
  const grid = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    raw: false,
    defval: "",
    blankrows: false,
  });

  const nonEmptyRows = grid
    .map((row) => (Array.isArray(row) ? row.map(cleanCell) : []))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (nonEmptyRows.length < 2) {
    return [];
  }

  const hintSet = new Set<string>(
    expectedResource
      ? [...SHEET_TEMPLATES[expectedResource].headers.map(cleanHeaderKey), ...HEADER_MATCH_HINTS[expectedResource]]
      : [
          "section",
          "resource",
          "table",
          ...MASTER_SECTION_ORDER.flatMap((k) => [
            ...SHEET_TEMPLATES[k].headers.map(cleanHeaderKey),
            ...HEADER_MATCH_HINTS[k],
          ]),
        ],
  );

  // Scan the first 10 non-empty rows to pick the actual column header row
  const searchLimit = Math.min(10, nonEmptyRows.length - 1);
  let headerRowIdx = 0;
  let bestScore = -1;

  for (let i = 0; i < searchLimit; i++) {
    const candidate = nonEmptyRows[i];
    const filledCells = candidate.filter(Boolean);
    if (filledCells.length === 0) continue;

    let matchCount = 0;
    for (const cell of filledCells) {
      if (hintSet.has(cleanHeaderKey(cell))) {
        matchCount += 1;
      }
    }
    const score = matchCount * 10 + filledCells.length;
    if (score > bestScore) {
      bestScore = score;
      headerRowIdx = i;
    }
  }

  const rawHeaders = nonEmptyRows[headerRowIdx];
  const seenHeaders = new Map<string, number>();
  const headers = rawHeaders.map((cell, idx) => {
    const base = cell || `__col_${idx}`;
    const count = seenHeaders.get(base) ?? 0;
    seenHeaders.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const rows: Record<string, string>[] = [];
  for (let r = headerRowIdx + 1; r < nonEmptyRows.length; r++) {
    const cells = nonEmptyRows[r];
    const obj: Record<string, string> = {};
    let hasValue = false;

    for (let c = 0; c < headers.length; c++) {
      const val = cleanCell(cells[c]);
      obj[headers[c]] = val;
      if (val && !headers[c].startsWith("__col_")) {
        hasValue = true;
      }
    }

    if (hasValue) {
      rows.push(obj);
    }
  }

  return rows;
}

function normalizeKeyLookup(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = cleanHeaderKey(k);
    if (!cleanKey) continue;
    const str = cleanCell(v);
    if (!out[cleanKey] || str) {
      out[cleanKey] = str;
    }
  }
  return out;
}

function getField(norm: Record<string, string>, ...candidates: string[]): string {
  for (const c of candidates) {
    const key = cleanHeaderKey(c);
    if (norm[key]) return norm[key];
  }
  return "";
}

function splitList(raw: string, preferPipe = false): string[] {
  if (!raw) return [];
  const sep = preferPipe ? /\||\r?\n/ : /;|\||\r?\n/;
  const parts = raw
    .split(sep)
    .map((s) => s.replace(/^[•\-*]\s+/, "").trim())
    .filter(Boolean);
  if (parts.length === 1 && !preferPipe && parts[0].includes(",")) {
    return parts[0]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return parts;
}

function parsePositiveInt(raw: string, fallback: number): number {
  const match = raw.match(/-?\d+/);
  if (!match) return fallback;
  const parsed = Number.parseInt(match[0], 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeHexColor(raw: string, fallback = "#1E6F68"): string {
  if (!raw) return fallback;
  const cleaned = raw.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(cleaned)) return cleaned;
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned}`;
  return fallback;
}

function canonicalizeEventCategory(raw: string): "Workshop" | "Talk" | "Hackathon" | "Community" {
  const v = raw.toLowerCase();
  if (v.includes("talk") || v.includes("seminar") || v.includes("lecture")) return "Talk";
  if (v.includes("hack") || v.includes("contest") || v.includes("comp")) return "Hackathon";
  if (v.includes("comm") || v.includes("social") || v.includes("meet")) return "Community";
  return "Workshop";
}

function canonicalizeEventStatus(raw: string): "Upcoming" | "Recap" {
  const v = raw.toLowerCase();
  if (v.includes("recap") || v.includes("past") || v.includes("done") || v.includes("completed")) {
    return "Recap";
  }
  return "Upcoming";
}

function canonicalizeNewsCategory(
  raw: string,
): "Department" | "Research" | "Academic" | "Alumni & Careers" | "Lab Notice" {
  const v = raw.toLowerCase();
  if (v.includes("lab")) return "Lab Notice";
  if (v.includes("alumni") || v.includes("career") || v.includes("placement")) {
    return "Alumni & Careers";
  }
  if (v.includes("acad") || v.includes("exam") || v.includes("course")) return "Academic";
  if (v.includes("res") || v.includes("paper") || v.includes("grant")) return "Research";
  return "Department";
}

function canonicalizeAchievementCategory(
  raw: string,
): "Research" | "Competition" | "Hardware" | "Community" {
  const v = raw.toLowerCase();
  if (v.includes("comp") || v.includes("hack") || v.includes("win") || v.includes("olymp")) {
    return "Competition";
  }
  if (v.includes("hard") || v.includes("vlsi") || v.includes("pcb") || v.includes("robo")) {
    return "Hardware";
  }
  if (v.includes("comm") || v.includes("club") || v.includes("lead")) return "Community";
  return "Research";
}

function canonicalizePersonCategory(
  raw: string,
): "Faculty" | "Alumni" | "ECE-RNC Member" | "Student" {
  const v = raw.toLowerCase();
  if (v.includes("fac") || v.includes("prof") || v.includes("hod") || v.includes("teacher")) {
    return "Faculty";
  }
  if (v.includes("alum")) return "Alumni";
  if (v.includes("rnc") || v.includes("member") || v.includes("edit") || v.includes("team")) {
    return "ECE-RNC Member";
  }
  return "Student";
}

function canonicalizeGalleryAspect(raw: string): "wide" | "tall" | "square" {
  const v = raw.toLowerCase();
  if (v.includes("tall") || v.includes("port") || v.includes("vert")) return "tall";
  if (v.includes("sq")) return "square";
  return "wide";
}

function canonicalizeCampusZone(
  raw: string,
): "floor2" | "whiteboard" | "canteen" | "department" {
  const v = raw.toLowerCase();
  if (v.includes("floor") || v.includes("corridor")) return "floor2";
  if (v.includes("white") || v.includes("board")) return "whiteboard";
  if (v.includes("cant") || v.includes("tea") || v.includes("cafe")) return "canteen";
  return "department";
}

function canonicalizeCampusCategory(
  raw: string,
): "Campus Life" | "Department" | "Hostel & Labs" | "Culture" {
  const v = raw.toLowerCase();
  if (v.includes("hostel") || v.includes("lab")) return "Hostel & Labs";
  if (v.includes("cult") || v.includes("fest") || v.includes("art")) return "Culture";
  if (v.includes("dept") || v.includes("depart") || v.includes("ece")) return "Department";
  return "Campus Life";
}

function isGuideOrMetaTab(tabName: string): boolean {
  const clean = cleanHeaderKey(tabName);
  return [
    "overview",
    "guide",
    "instruction",
    "readme",
    "fields",
    "help",
    "notes",
    "reference",
  ].some((token) => clean.includes(token));
}

export function normalizeSheetRowForResource(
  resource: SheetResourceKey,
  rawRow: Record<string, unknown>,
  rowIndex = 0,
): Record<string, unknown> {
  const n = normalizeKeyLookup(rawRow);

  switch (resource) {
    case "issues": {
      const title = getField(n, "title", "issueTitle", "name", "headline");
      const theme =
        getField(n, "theme", "topic", "focus") || "ECE Community & Engineering";
      const rawSubtitle = getField(n, "subtitle", "subTitle", "dek", "description", "tagline");
      const seasonDate = getField(n, "seasonDate", "season_date");
      return {
        issueNumber: getField(n, "issueNumber", "issue_number", "issue", "issueNo", "edition"),
        volume: getField(n, "volume", "vol") || "Vol. 01",
        title,
        subtitle: rawSubtitle || (theme.length >= 10 ? theme : title),
        theme,
        publishedDate:
          getField(n, "publishedDate", "published_date", "date", "releaseDate", "dateLabel") ||
          seasonDate ||
          "Current Edition",
        seasonLabel:
          getField(n, "seasonLabel", "season_label", "season", "term") ||
          seasonDate ||
          "Spring",
        pageCount: Math.min(100, Math.max(1, parsePositiveInt(getField(n, "pageCount", "page_count", "pages", "noOfPages"), 8))),
        pdfUrl: getField(n, "pdfUrl", "pdf_url", "pdf", "pdfLink", "fileUrl", "documentUrl", "url"),
        coverImage:
          getField(n, "coverImage", "coverImageUrl", "cover_image", "cover", "coverUrl", "thumbnail", "imageUrl", "image") ||
          "/images/cover-issue-02.svg",
        editorName:
          getField(n, "editorName", "editor_name", "editor", "chiefEditor", "author") ||
          "ECE-RNC Editorial",
        editorsNote:
          getField(n, "editorsNote", "editors_note", "note", "editorialNote", "summary", "description") ||
          rawSubtitle ||
          "Editorial digest from the Department of Electronics & Communication Engineering.",
        highlights: splitList(getField(n, "highlights", "issueHighlights", "keyHighlights", "topics")),
      };
    }

    case "events":
      return {
        title: getField(n, "title", "eventName", "eventTitle", "name"),
        eventDate: getField(n, "eventDate", "event_date", "dateTime", "date", "schedule"),
        location: getField(n, "location", "venueLab", "venue", "place", "room") || "ECE Department",
        category: canonicalizeEventCategory(getField(n, "category", "type")),
        description: getField(n, "description", "eventSummarySyllabus", "summary", "details", "about", "dek"),
        highlights: splitList(getField(n, "highlights", "takeaways", "agenda")),
        image:
          getField(n, "image", "posterUrlPath", "posterUrl", "imageUrl", "image_url", "poster", "banner", "photoUrl") ||
          "/images/story-hardware-hack.svg",
        status: canonicalizeEventStatus(getField(n, "status", "state")),
      };

    case "news": {
      const summary = getField(n, "summary", "oneLineSummary", "dek", "excerpt", "brief", "description");
      const bodyList = splitList(
        getField(n, "body", "fullArticleParagraphs", "paragraphs", "content", "details", "article"),
        true,
      );
      return {
        code: getField(n, "code", "newsCode", "ref") || `NEWS // ${rowIndex + 1}`,
        title: getField(n, "title", "headline", "subject"),
        category: canonicalizeNewsCategory(getField(n, "category")),
        newsType:
          getField(n, "newsType", "news_type", "sectionSubLabel", "subLabel", "type", "subCategory") ||
          "Department Dispatch",
        dateLabel: getField(n, "dateLabel", "date_label", "date", "publishedDate") || "Latest",
        authorOrSource:
          getField(n, "authorOrSource", "author_or_source", "sourceByline", "source", "byline", "author", "issuedBy") ||
          "ECE Department",
        summary,
        body: bodyList.length > 0 ? bodyList : summary ? [summary] : [],
        tags: splitList(getField(n, "tags", "keywords", "labels")),
      };
    }

    case "achievements":
      return {
        title: getField(n, "title", "achievementTitle", "award", "achievement", "headline"),
        recipient: getField(n, "recipient", "recipientTeamBatch", "recipientName", "winner", "student", "team", "name"),
        category: canonicalizeAchievementCategory(getField(n, "category", "type")),
        dateLabel: getField(n, "dateLabel", "date_label", "date", "month", "year") || "Current Year",
        summary: getField(n, "summary", "description", "details", "about"),
        tag: getField(n, "tag", "recognition", "badge", "rank") || "Recognition",
      };

    case "people": {
      const name = getField(n, "name", "fullName", "personName", "facultyName", "studentName", "alumniName");
      const fallbackInitials = name
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 3)
        .toUpperCase();
      return {
        name,
        role: getField(n, "role", "roleTitle", "designation", "title", "position"),
        category: canonicalizePersonCategory(getField(n, "category", "profileType", "group", "type")),
        batchOrLab:
          getField(n, "batchOrLab", "batch_or_lab", "batch", "lab", "department", "classYear") ||
          "ECE Department",
        bio:
          getField(n, "bio", "bioAbout", "biography", "summary", "about", "researchInterests", "description") ||
          "Member of the ECE NIT Rourkela community.",
        works: splitList(getField(n, "works", "keyWorksResearch", "keyWorks", "publications", "projects", "research")),
        quote: getField(n, "quote", "pullQuote", "motto", "tagline", "message") || "Building with the ECE-RNC community.",
        photoUrl:
          getField(n, "photoUrl", "optionalPortraitUrl", "portraitUrl", "photo_url", "imageUrl", "image_url", "photo", "avatar", "image") ||
          undefined,
        initials: (getField(n, "initials") || fallbackInitials || "EC").slice(0, 4).toUpperCase(),
        avatarColor: normalizeHexColor(getField(n, "avatarColor", "avatar_color", "color")),
      };
    }

    case "labs": {
      const name = getField(n, "name", "labName", "title");
      const rawCode = getField(n, "code", "labCode", "id");
      const autoCode = `LAB-${slugifySheetText(name || `lab-${rowIndex + 1}`).slice(0, 10).toUpperCase()}`;
      return {
        code: rawCode || autoCode,
        name,
        leadFaculty: getField(n, "leadFaculty", "lead_faculty", "faculty", "facultyInCharge", "head", "pi"),
        focusAreas: splitList(getField(n, "focusAreas", "focus_areas", "areas", "topics", "researchAreas")),
        equipment: splitList(getField(n, "equipment", "instrumentsEquipment", "instruments", "tools", "facilities")),
        summary: getField(n, "summary", "labOverview", "overview", "description", "about"),
        recentWork:
          getField(n, "recentWork", "recentLabResearchHighlight", "recent_work", "recent", "publications", "highlights") ||
          "Ongoing departmental lab projects and instrumentation studies.",
      };
    }

    case "gallery": {
      const title = getField(n, "title", "photoTitle", "captionTitle", "name");
      const caption = getField(n, "caption", "description", "summary", "details") || title;
      return {
        frameCode: getField(n, "frameCode", "frame_code", "frame", "code") || `0${rowIndex + 1}A`,
        title,
        caption,
        photographer: getField(n, "photographer", "photographerCredit", "credit", "by", "clickedBy") || "ECE-RNC Media",
        dateLabel: getField(n, "dateLabel", "date_label", "date", "takenOn") || "Current Term",
        location: getField(n, "location", "place", "venue") || "ECE Block",
        exposure: getField(n, "exposure", "camera", "film") || "35mm Film Scan",
        category: getField(n, "category", "categoryCollection", "collection", "album", "tag") || "Campus Life",
        imageUrl: getField(n, "imageUrl", "photoUrl", "image_url", "image", "url", "src"),
        alt: getField(n, "alt", "altDescription", "altText") || title || "ECE gallery photograph",
        aspect: canonicalizeGalleryAspect(getField(n, "aspect", "orientation")),
      };
    }

    case "campus": {
      const dek = getField(n, "dek", "summaryDek", "summary", "subtitle", "excerpt", "description");
      const bodyList = splitList(
        getField(n, "body", "storyBodyParagraphs", "paragraphs", "content", "story"),
        true,
      );
      return {
        title: getField(n, "title", "storyHeadline", "headline", "storyTitle"),
        dek,
        zoneId: canonicalizeCampusZone(getField(n, "zoneId", "zone_id", "zone")),
        category: canonicalizeCampusCategory(getField(n, "category", "sectionCategory", "section")),
        authorName:
          getField(n, "authorName", "author_name", "authorDesk", "desk", "author", "writer") ||
          "ECE-RNC Desk",
        authorRole:
          getField(n, "authorRole", "author_role", "role", "batch") || "Student Contributor",
        publishedDate: getField(n, "publishedDate", "published_date", "dateLabel", "date") || "Current Term",
        heroImage:
          getField(n, "heroImage", "storyPhotoUrl", "photoUrl", "hero_image", "imageUrl", "image", "coverImage") ||
          "/images/gallery-campus-dawn.svg",
        heroCredit: getField(n, "heroCredit", "hero_credit", "credit", "photographer") || "ECE-RNC",
        heroAlt: getField(n, "heroAlt", "hero_alt", "alt") || "Campus story illustration",
        pullQuote: getField(n, "pullQuote", "optionalPullQuote", "pull_quote", "quote") || undefined,
        tags: splitList(getField(n, "tags", "keywords")),
        body: bodyList.length > 0 ? bodyList : dek ? [dek] : [],
      };
    }

    case "leadership": {
      const roleTitle = getField(n, "roleTitle", "role_title", "role", "position");
      const personName = getField(n, "personName", "person_name", "name", "author");
      const sortOrder = parsePositiveInt(
        getField(n, "sortOrder", "displayOrder", "sort_order", "order", "rank"),
        rowIndex + 1,
      );
      const fallbackInitials = personName
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 3)
        .toUpperCase();
      return {
        stamp:
          getField(n, "stamp", "messageCode", "code", "tag") ||
          `${String(sortOrder).padStart(2, "0")} // ${(roleTitle || "LEADERSHIP").toUpperCase()}`,
        roleTitle,
        personName,
        designation: getField(n, "designation", "title", "department") || roleTitle,
        initials: (getField(n, "initials") || fallbackInitials || "EC").slice(0, 4).toUpperCase(),
        accentColor: normalizeHexColor(getField(n, "accentColor", "accent_color", "color")),
        headline: getField(n, "headline", "messageHeadline", "title", "subject"),
        message: getField(n, "message", "fullMessage", "body", "text", "quote"),
        signoff: getField(n, "signoff", "signOffLine", "sign_off", "closing") || "Stay curious.",
        sortOrder,
      };
    }
  }
}

export function resolveSheetTabResource(tabName: string): SheetResourceKey | null {
  const clean = cleanHeaderKey(tabName);
  if (!clean) return null;
  for (const key of MASTER_SECTION_ORDER) {
    if (key === clean || SHEET_TEMPLATES[key].aliases.includes(clean)) {
      return key;
    }
  }
  return null;
}

export interface MastersheetExtractionResult {
  sections: Partial<Record<SheetResourceKey, Record<string, string>[]>>;
  detectedMode: "multi-tab" | "unified-sheet";
  matchedTabs: { tabName: string; resource: SheetResourceKey; rowCount: number }[];
  ignoredTabs: string[];
  unassignedRows: number;
}

/**
 * Extracts all CMS section rows from either:
 * 1) A multi-tab XLSX workbook with named section sheets (`issues`, `events`, `news`, etc.)
 * 2) A single unified sheet (CSV or 1-tab XLSX) using a `section` / `resource` / `table` column
 */
export function extractMastersheetFromArrayBuffer(
  buffer: ArrayBuffer,
): MastersheetExtractionResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sections: Partial<Record<SheetResourceKey, Record<string, string>[]>> = {};
  const matchedTabs: { tabName: string; resource: SheetResourceKey; rowCount: number }[] = [];
  const ignoredTabs: string[] = [];
  let unassignedRows = 0;

  // Check first if tabs directly map to CMS resources (multi-tab workbook)
  const directTabMatches: { tabName: string; resource: SheetResourceKey }[] = [];
  for (const tabName of workbook.SheetNames) {
    if (isGuideOrMetaTab(tabName)) {
      ignoredTabs.push(tabName);
      continue;
    }
    const resource = resolveSheetTabResource(tabName);
    if (resource) {
      directTabMatches.push({ tabName, resource });
    }
  }

  if (directTabMatches.length > 0 && !(workbook.SheetNames.length === 1 && cleanHeaderKey(workbook.SheetNames[0]).includes("master"))) {
    for (const { tabName, resource } of directTabMatches) {
      const ws = workbook.Sheets[tabName];
      const rows = extractRowsFromWorksheet(ws, resource);
      if (rows.length > 0) {
        sections[resource] = [...(sections[resource] ?? []), ...rows];
        matchedTabs.push({ tabName, resource, rowCount: rows.length });
      }
    }
    for (const tabName of workbook.SheetNames) {
      if (
        !directTabMatches.some((m) => m.tabName === tabName) &&
        !ignoredTabs.includes(tabName)
      ) {
        ignoredTabs.push(tabName);
      }
    }
    return {
      sections,
      detectedMode: "multi-tab",
      matchedTabs,
      ignoredTabs,
      unassignedRows,
    };
  }

  // Otherwise parse as unified mastersheet(s) containing a `section` / `resource` / `table` column
  for (const tabName of workbook.SheetNames) {
    if (isGuideOrMetaTab(tabName)) {
      ignoredTabs.push(tabName);
      continue;
    }
    const ws = workbook.Sheets[tabName];
    const rows = extractRowsFromWorksheet(ws);
    if (rows.length === 0) continue;

    let tabMatched = 0;
    for (const row of rows) {
      const norm = normalizeKeyLookup(row);
      const rawSec = getField(
        norm,
        "section",
        "resource",
        "table",
        "targetsection",
        "sheet",
        "cmssection",
      );
      const resource = resolveSheetTabResource(rawSec);
      if (!resource) {
        unassignedRows += 1;
        continue;
      }
      sections[resource] = [...(sections[resource] ?? []), row];
      tabMatched += 1;
    }

    if (tabMatched > 0) {
      // Summarize per section below; record tab entry cleanly
      matchedTabs.push({
        tabName,
        resource: "issues",
        rowCount: tabMatched,
      });
    }
  }

  // Rebuild clean matchedTabs summary when in unified-sheet mode
  const unifiedSummary = MASTER_SECTION_ORDER.flatMap((res) => {
    const list = sections[res];
    if (!list || list.length === 0) return [];
    return [{ tabName: "Unified Sheet", resource: res, rowCount: list.length }];
  });

  return {
    sections,
    detectedMode: "unified-sheet",
    matchedTabs: unifiedSummary,
    ignoredTabs,
    unassignedRows,
  };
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

export function buildUnifiedMastersheetCsv(): string {
  const escapeCsv = (val: unknown) => {
    const s = String(val ?? "");
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines: string[] = [MASTER_UNIFIED_HEADERS.map(escapeCsv).join(",")];
  for (const key of MASTER_SECTION_ORDER) {
    const sample = SHEET_TEMPLATES[key].sampleRow;
    const rowLine = MASTER_UNIFIED_HEADERS.map((h) =>
      escapeCsv(h === "section" ? key : (sample[h] ?? "")),
    ).join(",");
    lines.push(rowLine);
  }
  return `${lines.join("\n")}\n`;
}

export function buildMastersheetWorkbook(
  customRowsBySection?: Partial<Record<SheetResourceKey, Record<string, unknown>[]>>,
): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  const guideRows = MASTER_SECTION_ORDER.map((key) => ({
    sectionTab: key,
    label: SHEET_TEMPLATES[key].label,
    requiredAndOptionalColumns: SHEET_TEMPLATES[key].headers.join(", "),
    notes: SHEET_TEMPLATES[key].notes,
  }));
  const guideSheet = XLSX.utils.json_to_sheet(guideRows);
  XLSX.utils.book_append_sheet(wb, guideSheet, "Overview");

  for (const key of MASTER_SECTION_ORDER) {
    const spec = SHEET_TEMPLATES[key];
    const sourceRows = customRowsBySection?.[key];
    const rows =
      sourceRows && sourceRows.length > 0 ? sourceRows : [spec.sampleRow];
    const ws = XLSX.utils.json_to_sheet(rows, { header: spec.headers });
    XLSX.utils.book_append_sheet(wb, ws, key);
  }

  return wb;
}
