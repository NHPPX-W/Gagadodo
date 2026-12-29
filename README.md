# gagadodo.com · 嘎嘎多多 / 吴锦源（Ryan Wu）作品站（v12 静态版）

> 吴锦源（Ryan Wu）的个人求职作品集 + 嘎嘎多多 / 咕嘎（Guga）宇宙档案馆。  
> 本仓库根目录即网站根目录（`index.html` 在根），可直接部署到任意静态主机。  
> **v12（2026-12-29）**：换成**新吴锦源**（源 GLB 已绑定：T-pose 66 骨 UE 骨架 → 84k tri / 1.09 MB / 66 骨含 30 指骨；手臂自然下垂 rest，修好手腕/拇指权重问题；`?v=14`）与**新咕嘎**（`咕嘎t pose .fbx` + 三视图同款蓬松尾，换尾后重新绑定：11 骨 / 262k tri / 3.45 MB；更窄肩的企鹅轮廓；尾巴缩小到 0.72、下弧 9° 与后背弧线连接；尾材质权重 Tail/TailTip 平滑统一、不再裂层）；两个模型在网页上**放大到约 2.90 高**。Hero 增加 **Spin/惊喜**、**双击彩蛋**、Wu **9 区** / Guga **10 区** 点击（悬停部位名 tooltip、点击 ripple、同区轮换两套动作）、**手指细节**（安全手势：张掌/摊手/放松/轻握/左拇指点赞）、鼠标跟随头部、拖拽惯性、键盘 1–6；保留 5 色贴纸/专属动作/三视图/近看/加载浮层/低端海报/移动端。联系卡（邮箱+抖音+B站 / 英文邮箱+TikTok）、二级页面加载提示沿用 v11。项目整体位于 **`E:\Gagadodo`**（D 盘不保留副本）。详见交付包根目录 `v12-更新说明.md`、`模型/RIG-REPORT-v12.md` 与 `v11-更新说明.md`。

## 这个版本有什么

- **中文**：B 站 108 条 + 更早的抖音-only 44 条 = **152 条作品**；B 站按播放/点赞领跑的 15 部代表作排序；更早抖音作品只展示抖音链接 + 抖音点赞/评论，不伪装 B 站数据。
- **英文（EN）**：整站切换为 **Ryan Wu** / **wuj7107@gmail.com** / **TikTok @gugugagaanddoro**；作品层切到 **85 条 TikTok 视频**、英文标题、英文封面（85 张本地英文封面）、TikTok 链接与数据（4.8 万播放 / 5,598 赞 / 246 粉）；代表作按播放优先、点赞次序排序。
- **人物层**：网站理念改为「求职作品集 + 咕嘎宇宙档案馆」；项目经历不出现“原创”，重点成绩/流程用 `**加粗**` 重点高亮；专业技能前置放大 + stagger 动画；5 色贴纸/切人物/动作/三视图/近看/拖动全部保留。英文联系卡只留邮箱 + TikTok（不公开中文手机/微信）。
- **简历**：重做排版与文案；大数字、重点高亮、时间线、能力卡、轻微入场动画；中英双语 PDF（`resume.pdf` / `resume-en.pdf`）；AI 辅助制作与创意归属如实披露；可打印 / 保存 PDF。
- **作品封面**：未加载/失败时显示 `咕嘎还在想…` 占位图；加载完成 fade + 轻微 scale，不硬切；首屏 eager、其余 lazy；中/英/更早抖音三套封面（108 / 85 / 44）。
- **3D**：Hero 与发明继续降负（桌面 DPR ≤1.3 / 低端 ≤1.0、灯 4/3 盏、低端不预热邻居、滚出/切后台暂停、premium 才预编译）；加载中显示 `咕嘎还在想…` 浮层，ready 后淡出、canvas 渐入；失败回退海报。3D 功能全部保留。
- **版权/合规**：全站页脚 + 版权页 + 制作说明加入**非官方同人二创声明**、Doro / SHIFT UP 权利归属、AI 辅助制作披露、声音/配乐来源核对、删除与授权联系渠道；详见 [`COPYRIGHT-REVIEW.md`](../COPYRIGHT-REVIEW.md)（交付包根目录，非法律意见）。
- **网络优化**：`_headers` 为 `/_next/static`、`/draco`（1 年 immutable）、`/models`（30 天）、`/media`、`/audio`、`/content` 设置长缓存；Cloudflare 侧已开启 Tiered Cache / Smart Tiered Cache、Early Hints、HTTP/3、0-RTT、Speed Brain。完整的“双域名优选 IP”需要第二个域名，另行处理。

## 仓库结构

| 路径 | 内容 |
|---|---|
| `index.html`、`404.html`、`_next/` | 首页与静态资源；**`_next/` 必须保留** |
| `models/` | 两个角色 + 15 件发明 + 房间 GLB（Draco 压缩，约 4.6 MB） |
| `draco/` | 自托管 Draco 解码器，不依赖 gstatic |
| `media/` | 角色海报、发明图、房间图、OG、`covers/`（108 中文封面）、`covers-en/`（85 英文封面）、`covers-douyin/`（44 更早抖音封面）、`placeholders/`（`guga-thinking.webp`） |
| `audio/` | 网站原配乐 + 十首欢快配乐 |
| `content/` | 108 条 B 站作品的提示词 / 故事 / 互动文本 |
| `resume/`、`resume.pdf`、`resume-en.pdf` | 中/英简历页与 PDF |
| `privacy/`、`terms/`、`copyright/`、`accessibility/`、`colophon/`、`comments/` | 隐私、条款、版权（含非官方同人 + AI 披露）、无障碍、制作说明、评论规则 |
| `_headers` | Cloudflare Workers/Pages 静态资源与 Vercel 可识别的缓存头配置（见下） |
| `vercel.json` | Vercel 备用缓存头（历史；当前线上以 Cloudflare 为准） |
| `.nojekyll`、`.gitignore`、`.gitattributes` | GitHub Pages 兼容与仓库卫生 |
| `PERF.md` | 性能优化前后记录（v9 + v10 追加） |

**没有放进仓库的**：源码工程、Blender 源文件、参考资料、剪辑素材、源音频、宣传片工程。

## 本机预览

```powershell
# 在 web/ 目录执行
python -m http.server 8080
# 打开 http://localhost:8080
```

直接双击 `index.html` 可能因浏览器限制导致模型/音频加载失败。

## 部署

当前 `gagadodo.com` 的 DNS 记录指向 Cloudflare **Worker `gagadodo`（静态资源 Worker）**，因此线上由 Cloudflare 边缘直接服务；代码仓库为 `https://github.com/NHPPX-W/Gagadodo`。推送 `main` 后等 Cloudflare 部署完成，强刷并检查 `https://gagadodo.com/`；如同时接了 Vercel，Vercel 也会自动构建，以 Cloudflare 为准。

- 新文件（`covers-en/`、`covers-douyin/`、`resume-en.pdf`、`_headers` 等）必须一并提交。
- **缓存**：`_headers` 放在站点根目录。Cloudflare 静态资源会读取它；若某托管商不识别，用 Cloudflare → 缓存 → Cache Rules 对同一批路径设置 Edge TTL / Browser TTL。
- `vercel.json` 仅作 Vercel 备用；历史上 Vercel 对静态文件仍返回 `max-age=0`，实际边缘缓存由 Cloudflare HIT 承担。
- 可选的备用部署：GitHub Pages（需 `.nojekyll` 与自定义域名/根仓库）、Vercel、Cloudflare Pages；均为纯静态，构建命令为空，输出目录为仓库根。

## 性能与低端设备

**v10 新增**：
- Hero 桌面 DPR ≤1.3、低端 ≤1.0；灯 4/3 盏；滚动翻板块暂停 3D；premium 才预热/预编译第二角色。
- Inventions 桌面/中端 DPR ≤1.25、低端 ≤1.0；关闭低端抗锯齿；房间球体 40×24 / 28×16；低端不预热邻居；粒子/效果降频。
- 3D 加载浮层（`guga-thinking.webp` + “咕嘎还在想…/Guga is still thinking…”）；ready 后 canvas opacity+scale+blur 淡入；失败回退海报。
- 封面统一 `CoverImage`：占位图 + fade/scale 渐入 + 错误回退；首屏 eager、其余 lazy。
- 更早抖音 44 张封面全部本地化（720×405 WebP）；英文封面 85 张全部本地（64 张本地英文封面 + 21 张 TikTok 源封面）。

**v9 既有**（详见 `PERF.md`）：Draco 17 个 GLB 24.2→4.63 MB；room 698→61 KB；108 中文封面 6.81→2.82 MB；3D 自动加载只给桌面高性能；移动/低端默认海报、点「3D 形象」按需加载；`/resume` 与法律页关闭预取避免静态导出 404。线上 Lighthouse 移动：Performance 36→72、LCP 5.9→4.7s、TBT 1890→70ms、首屏传输 10.6MB→0.77MB；桌面 87。

> 手机首次看到的是海报，这是刻意的性能策略，不是功能缺失；点「3D 形象」/动作/贴纸/拖动/三视图即可加载完整 3D。Inventions 的 15 件、房间、360°、演示、索引、搜索、音效全部保留。

## 更新网站

1. 在制作工程执行 `python tools/export_blue.py`（产物 `dist/gagadodo-play.zip`，其中 `gagadodo-play/web/` 即站点；脚本会把 `_headers`、`vercel.json` 放到站点根）。
2. 用 `web/` 内容覆盖本仓库（保留 `.git/`、`.gitignore`、`.gitattributes`、`.nojekyll`、`README.md`、`PERF.md`）。
3. `git add -A && git commit -m "..." && git push`。
4. 等 Cloudflare 部署完成；验证首页、`/resume/`、`/copyright/`、中英切换、`_headers` 缓存头。

## 内容、版权与隐私

- 文字、角色、自制 3D、网站代码：© 2026 吴锦源（Ryan Wu）。
- **非官方同人二创**：本站与 SHIFT UP CORP.、Bushiroad、Hypergryph 等权利人无隶属/授权关系；Doro 及相关角色权利归原权利人；本站不销售周边、不提供付费内容；如权利人要求会调整/移除。完整声明见 `/copyright`。
- **AI 辅助制作**：动画/图像/声音/音乐部分使用生成式 AI 工具辅助（即梦/可灵/Midjourney 等），经人工策划、筛选、修改与剪辑；网页与交互使用 AI 编程工具辅助。详见 `/copyright`、`/colophon`。
- **配乐/声音**：617550 已核实来自 Pixabay；其余曲目与咕嘎声音来源仍在逐首核对；如权利人异议会替换/移除。
- 建议公开前确认：`咕咕嘎嘎.MP3` 声音来源与授权、其余 9 首 BGM、中文手机号/微信是否必须公开（英文版已隐藏）。
- 108 条 B 站作品、44 条更早抖音作品、85 条 TikTok 作品仅以封面/链接/数据索引呈现，视频文件不在本仓库。
- 评分与留言只保存在访问者浏览器本地；静态站无后台、不上传。

## 联系

- 网站：<https://gagadodo.com>
- 中文：jenyuan2026@163.com · B 站 <https://space.bilibili.com/190822498> · 抖音（见站内）
- English / TikTok：wuj7107@gmail.com · <https://www.tiktok.com/@gugugagaanddoro>
