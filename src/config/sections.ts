import type { TopicInfo } from "@/types/editorial";

export const NEWSLETTER_TOPICS: TopicInfo[] = [
  {
    slug: "cover-story",
    name: "Cover story",
    department: "Cover story",
    description: "Long-form campus features, lab culture stories, and flagship newsletter spreads.",
    badgeColor: "#1E6F68",
  },
  {
    slug: "ece-explained",
    name: "ECE, explained",
    department: "ECE, explained",
    description: "Friendly explainers of signals, RF, VLSI, faculty research, and embedded systems.",
    badgeColor: "#E66A2C",
  },
  {
    slug: "the-people",
    name: "The people",
    department: "The people",
    description: "Faculty profiles, alumni letters, and conversations with student builders.",
    badgeColor: "#2B4C8C",
  },
  {
    slug: "around-campus",
    name: "Around campus",
    department: "Around campus",
    description: "Notes from the ECE corridor, workshops, open-bench nights, and campus events.",
    badgeColor: "#5C7338",
  },
  {
    slug: "made-in-ece",
    name: "Made in ECE",
    department: "Made in ECE",
    description: "Hardware hacks, student PCBs, firmware notes, and budget sensor prototypes.",
    badgeColor: "#7A3558",
  },
  {
    slug: "then-and-now",
    name: "Then & now",
    department: "Then & now",
    description: "Department history, batch letters, and reflections across generations.",
    badgeColor: "#E5A93C",
  },
  {
    slug: "small-wins",
    name: "Small wins",
    department: "Small wins",
    description: "Student milestones, paper accepts, competitions, and community shout-outs.",
    badgeColor: "#1E6F68",
  },
  {
    slug: "open-page",
    name: "Open page",
    department: "Open page",
    description: "Poetry, lab haikus, circuit sketches, and reader notes.",
    badgeColor: "#E66A2C",
  },
];

export function getTopicBySlug(slug: string): TopicInfo | undefined {
  return NEWSLETTER_TOPICS.find((t) => t.slug === slug);
}
