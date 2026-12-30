# gagadodo.com · 嘎嘎多多 / 吴锦源（Ryan Wu）作品站（v15.1c 静态版）

> 吴锦源（Ryan Wu）的个人求职作品集 + 嘎嘎多多 / 咕嘎（Guga）宇宙档案馆。  
> 本仓库根目录即网站根目录（`index.html` 在根），可直接部署到任意静态主机。  
> **v15.1c（2026-12-30，咕嘎转圈时双脚随身体一起转）**：修复 Spin 只有身体转、FeetGroup 不转的问题——第一次 AI 咕嘎的 FeetGroup 与 BodyGroup 是 Root 下的兄弟骨，原 Spin 只给 BodyGroup +360° 偏航。现在在 `Spin` 里新增 1 条 `FeetGroup.rotation` 通道（31 帧，取 BodyGroup 偏航、零 pitch/roll，双脚保持水平）；数据验证身体/脚偏航每帧差 ≤0.00001°、脚偏航 -18°→342° 累计 **+360°**、首末相同；其余 18 段与静态数据逐字节不变。`guga.glb` **1,196,848 B / md5 `7daf75a8d4eaa12ddf8482ee07ecfa7c`**；`?v=20`。详见 `v15.1c-转圈说明.md`。
>
> **v15.1b（2026-12-30，咕嘎不绑手指、手腕不动）**：第一次 AI 咕嘎本来就没有手指骨（9 骨）；将鳍尖 `LeftTip`/`RightTip`（相当于手腕）在**全部 19 段**中锁死 rest——删除 15 个片段共 30 条 rotation 通道，只保留肩部 `LeftFin`/`RightFin` 驱动**整片鳍从肩刚性摆动**；静态数据与 v15.1 逐字节一致，19 段名称/时长不变，`guga.glb` **1,196,024 B / md5 `d2e8d338b32e1bf2fd9b0150a739e3a1`**；`?v=19`（避免旧缓存）；Wu 未动。代价：Wave/WaveL 变为"抬鳍侧举保持再放下"（无鳍尖上下摆），ThumbsUp 为侧举保持；仍 100% CC0 动作。详见 `v15.1b-手腕锁定说明.md`。
>
> **v15.1（2026-12-30，咕嘎模型更正）**：v15 误用了 v13b 咕嘎；**正确模型是 `gagadodo-static.zip` 里第一次 AI 建模的咕嘎**（`models/guga.glb` 5,690,252 B / md5 `73b1a363…`，154,434 tri、**9 骨** Root/BodyGroup/HeadGroup/LeftFin/LeftTip/RightFin/RightTip/TailGroup/FeetGroup、8 网格/36 primitive/32 材质/1 张 1024 JPEG、morph `Brow:Lift`+`Portrait:Blink,Smile,Lift`）。v15.1 用其 Draco 压缩同模型（old-v10，1,136,284 B，与 zip 原版逐像素几乎一致，少 4 tri）作静态容器，**删除原 6 段内置动画**，把现有 19 段 CC0 动作重定向到 9 骨 rig：`guga.glb` **1,226,736 B / md5 `94b5787d…`**、154,430 tri、3 morph（页面 blink/smile/lift）；页面适配新骨名、多网格 morph、表达式降级（happy→Smile+Lift、wink→Smile+Lift、surprise→Lift、无单眼 wink）、新拾取阈值与 Guga 海报换回 zip 第一次版本；`wu.glb` 保持 1,207,044 B / `32875b55…`；`?v=18`。详见 `v15.1-更正说明.md`。
>
> **v15（2026-12-30）**：**吴锦源先蒙皮→再绑定骨骼**重做（`work/v15_wu_skin.py` 在中性网格上从零算权重 + 12 次 Laplacian 平滑，再由 `v15_wu_bind.py` 建 18 骨并绑定；18 骨、48,438 tri 不变，v14.1 脸/颈修复保留）；**17 段动作优化**（Wave/WaveL 改用 RobotExpressive 屈肘挥手、ThumbsUp 屈肘举手示意、Robot 来源段叠 jsg idle 下身、Bow 幅度减半、Cheer 肩/躯干加强；仍 100% CC0 预设、无手写关键帧）；**咕嘎只换回之前 AI 建模的 v13b 模型**（114,308 tri / 11 骨 / 3×1024 JPEG / 6 morph，`guga.glb` **3,100,748 B**，19 段 CC0 动作重新承接到 AI 骨架，含颈部俯仰限幅与 Body 接地以适配旧模型头/身叠合壳）；`wu.glb` **1,207,044 B**；`?v=17`；Guga 海报换回 AI 版。详见 `v15-更新说明.md`、`qa/v33/lead-report.md`。
>
> **v14（2026-12-30）**：**换成新的 S-pose 模型并重新绑定**——吴锦源 `吴锦源 s pose.fbx`（48,438 tri，**18 骨**，无手/指骨，`wu.glb` **1,146,156 B**，含 17 段动画）与咕嘎 `咕嘎s pose.fbx`（49,126 tri，**11 骨**，`guga.glb` **1,820,368 B**，含 19 段动画 + 6 个表情 morph）；**咕嘎头部贴图补色**（masked-Gaussian 低频颜色归一，消除灰白斑驳，保留五官/缝线/灯泡/黄喙）；**所有动作 100% 改为 GitHub 公开 CC0 预设动作**（johnisking/free-3d-game-animations humanoid/bird、three.js RobotExpressive）下载后重定向 + 左右镜像，**不再有自写关键帧**；网页改用 Three.js `AnimationMixer` 播放 GLB 内嵌片段，删除程序化动画层（`characterActions.ts` 107 KB→15 KB）。模型/资源 URL 版本 `?v=16`。详见根目录 `v14-更新说明.md`、`模型/RIG-REPORT-v14.md`、`qa/v32/lead-report.md`。
>
> **v13（2026-12-29）**：**吴锦源骨骼重做**——去掉 `Hand.L/R` 与全部手指/leaf 骨（66→**21 骨**），手掌/手指并入 `Forearm`，按肩→肘→腕重刷权重（`UpperArm` 真正主导上臂/袖子，`Shoulder` 只肩顶；v12 是 `Forearm` 吃掉上臂）；**50k tri / 711 KB**，albedo 1536；网页动作改用肩+上臂+前臂整条链驱动，`Wave/Show/Cheer/HandWaveL/R` 等**大臂明显抬起**（`?v=15`）。**咕嘎 v13b**——鳍根内收下移、肩/胸 ×0.92、rest 放松低垂不耸肩；重排 `Fin/FinTip` 骨与权重（Fin 主导整鳍、FinTip 远端 35% 主导），**整条鳍从肩膀挥动+鳍尖弯折**；**尾巴并入身体同一 mesh/材质**（UV 映射到后背黑布料区、与背同色，删除独立 Tail 材质/4 张副本贴图），小尾 0.72+下弧 9°、摆尾无裂层；新增 **6 个表情 morph**（`Blink/Happy/WinkL/WinkR/Surprise/Smile`），网页自动眨眼、动作联动表情；**114,308 tri / 2.83 MB / 1 材质 / 1 draw**。**性能**：DPR 1.2、灯 3/2、demand 自适应（动作 60fps/空闲 ~30fps）、骨骼 30Hz、预取延后到 ≥6.5s idle 或 hover、只更新当前角色；两模型合计 4.75 MB→3.70 MB；软渲染实测切咕嘎 9.74→6.39s（低端）/19.9→13.2s（高端）、咕嘎 fps 5.5→8.0 / 2.4→4.1，0 error。角色显示高度约 2.90、放大保留；9 区/10 区点击、Spin/惊喜/双击 Egg/贴纸/三视图/近看/移动端/加载浮层/低端海报全部保留；联系卡/隐私沿用（中文邮箱+抖音+B站；英文邮箱+TikTok；电话/微信仅简历）。项目位于 **`E:\Gagadodo`**。详见根目录 `v13-更新说明.md`、`模型/RIG-REPORT-v13-wu.md`、`模型/RIG-REPORT-v13-guga.md`、`qa/v31/v13-report.md` 及 `v12-更新说明.md`。

## 这个版本有什么

- **中文**：B 站 108 条 + 更早的抖音-only 44 条 = **152 条作品**；B 站按播放/点赞领跑的 15 部代表作排序；更早抖音作品只展示抖音链接 + 抖音点赞/评论，不伪装 B 站数据。
- **英文（EN）**：整站切换为 **Ryan Wu** / **wuj7107@gmail.com** / **TikTok @gugugagaanddoro**；作品层切到 **85 条 TikTok 视频**、英文标题、英文封面（85 张本地英文封面）、TikTok 链接与数据（4.8 万播放 / 5,598 赞 / 246 粉）；代表作按播放优先、点赞次序排序。
- **人物层**：网站理念改为「求职作品集 + 咕嘎宇宙档案馆」；项目经历不出现“原创”，重点成绩/流程用 `**加粗**` 重点高亮；专业技能前置放大 + stagger 动画；5 色贴纸/切人物/动作/三视图/近看/拖动全部保留。英文联系卡只留邮箱 + TikTok（不公开中文手机/微信）。
- **简历**：重做排版与文案；大数字、重点高亮、时间线、能力卡、轻微入场动画；中英双语 PDF（`resume.pdf` / `resume-en.pdf`）；AI 辅助制作与创意归属如实披露；可打印 / 保存 PDF。
- **作品封面**：未加载/失败时显示 `咕嘎还在想…` 占位图；加载完成 fade + 轻微 scale，不硬切；首屏 eager、其余 lazy；中/英/更早抖音三套封面（108 / 85 / 44）。
- **3D**：Hero 与发明继续降负（v13：桌面 DPR ≤1.2 / 低端·移动 ≤1.0；灯 3 盏 / 低端 2 盏；`frameloop=demand` 动作 60fps、空闲约 30fps；骨骼 30Hz；第二角色预取延后到 ≥6.5s idle 或 hover 切换按钮；只更新当前角色）；低端/移动默认海报、点 3D 才加载；加载中显示 `咕嘎还在想…` 浮层，ready 后淡出、canvas 渐入；失败回退海报。3D 功能全部保留。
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
| `PERF.md` | 性能优化前后记录（v9–v15.1c；v15.1c 见文末） |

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
