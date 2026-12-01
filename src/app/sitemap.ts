import type { MetadataRoute } from "next";
import { NEWSLETTER_TOPICS } from "@/config/sections";
import {
  getPublicCampusStories,
  getPublicDepartmentNews,
  getPublicIssues,
  getPublicStories,
} from "@/lib/server/cms-repository";

const BASE_URL = "https://ec-ho-pulse.example.edu";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [issues, campusStories, departmentNews, stories] = await Promise.all([
    getPublicIssues(),
    getPublicCampusStories(),
    getPublicDepartmentNews(),
    getPublicStories(),
  ]);

  const staticRoutes = [
    "",
    "/news",
    "/newsletter",
    "/campus",
    "/research",
    "/people",
    "/events",
    "/achievements",
    "/gallery",
    "/contribute",
    "/contact",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: "2026-03-14",
  }));

  const newsRoutes = departmentNews.map((item) => ({
    url: `${BASE_URL}/news/${item.slug}`,
    lastModified: "2026-03-28",
  }));

  const issueRoutes = issues.map((issue) => ({
    url: `${BASE_URL}/newsletter/${issue.slug}`,
    lastModified: "2026-03-14",
  }));

  const campusRoutes = campusStories.map((story) => ({
    url: `${BASE_URL}/campus/${story.slug}`,
    lastModified: "2026-03-28",
  }));

  const storyRoutes = stories.map((story) => ({
    url: `${BASE_URL}/stories/${story.slug}`,
    lastModified: "2026-03-14",
  }));

  const topicRoutes = NEWSLETTER_TOPICS.map((topic) => ({
    url: `${BASE_URL}/topics/${topic.slug}`,
    lastModified: "2026-03-14",
  }));

  return [
    ...staticRoutes,
    ...newsRoutes,
    ...issueRoutes,
    ...campusRoutes,
    ...storyRoutes,
    ...topicRoutes,
  ];
}
