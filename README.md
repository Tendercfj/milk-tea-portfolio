# WORKS. · 设计与开发作品集

面向案例展示与项目沟通的 React 静态作品集。当前采用米白、墨色与陶土橙的编辑式主题，围绕「作品—设计说明—实现思路—交付」组织内容。茶饮点单系统是精选概念案例，虚构品牌「沏时」只存在于该案例的界面素材中。

原技术方案提供基础范围；用户后续明确要求采用作品集定位并更换主题，现版据此调整，不作为单款茶饮产品的宣传网站。

## 本地运行

Node.js 20.19+（或 22.12+），pnpm 10。

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run preview --host 127.0.0.1
```

产物在 `dist/`，`preview` 仅用于本地验收。未推送、未部署、未修改 CI/CD。

## 现版内容

- 站点级 `WORKS.` 标识、作品集介绍和移动端/后台界面拼贴首屏。
- 精选案例：明确概念性质、作品类型、展示范围、实现技术和9张原创界面素材。
- 以移动界面、管理后台、AI概念三个方向浏览同一案例，配业务流程与设计说明。
- 独立的实现思路、交付范围和通用项目需求清单。
- 原生锚点与移动导航、图片分组手动切换、左右/Home/End键盘切换。
- 图片查看器：焦点限制、Esc关闭、焦点归还、背景滚动锁定、原始界面尺寸缩放。
- 联系信息未配置时明确提示；剪贴板失败时提供手动复制文本。
- 系统字体与本地素材，不使用外部图片、业务API或AI服务。首屏不依赖3D/WebGL。

## 文件与配置

- `src/App.tsx`：作品集结构与页面交互。
- `src/App.module.css`、`src/styles/tokens.css`：现版主题与响应式布局。
- `src/content/portfolio.ts`：界面清单、设计说明、流程、通用需求模板与联系信息。
- `src/components/ImageViewer.tsx`：图片查看器。
- `public/assets/screenshots/`：9张WebP高清图、9张缩略图。
- `public/assets/posters/share.svg` / `share.png`：现版WORKS.分享图。
- `docs/asset-masters/`：PNG母版与HTML制作稿，不进入dist。
- `docs/asset-register.md`：原创素材与演示数据登记。
- `docs/verification.md`：当前版验收记录。

旧版 `src/scene/` 与奶茶杯海报文件保留，现版未引用，3D模块不进入构建。已安装的Three.js/Fiber/Drei依赖未移除，沿用原有lockfile。

公开联系方式保持为空。获得真实可公开的信息后，填写 `contact.email` 或 `contact.wechat` 即可启用入口。不编造作者身份、客户、项目经历或上线成果。

现有素材属于原创界面方案，截图中的业务操作不可运行。AI为预设概念示意；不因作品集使用React而将截图描述成可运行的React业务系统。

## 素材生成与浏览器验收

现有图片已生成，普通开发、构建不需要图片生成工具。

`node scripts/generate-screenshots.mjs` 需独立Playwright、Sharp与Chrome；原始HTML和PNG均已交付，详见素材登记。

`node scripts/verify-site.mjs` 需独立Playwright；支持 `PLAYWRIGHT_MODULE`、`CHROME_PATH`、`QA_URL`、`QA_OUTPUT_DIR` 环境变量。默认检查 `http://127.0.0.1:4173/`。该脚本验证现版作品集定位、响应式、九张界面、图片查看器、复制反馈与无WebGL依赖，不验证真实交易业务。

## 静态托管

默认根路径构建，子路径可配置Vite base：

```bash
pnpm run build -- --base=/portfolio/
```

素材、favicon通过BASE_URL解析。正式上线前补充真实联系信息与实际分享图域名，发布平台与操作另行确认。

## 依赖与素材许可

当前运行主要使用React19、TypeScript、Vite与CSS Modules。原创界面、杯体插画、海报、分享图与SVG图标未采用候选参考项目的代码、品牌或截图。前台不展示参考项目名称、仓库地址或源码外链。第三方依赖许可记录见 `docs/dependency-notices.md`。
