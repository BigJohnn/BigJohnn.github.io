# Peihong · Robotics projects and notes

[中文维护指南](README.zh.md)

Astro static site with Markdown and MDX collections. Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

- Run `npm run check` for types and content schemas.
- Run `npm run build && npm test` for responsive images and local link checks.
- Run `npm run release && npm test && npm run browser` for production parity. Release and browser tests require Google Chrome. Preview the result with `npm run preview`.
- Projects in `src/content/projects/` use `featured` and ascending `order` for homepage selection. Use `relatedPosts` for published blog IDs. The blog collection lives in `src/content/blog/`. Set `draft: true` to exclude an article from publication.

Pull requests run validation. The main branch deploys to GitHub Pages. The former Jekyll tree is preserved at commit `d666fa4`. See [migration notes](docs/astro-migration-plan.md).
