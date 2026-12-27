# gagadodo.com · 嘎嘎多多 / 吴锦源作品站（v9 静态版）

> 吴锦源（gagadodo / 嘎嘎多多）的个人作品站与发明档案馆。  
> 这是可从任意静态主机直接部署的导出产物；本仓库根目录即网站根目录（`index.html` 在根）。

## 这个仓库里是什么

| 路径 | 内容 |
|---|---|
| `index.html`、`404.html`、`_next/` | 首页与静态资源（JS/CSS/字体）；**`_next/` 必须保留** |
| `models/` | 两个角色（wu / guga）与 15 件发明、房间的 GLB 模型（已 Draco 压缩，约 4.6 MB；原 24.2 MB） |
| `draco/` | 自托管 Draco 解码器（3 个小文件）；不依赖 gstatic，国内/弱网也能解码 3D |
| `audio/` | 网站配乐 `gagadodo-archive.mp3` 与十首欢快配乐合集 |
| `media/` | 角色海报、发明图、封面、房间图、头像、OG 图 |
| `content/` | 108 条作品的提示词 / 故事 / 互动文本 |
| `resume/`、`resume.pdf` | 简历页与 PDF |
| `privacy/`、`terms/`、`copyright/`、`accessibility/`、`colophon/` | 隐私、条款、版权、无障碍、制作说明 |
| `.nojekyll` | 给 GitHub Pages 用：让 `_next/` 这类下划线目录不被 Jekyll 忽略 |
| `.gitignore`、`.gitattributes` | 仓库卫生：忽略系统垃圾/日志/压缩包；二进制文件不改行 |
| `vercel.json` | 缓存头配置（`_next/static`/`draco` 一年 immutable；models/media/audio/content 长缓存）。实测 Vercel 静态项目对静态文件仍返回默认 `max-age=0`，实际边缘缓存由 Cloudflare HIT 承担；浏览器长缓存可在 Cloudflare Cache Rules 配 |

**没有放进仓库的**：源码工程、Blender 源文件、参考资料、剪辑素材、源音频、宣传片工程。  
这些是内部制作资产，见另一份交付包；本仓库只放上线需要的静态文件。

## 本机预览

直接双击 `index.html` 可能因相对路径/浏览器限制导致模型、音频加载失败，请起一个本地静态服务器：

```powershell
# 在 web/ 目录执行（Python 3.9+）
python -m http.server 8080
# 浏览器打开 http://localhost:8080
```

或使用交付包里的 `Start-Windows.bat` / `preview.py`。

## 部署

### 方案 A：GitHub Pages（配合 `gagadodo.com` 域名）

1. 推送本仓库（`main` 分支）。
2. GitHub → 仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，Branch 选 `main` + `/ (root)`。
3. 等 Pages 构建完成后，在 **Custom domain** 填 `gagadodo.com`（或 `www.gagadodo.com`），保存并勾选 Enforce HTTPS。
4. DNS（阿里云）按 GitHub Pages 要求配置：
   - 根域 `gagadodo.com`：`A` 记录指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`；
   - `www`：`CNAME` 指向 `<你的 GitHub 用户名>.github.io`；
   - 若要在仓库里固化自定义域名，添加 `CNAME` 文件，内容一行 `gagadodo.com`（先配好 DNS 再添加，避免 Pages 跳转失败）。
5. 本仓库已放 `.nojekyll`，否则 GitHub Pages 默认 Jekyll 会忽略 `_next/`，导致样式/脚本 404。

> **重要路径问题**：本站导出使用的是根路径（`/_next/...`、`/models/...`）。  
> 用自定义域名 `gagadodo.com` 或 `用户名.github.io` 根仓库时正常；如果部署在 `https://用户名.github.io/仓库名/` 这种子路径下，资源会 404，需要重新以 `basePath` 导出或改用自定义域名/根仓库。  
> 仓库不能直接“启用 Pages + 用默认项目子路径”就上线，除非确认路径适配。

### 方案 B：静态托管（Vercel / Cloudflare Pages / 阿里云 OSS 等）

- 构建命令：无（已是静态产物）
- 输出目录：仓库根目录（`index.html` 所在处）
- 绑定 `gagadodo.com`，配置 HTTPS；按托管商要求设置 `404.html` / SPA 回退（本站为多页静态导出，保留 `404.html`）。

## 性能与低端设备 / 弱网适配（v10）

目标：**不删任何功能**，只让首屏和交互更轻；所有 3D、15 件发明、108 条作品、VHS、房间、配乐、音效、语言、法律页都保留。

- **首屏先海报，3D 后置**：首屏先显示 57 KB 的 `wu-hero.webp` 海报（LCP 元素）；桌面高性能 + 好网络会在首屏稳定后自动加载 3D；**手机 / 低端机 / 2G·3G / 省流量模式默认不自动加载**，显示「3D 形象」按钮，点它、点动作/贴纸、拖动或三视图都会按需加载 3D——功能都在，只是不替你提前付 8 MB 的下载与编译。
- **模型压缩 80%+**：17 个 GLB 用 Draco 压缩，24.2 MB → **4.63 MB**（`wu.glb` 8.43→1.90 MB，`guga.glb` 5.43→1.08 MB，15 件发明合计约 1.65 MB）；解码器放在 `draco/` 自托管。首次初始加载不再拉 8.6 MB 的 `wu.glb`。
- **图片瘦身**：`room.jpg` 698 KB → `room.webp` **61 KB**；108 张封面 6.81 MB → **2.82 MB**（720px WebP）；首屏只加载当前可见的封面。
- **自适应画质**：低端/省流量设备降低 3D DPR（1.05）、关抗锯齿、减少灯光数量、跳过邻居模型/第二角色预热与 `compileAsync`；桌面保持 DPR 1.45 与完整灯光；Inventions 在弱网下不预取相邻 15 件模型，按需加载仍可用。
- **缓存**：部署后 Cloudflare 对模型/封面/JS 命中 `HIT`；模型、封面、room 的 URL 都换了版本查询串，避免继续供旧的大文件。`vercel.json` 写了缓存头，但 Vercel 静态项目实测仍返回 `max-age=0`（见 `PERF.md` 的说明），浏览器长缓存可在 Cloudflare Cache Rules 二次配置。
- **预取修正**：`/resume` 与法律页关闭 Next 预取，避免静态导出请求不存在的 `.txt` 造成 404。
- **线上实测（Lighthouse 移动模拟）**：Performance **36 → 72**；LCP **5.9s → 4.7s**；TBT **1,890ms → 70ms**；首屏传输 **10.6MB → 0.77MB**；桌面 87 持平（FCP 1.2s / LCP 1.3s / TBT 0ms）。
- 详细前后对比、改动清单、未做项见本仓库 [`PERF.md`](PERF.md)（交付包根目录同名文件）。

> 低端机/手机首次看到的是海报；这是刻意的性能策略，不是功能缺失。点「3D 形象」或任何动作/贴纸/三视图/拖动即可加载完整 3D 角色。Inventions 3D 与 360° 拖动、演示、音效全部保留。

## 更新网站

1. 在制作工程中重新导出静态站（`python3 tools/export_blue.py`），把新的 `web/` 内容覆盖到本仓库工作区（保留 `.git/`、`.gitignore`、`.gitattributes`、`.nojekyll`、本 README）。
2. 提交并推送：

```powershell
cd web
git add -A
git status          # 确认没有多带 zip/日志/内部素材
git commit -m "Update static site"
git push
```

3. 等 Pages/托管商部署完成；浏览器强刷并清 CDN 缓存（首页、头像、模型、音频）。

## 为什么用 Git 而不是网页上传

- GitHub **网页上传**：单文件 **≤ 25 MiB**，一次最多 **100 个文件**。本站有 **448 个文件、共约 67.5 MB**（`models/` 24 MB、`audio/` 21.6 MB 等），网页上传会因数量/体积失败；上传整个 `gagadodo-static.zip`（43.2 MB）也会超过 25 MiB。
- **Git 命令行**：一次 push 可提交整个目录与全部历史；GitHub 允许单个文件到 **100 MiB**、单次 push 到 **2 GB**。本站最大单文件 8.43 MB（`models/wu.glb`），全部低于 100 MiB，所以**不需要 Git LFS**。
- 如果以后加入单个 >100 MiB 的视频/模型，才需要 Git LFS 或把大文件放对象存储/Releases，不要把大文件硬塞进普通 Git 历史。

## 内容与版权

- 文字、角色、发明、网站代码：© 2026 吴锦源（gagadodo）。
- 字体与第三方素材的授权文件在 `licenses/`；`audio/collection/` 曲目为选用的欢快配乐，公开或商用前请核对各自授权；`sources` 参考资料、源音频、内部素材不在本仓库。
- 站内 108 条作品通过 B 站 / 抖音入口观看（需联网）；本仓库不含平台视频文件。
- 评分与留言保存在访问者浏览器本地；本静态站没有后台、不上传服务器。
- 公开前请确认手机号/微信/邮箱/简历等联系信息为可公开版本。

## 联系

- 网站：<https://gagadodo.com>
- 邮箱：jenyuan2026@163.com
- B 站：<https://space.bilibili.com/190822498>
- 抖音：<https://www.douyin.com/user/MS4wLjABAAAAx_3gBTTym65DeJTDe1sBSKrd123c99LfKx75ios42xabI6CCDQm1K3EXrnYGwxQ2>
