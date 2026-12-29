import { getCollection } from "astro:content";

export const getPublishedPosts = () =>
  getCollection("blog", ({ data }) => !data.draft);

export async function getProjects() {
  const projects = await getCollection("projects");
  return projects
    .map(({ id, data }) => ({
      ...data,
      id,
      href: `/projects/${id}/`,
      updatedAt: data.updatedAt ?? data.publishedAt,
    }))
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}
