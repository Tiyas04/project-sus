import "server-only";
import type { Story } from "@/types/editorial";
import {
  getPublicStories,
  getPublicStoriesByIssue,
  getPublicStoriesByTopic,
  getPublicStoryBySlug,
} from "./cms-repository";

export async function getPublishedStories(): Promise<Story[]> {
  return getPublicStories();
}

export async function getPublishedStoryBySlug(slug: string): Promise<Story | undefined> {
  return getPublicStoryBySlug(slug);
}

export async function getPublishedStoriesByTopic(topicSlug: string): Promise<Story[]> {
  return getPublicStoriesByTopic(topicSlug);
}

export async function getPublishedStoriesByIssue(issueSlug: string): Promise<Story[]> {
  return getPublicStoriesByIssue(issueSlug);
}
