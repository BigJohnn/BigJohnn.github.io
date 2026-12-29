# Peihong 的机器人项目与实验笔记

使用 Node 22.12 以上版本，执行 `npm ci` 和 `npm run dev` 启动开发服务器。

## 更新首页

- 在 `src/content/projects/` 新建 Markdown 或 MDX 文件。首页从 `featured: true` 的项目中按 `order` 升序取前三个。项目列表按更新时间倒序排列。
- `summary` 是首页短介绍，省略时使用 `description`。插图字段 `illustration` 可选 `arm`、`capture`、`trajectory`，默认使用轨迹图。
- `relatedPosts` 填写文章 ID 数组，使用去掉扩展名的小写文件名。引用草稿或不存在的文章会导致构建失败。
- 首页动作演示位于 `src/components/Arm.astro`，采用平面连杆简化模型，未使用实机轨迹数据。

## 发布文章

在 `src/content/blog/` 添加文章。日期使用 YYYY-MM-DD 或带时区的 ISO 时间。文章地址取上海时区日期与文件名中的标题部分，修改已发布文章的日期或文件名可能改变地址。设置 `draft: true` 可排除草稿，公开仓库中的源文件仍然可见。

## 验证与部署

```sh
npm run check
npm run build
npm test
npm run preview
```

普通构建输出到 `dist/`，保留原图并生成响应式 WebP。使用本机 Google Chrome 运行 `npm run release` 可额外预渲染 Mermaid 图表，再执行 `npm test` 和 `npm run browser` 检查链接、版面和交互。设置 `PREVIEW_DIR` 为已有目录可保存截图。

GitHub Actions 在 PR 和主分支上加入测试草稿并执行发布验证。只有主分支会发布到 GitHub Pages。旧版 Jekyll 源码保留在提交 `d666fa4`，迁移记录见 [迁移说明](docs/astro-migration-plan.md)。
