# 实验三：Next.js 全栈博客站（se3306-exp3）

## 项目概述与技术栈

- **全栈框架**：Next.js 15（App Router）+ React 19 + TypeScript
- **核心特性**：React Server Components（RSC）、Server Actions（`"use server"`）、`useOptimistic` 乐观点赞、`useActionState` 表单校验、`<Suspense>` 评论流式渲染
- **数据持久化**：服务端文件数据库 `data/blog.json`（Promise 串行写队列 + 临时文件原子 `rename`），并提供 `/api/posts`、`/api/posts/[slug]`、`/api/health` REST 接口
- **部署支持**：已提供 `Dockerfile` 与 `render.yaml`（Render / CloudBase / Node 服务器均支持 `npm run build && npm run start`）
- **公开仓库**：https://github.com/0714cxy/se3306-exp3 （Gitee 同步目标：https://gitee.com/zdh0714/se3306-exp3）

## 功能清单

1. **首页 (`/`)**：服务端根据 URL `searchParams` 实现分页（每页 5 篇）、关键词检索、分类筛选（全部 / 随笔 / 技术 / 生活）与多维度排序（时间 / 点赞 / 浏览 + 升降序切换）。
2. **文章详情 (`/posts/[slug]`)**：动态路由自动累加服务端浏览量，内置 `useOptimistic` 乐观点赞、删除确认、以及包裹在 `<Suspense>` 中的流式评论区与实时评论提交。
3. **发布文章 (`/new`)** 与 **编辑文章 (`/posts/[slug]/edit`)**：通过 Server Actions 实现表单校验、写入持久化 JSON、调用 `revalidatePath` 刷新首页与详情缓存并自动跳转。
4. **关于页 (`/about`)** 与 **JSON API (`/api/posts`, `/api/health`)**：展示全栈架构分层与健康检查端点。

## 本地运行与生产部署

```bash
npm install
npm run dev      # 开发模式 http://localhost:3000
npm run build    # 生产构建（含 standalone 产物）
npm run start    # 启动生产服务，自动监听 PORT 环境变量
```

### Render 一键部署
本仓库根目录已配置 `render.yaml`，可在 Render 选择 **New Blueprint / Web Service** 关联仓库 `0714cxy/se3306-exp3` 直接部署（Build Command: `npm ci && npm run build`，Start Command: `npm run start`，Health Check: `/api/health`）。

## 核心思考题总结

- **为什么 App Router 默认组件是 Server Component？** 服务端组件只在服务端运行，数据库读取逻辑与重型依赖不会被打包进客户端 JS，显著减少首屏下载体积并天然具备完整 HTML SEO 可见性。
- **Server Actions 与传统 REST API 的区别？** Server Actions 让表单与客户端按钮以类型安全函数调用的方式直接触发服务端写入，并与 `revalidatePath` 无缝联动，免去手写请求路径与双端状态同步胶水代码。
- **为什么需要文件原子写入？** 直接 `writeFile` 覆写若遇并发或进程中断可能截断 JSON；先写 `.tmp` 再 `fs.rename` 并配合串行写队列可确保数据文件始终完整。
