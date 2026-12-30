# 性能优化说明 · gagadodo.com v10（2026-12-27）

> 目标：国内/弱网、低端设备上不卡；**功能和内容不缺失**。
> 代码位置：`E:\Gagadodo\gagadodo-launch-v9\02-网站与建模工程\site`；导出：`01-静态网站/web`；Git：`NHPPX-W/Gagadodo` 提交 `f67f47d`。

## 1. 结果（线上实测，2026-12-27 21:39）

| 指标（Lighthouse 12.8.2，移动模拟 Slow 4G + 4×CPU） | 优化前（v9） | 优化后（v10） |
|---|---|---|
| Performance | **36** | **72** |
| FCP | 3.6 s | 3.3 s |
| LCP | 5.9 s | **4.7 s** |
| TBT | 1,890 ms | **70 ms** |
| TTI | 13.3 s | **4.7 s** |
| 首屏传输 | 10,633 KiB | **765 KiB** |
| 首屏请求（大项） | `wu.glb` 8.65 MB、`room.jpg` 700 KB、4 张封面、3 个 JS chunk、174 KB 字体 | 字体 174 KB + CSS/JS；**无 GLB、无 room、无封面大图在首屏**（3D 后置） |
| 桌面（desktop preset） | 87 | **87**（FCP 1.2s / LCP 1.3s / TBT 0ms / 967 KiB） |

> 桌面分数持平（原 87），但首屏不再强制拉 8.6 MB 模型；3D 在首屏稳定后按需加载。移动从 36 → 72，TBT 降 96%。

## 2. 改了什么（不删功能）

### A. 3D 后置 + 低端/弱网策略
- Hero 首屏先显示 **57 KB 海报**（`wu-hero.webp`，LCP 元素），`<link rel=preload>` 提前发现；页面稳定后，仅当 **桌面 + 非低端（≥8 核 / ≥8GB）+ 非 2G/3G + 非省流量 + 非减少动态** 才自动挂载 3D（延迟 1.6s + `requestIdleCallback`）。
- **手机 / 低端 / 弱网默认只显示海报**；新增「3D 形象」按钮。点它、点任意动作/贴纸、拖动、三视图、近看都会按需加载 3D——**功能都在，只是不提前下载 8 MB 和编译 shader**。
- 3D 运行参数自适应：低端 DPR 1.05 / 关抗锯齿 / 减少 2 盏方向光 / 跳过第二角色预热与 `compileAsync`；桌面 DPR 1.45 / 保留完整灯光。滚出 Hero 仍暂停渲染。
- Inventions：低端/弱网下 `rootMargin` 从 260px 缩到 100px；不预取相邻模型（原先会逐步预热 15 件中的多件）；仍按需加载当前+切换目标；房间贴图、模型加载与 360°/演示/音效全部保留。
- 移动端 Hero 自动不加载 3D，因此 Lighthouse 移动跑的正是真实低端策略。

### B. 模型体积（Draco，80%+）
| 文件 | 优化前 | 优化后 |
|---|---|---|
| `models/wu.glb` | 8.43 MB | **1.90 MB** |
| `models/guga.glb` | 5.43 MB | **1.08 MB** |
| `models/inventions/*.glb`（15 件） | 10.34 MB | **1.65 MB** |
| **17 个运行时 GLB 合计** | **24.20 MB** | **4.63 MB（-81%）** |

- 用 `@gltf-transform/cli draco` 压缩（保留节点名/动画/形态键/绑定）；解码器**自托管**在 `public/draco/`（3 个小文件），不依赖 gstatic，国内/受限网络可解码。
- 对比过 meshopt（1.44 MB 更小），但它带 KHR_mesh_quantization，导致现有骨架包围盒量测/镜头取景异常（角色被放大切腿）；Draco 无此问题，故采用 Draco。
- 模型 URL 提升到 `?blue=10`（角色）/`?blue=4`（发明），绕开 Cloudflare 旧缓存。

### C. 图片
- `room.jpg` 3584×1792 / 698 KB → **`room.webp` 2048×1024 / 61 KB**；移除 CSS 里首屏就加载的 room 背景（3D 挂载时再加载）；`GugaRoom` 改读 webp。
- 108 张封面：1100px → 720px WebP q74，**6.81 MB → 2.82 MB**，均 27 KB；URL `?color=7` 绕开旧缓存；仍按可视区懒加载。
- 角色海报/头像/OG 保持原尺寸（已小）。

### D. 预取/404
- `/resume`、页脚法律页 `Link` 关闭 Next 预取（静态导出没有对应 `.txt`，原先产生 404 与控制台报错）；实测 0 个 4xx/console error。

### E. 缓存
- 新增 `vercel.json`：`_next/static`、`draco` 1 年 immutable；models 30 天、media/audio 7 天、content 1 天（stale-while-revalidate）。
- **实测**：Vercel 静态项目部署后 origin 对静态文件仍返回 `Cache-Control: public, max-age=0, must-revalidate`（模型无该头）；`vercel.json` 的 Cache-Control 未生效。实际生效的是 **Cloudflare HIT**（`cf-cache-status: HIT`），浏览器会 304 复验。若想浏览器长缓存，可在 Cloudflare → Caching → Cache Rules 对 `/models/*`、`/media/*`、`/audio/*`、`/_next/static/*` 设置 Edge TTL + Browser TTL；不配也不影响首次体积（已从 10.6 MB → 0.77 MB）。
- 本次改了模型/封面/room 的 URL 版本串，避免 Cloudflare 继续供旧大文件；HTML 走 revalidate，实测已更新到新版本。

### F. 其他
- Hero 3D 与 Inventions 使用相同 `getPerfProfile()`；新增 `src/lib/perf.ts`。
- 构建脚本 `tools/export_blue.py` 在 Windows 无符号链接权限时用目录 junction（`mklink /J`），导出可复现。
- 仓库新增 `vercel.json`、`draco/`、`PERF.md`。

## 3. 功能保留与验证

- 全部保留：2 角色/5 色贴纸/动作/近看/三视图、108 条作品（网格 + VHS 108 盒）、搜索/分类/排序/随机/分页、抽屉（提示词/故事/评分/评论）、15 件发明 + 房间工作台 + 360° + 自动旋转 + 演示 + 索引 + 搜索、换件方向动画、BGM + 音效、中英切换、隐私/条款/版权/无障碍/制作说明/评论/简历、404。
- 本地与线上 Playwright：Hero 3D（Draco 解码）、咕嘎切换、动作/三视图/近看、贴纸面板、人物切换、VHS 108、网格切回、抽屉、Inventions 3D/下一件/演示/索引 0015、BGM 加载、EN 切换、隐私页/简历页；**0 console error / 0 4xx**（本地静态与线上）。
- 移动：首屏 poster → 点「3D 形象」→ 3D；海报/3D 切换正常；无横向溢出。
- 线上 3D：`wu.glb` 响应约 5.0s、three chunks 1.3–1.6s（本机经 Cloudflare LAX + SwiftShader 软件渲染），约 15s 后进入 3D；真实 GPU 会快得多；**海报全程在，不会白屏**。这也是低端默认不自动加载的原因。
- 未做/遗留：移动无障碍 97（`target-size` 小按钮、语言按钮 aria-label 与可见文字不完全匹配，均为 v9 既有）；best-practices 81（1 个弃用警告）；源码 `npm run lint` 有 v9 既有的 9 errors/220 warnings（未阻断导出）；`www.gagadodo.com` 无 DNS；首次 3D 仍需下载 Three + 约 2 MB 模型（可继续做更低 LOD / 提前空闲预载）；`vercel.json` 缓存头未生效（见 E）。

## 4. 复现

```powershell
cd "E:\Gagadodo\gagadodo-launch-v9\02-网站与建模工程"
python tools/export_blue.py          # 产物 dist/gagadodo-play.zip（34.6 MB）
# 解压 gagadodo-play/web 覆盖 01-静态网站/web，保留 .git/.gitignore/.gitattributes/.nojekyll/README.md/vercel.json
cd "..\01-静态网站\web"
git add -A && git commit -m "..." && git push
```

- 原始未压缩模型备份：`02-网站与建模工程/assets/web-models-uncompressed-v9/`（24.2 MB）。
- 原始图片备份：`02-网站与建模工程/assets/image-originals-v9/`。
- 基准/结果：`qa/perf/before-live-mobile.json`、`after-live-mobile.json`、`after-live-desktop2.json`、`v12-*.png`、`live-*.png`。

---

## v10 追加（2026-12-28）：人物层/作品层/简历/模型加载与数据

- **3D 再降负**：Hero DPR ≤1.3（低端/移动 ≤1.0）、灯 4/3 盏、滚动翻板块暂停、premium 才预热/预编译；Inventions DPR ≤1.25/1.0、低端关抗锯齿、房间球体 40×24/28×16、低端不预热邻居、粒子降频。全部 15 件发明、360°、演示、自动旋转、索引、搜索、音效保留。
- **加载体验**：Hero/Inventions 加载时显示 `guga-thinking.webp` + “咕嘎还在想… / Guga is still thinking…” 浮层；ready 后浮层淡出、canvas opacity+scale+blur 渐入；失败回退海报。封面统一 `CoverImage`：占位图 + fade/scale 渐入 + 错误回退；首屏 eager，其余 lazy。
- **新增素材体积**：英文封面 85 张（约 1.73 MB，720×405 WebP）、更早抖音封面 44 张（约 0.68 MB）；均为按需 lazy，仅当前页可见封面加载。`resume-en.pdf` 约 0.6 MB，`resume.pdf` 约 0.8 MB（新版排版）。
- **数据**：中文 108 B 站 + 44 更早抖音 = 152；英文 85 TikTok；中文/英文统计数据、代表作排序见 `/works` 与 `src/lib/works.ts`。B 站代表作=views 降序（现有 15 部恰为 views Top 15）；TikTok 代表作=views 优先、likes 次序。
- **缓存**：站点根新增 `_headers`：`/_next/static`、`/draco` 1 年 immutable；`/models` 30 天；`/media`、`/audio` 7 天；`/content` 1 天（stale-while-revalidate）。Cloudflare 静态资源/Pages 会读取；若宿主不识别，用 Cache Rules 配同样路径。
- **验证**：`npx tsc --noEmit` 通过；导出 586 文件（约 38 MB zip）；本地 Playwright 1440/390 中英：优先代表作、英文 TikTok、更早抖音 44、封面占位、Ep51（无 matchedBvid）抽屉、TikTok 抽屉、简历中英与 PDF、版权页/页脚非官方声明；**0 console error / 0 4xx**。`/resume` 预取 404 已通过 `prefetch={false}` 修复。
- **未做/待确认**：声音来源与其余 9 首 BGM 授权核对；中文手机/微信是否公开；Cloudflare 双域名优选 IP（需第二域名）；`www` 解析；线上 Lighthouse 复测（网络侧由用户处理）。

---

## v11 追加（2026-12-29）：新模型绑定 / 程序化动作 / 加载与隐私

- **新模型**：Wu = 55k tri / 1.4 MB / 20 骨；Guga = 287k tri / 3.44 MB / 11 骨（只保留三视图中间那只正面 Guga；高保真保留鳍/肚皮/脸薄片，仅大壳减面）。Draco + 1024 PBR 贴图 + 0 animation clip；网页程序化骨骼驱动（rest quaternion + 世界轴偏移 + slerp/spring + idle 呼吸）。
- **动作**：Wu 5 通用 + 5 贴纸专属 + 5 部位；Guga 5 通用 + 5 贴纸专属 + 6 部位；部位点击用 SkinnedMesh raycast → 命中面 3 顶点 skinIndex/skinWeight 投票 → PART_INFO 区域；点击<6px vs 拖动区分；保留拖拽/三视图/近看/切人/贴纸/Esc/移动端。
- **性能策略不变**：低端/移动默认海报，点 3D 才加载；高/低端 DPR、灯光、暂停策略保留；Guga 287k tri 对低端较重，依赖默认海报策略与手动 3D；Wu 上臂 ≤30°、Guga Fin ≤6°/FinTip ≤6°（保观感，避免鳍根壳分离），可爱度由 Root 弹跳/转圈、Body 摆动、Head、Tail、Foot 承担；Head yaw ≤10° 避免背面帽内浅斑。
- **联系卡**：中文首页仅邮箱/抖音号/B站号（单行、可复制/外链）；英文邮箱/TikTok；手机/微信仅简历页；全站首页/法律页无号码字面量。
- **加载**：RouteLoading 点击即显示（简历/法律页等），6s/15s 兜底 + 重试/关闭；/resume loading.tsx 骨架；保留 prefetch=false 避免 RSC 404。
- **新资源**：新 GLB 两套、12 张新海报/图标（transparent WebP）；旧资源备份 `assets/characters/old-v10/`。
- 已知：Guga 鳍根内下缘仍有少量边条（限制角度后不明显）；尾根背面轻微折面；高保真面数较高；声音/BGM 授权、双域名优选 IP 仍待后续。
- 交付路径：项目从 D 盘移至 `E:\Gagadodo`；文档/脚本内路径引用已改为 E:。

---

## v12 追加（2026-12-29）：新绑定的吴锦源 / T-pose 咕嘎（换三视图尾）+ 放大 + 交互细节

- **新吴锦源**：源 `已绑定 吴锦源.glb`（448.5 MB，T-pose，UE 66 骨，含 30 指骨，2×8K 贴图）→ 84,000 tri / 66 骨 / 1.09 MB GLB；去掉 Icosphere；×0.01 米制；T-pose 烘焙成双臂自然下垂 rest（上臂 ±70° + 前臂旋前 roll +46° + 肘/腕微调 + 手指自然微屈）；主骨按合同改名，保留手指骨；albedo 2048 + normal 1024 JPEG；Draco。手部：修好掌心朝前/拇指权重疑虑（拇指隔离最大位移 2.3 mm）；红痕为源贴图非权重拉花；安全手势=张掌/摊手/半握/左拇指点赞，避免紧拳/捏合/右拇指大角度。
- **新咕嘎**：源 `咕嘎t pose .fbx`（T-pose，1.96M tri，4×8K 贴图）+ `三视图咕嘎.fbx` 中间 Guga 的同款**蓬松尾**；替换原细弯管尾并绑定（Root/Body/Head/Fin.L/FinTip.L/Fin.R/FinTip.R/Tail/TailTip/Foot.L/R）；臂/鳍烘焙成自然下垂 rest；窄肩企鹅轮廓；尾保留蓬松但**缩小到 0.72、向下弧 9°**，尾根埋入后腰、弧线连接；最终 262,309 tri / 3.45 MB；尾材质统一平滑 Tail/TailTip（Body 只保留隐藏根环）→ **摆尾/转圈不再裂层**；多轮修复腹裂/尾根/领圈/肩宽。
- **显示放大**：角色高度 2.54 → 约 2.90（+14%）；重调 pivot/相机/黄圈/平台/近景/移动端，头顶不顶 header。
- **交互细节**：Wu 9 区（head/hair/armL/armR/handL/handR/torso/legs/feet）+ Guga 10 区（hair/hat/beak/head/belly/bowtie/finL/finR/tail/feet）；hover tooltip 部位名、点击 ripple、同区连点轮换两套动作；**Spin** 按钮与 **Surprise** 随机；**双击人物**彩蛋（Wu Egg / Guga Egg）；鼠标 idle 跟随头部 ±6–7°；拖拽惯性/身体微倾；键盘 1–6；手指细节（安全）；保留所有旧功能。
- **模型 URL** 统一 `?v=14`（新 Wu/Guga/图标/海报）；新 GLB 在 `models/`，新海报 12 张 1450 透明 WebP 在 `media/characters/`；旧 v11 资源备份 `assets/characters/v11-backup/`。
- **验收**：0 console error / 0 4xx；Wu 9/9、Guga 10/10 部位（含背面 tail）；TailWag/TailTwirl/Spin 尾不再裂层（尾权重审计：tail-dom 40,707、body-dom 12,021 隐藏根环、mixed 0）；手指 Conservative ON；无残缺。
- **路径**：整个项目迁至 `E:\Gagadodo`（脚本/文档引用改 E:；D 盘不保留）。
- 已知：Guga 262k tri（低端默认海报/手动 3D）；尾根与后腰仍有轻微材质分界（物理无缝、视觉边界弱）；鳍大幅度仍有限（≤30°）；Wu 紧握拳/捏合/右拇指大角度不建议；中文首页已无电话/微信（仅简历保留）。

---

## v13 追加（2026-12-29）：吴锦源去手骨+大臂权重、咕嘎鳍/尾/表情、模型与代码再优化

**模型（同机前后）**
| 项 | v12 | v13 |
|---|---|---|
| Wu tri / verts / 骨 | 84,000 / 48,613 / 66 | **50,000 / 30,814 / 21（无 Hand/指骨）** |
| Wu GLB / 贴图 | 1.02 MB（实测 1,142,352 B）/ albedo 2048 + normal 1024 | **728,044 B（711 KB）/ albedo 1536 351 KB + normal 1024 67 KB** |
| Wu 上臂权重 | UpperArm.L 301.3、Shoulder.L 135.3、Forearm 吃上臂 | **UpperArm.L 463.2（主导 480）/ Shoulder.L 64.8（仅肩顶）/ 前臂+手归 Forearm**；肩→肘 UpperArm 1.00 |
| Guga tri / verts / 材质 / primitive | 262,309 / 523,197 / 2 / 2 | **114,308 / 203,239 / 1 / 1** |
| Guga GLB / 贴图 | 3,612,616 B / 6 张 1024 | **2,971,316 B / 3 张 1024** |
| Guga 表情 | 0 | **6 morph（Blink/Happy/WinkL/WinkR/Surprise/Smile，sparse）** |
| Guga Fin/FinTip | Fin 主导、FinTip 平均权重 0.07 | **Fin 主导整鳍 + FinTip 远端 ~35% 主导（尖端 0.80）** |
| Guga 尾 | 独立 Tail 材质/贴图（偏浅灰） | **并入 GugaBodyMat，与后背同色；小尾 0.72/下弧 9° 保持；Tail/TailTip 连续权重** |
| 两模型合计 | 4.75 MB | **3.70 MB（−1.06 MB / −22%）** |
| 完整静态包 | 40,486,348 B | **38,405,787 B（−2.08 MB / −5.1%）** |

**代码优化**
- DPR 高档 1.3→**1.2**（retina 画布 1110×1008→1024×931）；低端/移动 1.0。
- 灯：高档 4→**3**（hemi+key+fill，去掉暖 rim）、低端 3→**2**（hemi+key）；无阴影/后处理；`stencil:false`。
- `frameloop="always"` → **adaptive demand**：动作/拖拽/眨眼 invalidate 60fps；空闲 ~30fps；不可见/未选中暂停；骨骼采样 30Hz；只更新当前选中角色（隐藏角色跳过 pose/morph）；Guga 每帧仅 6 个 morph 值、变化时才写；复用 scratch 无每帧分配；DOM 20Hz、stats 2Hz。
- 预取：第二角色由“首角色加载后 1.6s”改为**纯 idle ≥6.5s 且无动作**，或鼠标 hover/focus 第二个角色按钮时立即预取；低端/移动不预取。
- 回归保留：低端/移动首屏海报、点 3D 加载、滚出/切后台暂停、Draco 自托管、加载浮层/失败回退。

**实测（SwiftShader 软件渲染、1440×1000、画布 854×776；绝对帧率低，真机 GPU 更高；同环境前后）**
| 场景 | 指标 | v12 | v13 |
|---|---|---|---|
| 低端 4c/4GB，点 3D | Wu 就绪 | 4,299 ms | **3,981 ms** |
| | Guga 就绪（切换） | 9,739 ms | **6,387 ms（−34%）** |
| | Wu 渲染 fps（__heroStats） | 20.9 | **25.3** |
| | Guga 渲染 fps | 5.5 | **8.0（+45%）** |
| 高端 8c/8GB，自动 3D | 自动挂载 | 2,772 ms | 2,782 ms |
| | 首角色就绪 | 6,970 ms | **6,153 ms** |
| | Wu fps | 12.3 | **16.3** |
| | Guga 就绪（切换） | 19,878 ms | **13,168 ms（−34%）** |
| | Guga fps | 2.4 | **4.1（+71%）** |
| Retina DSF2 | Wu 就绪 | 7,843 ms | **6,573 ms** |
| | Guga 就绪 | 22,355 ms | **13,914 ms（−38%）** |
| | Wu fps / DPR | 10.2 / 1.3 | **14.7 / 1.2** |
| | Guga fps | 1.8 | **3.5（+94%）** |
| 姿态 CPU | poseMs / frame | 0.26–0.31 ms | **0.11–0.17 ms** |
| 绘制 | Guga draw calls / tri | 2 / 262,309 | **1 / 114,308** |
| | Wu programs / tri | 2 / 84,000 | **1 / 50,000** |

- 证据：`02-网站与建模工程/qa/v31/perf-baseline.log`、`perf-baseline-stats.log`、`perf-v13.log`、`perf-v13.json`。
- 验收：Wu 9/9 区、Guga 10/10 区；handL `HandWaveL→HandFistL` 轮换；Fin 整鳍挥动、TailWag/TailTwirl 无裂层；6 morph/自动眨眼（reduced-motion 不自动眨）；移动端 390 可点/不溢出；0 console error/0 4xx。
- 已知：Guga 114k tri 仍偏重（低端默认海报/手动 3D）；表情为现有脸部几何形变；尾根与背部同材质同色、细看仍有高光/几何边界；`data-zones` 为旧调试投影（QA 用 `__heroPick`/hover）。

---

# v14 性能与加载（2026-12-30）

> 同机 Chrome SwiftShader 软件渲染 1440×1000。绝对值只用于同机相对比较，不代表真实 GPU 设备。数据来源：hero `02-网站与建模工程/qa/v32/perf-v14.json` vs `qa/v31/perf-v13.json`；lead 独立同机对比 `qa/v32/lead-perf-compare.jsonl`。

## 1. 模型/代码变化

| 项 | v13 | v14 |
|---|---|---|
| `models/wu.glb` / tri | 728,044 B / 50,000 | **1,146,156 B（+57%，含 17 段动画）** / 48,438 |
| `models/guga.glb` / tri | 2,971,316 B / 114,308 | **1,820,368 B（−39%，含 19 段动画+6 morph）** / 49,126（−57%） |
| 两角色 GLB 合计 | 3,699,360 B | **2,966,524 B（−19.8%）** |
| 两角色 tri 合计 | 164,308 | **97,564（−40.6%）** |
| `src/lib/characterActions.ts` | 109,217 B | **15,395 B** |
| 落地页 JS（v14） | — | 14 脚本 525,725 B 传输 / 1,853,578 B 解码（含 draco wrapper） |
| 静态 JS `_next/static` | 39 文件 2,375 KiB raw / 702 KiB gzip | **2,311 KiB raw / 688 KiB gzip**；页面 chunk 318→256 KiB |
| 打包 zip | 38,405,787 B | **38,262,147 B** |
| 贴图 | Wu albedo 1536 | Wu albedo 2048 q88 + normal 1024 q92；Guga albedo 2048（头部补色）+ normal 1024 |
| Draco | — | Wu 270,314 B；Guga 949,012 B；自托管解码器 wasm 192,420 B 不变 |

## 2. 代码改动

- 网页动画改用 Three.js `AnimationMixer`：直接采样 GLB 内嵌的 17/19 段 CC0 预设片段；删除全部程序化姿态/关键帧层（107 KB→15 KB）；只更新当前角色的 mixer（空闲约 30fps、动作按需）。
- 保留 v13 降负策略：DPR 高档 1.2 / 低端 1.0；灯 3/2；无阴影/后处理；`frameloop` demand 自适应；第二角色 ≥6.5s idle 或悬停预取；低端/移动默认海报、点击 3D 才加载；加载浮层、失败回退；`CharacterStage` 动态 import。
- 新增：触屏 `pointerdown` 记住部位、`pointerup` 拾取为空时回退（避免 Idle 中手移走导致 tap 落空）；手部 capsule 半径 = `Forearm` 长度×0.55（覆盖手+腕+袖口末端）。

## 3. 实测加载/帧率（v13 → v14）

**hero 记录（`qa/v32/perf-v14.json`）**
| 场景 | 指标 | v13 | v14 |
|---|---|---|---|
| 低端 4c/4GB、海报→点 3D | Wu ready / idle fps | 3.98 s / 25.3 | **3.01 s** / 19.0 |
| 低端 4c/4GB、海报→点 3D | Guga ready / fps | 6.39 s / 8.0 | **3.88 s** / **19.9** |
| 高端 8c/8GB、自动 3D | 进 3D / 首角色 ready | 2.78 s / 6.15 s | 2.74 s / **5.23 s** |
| 高端 8c/8GB、自动 3D | Guga ready / fps | 13.17 s / 4.1 | **5.81 s** / **12.5** |
| 高端 8c/8GB、自动 3D | Wu idle fps | 16.3 | 4.6*（采样与 Guga 预热重叠 + 宿主负载；rAF 10.7、samples=5，不作稳定对比） |
| Retina DSF 2、自动 3D | 首角色 ready / Guga ready | 6.57 s / 13.91 s | **5.44 s** / **4.85 s** |
| Retina DSF 2、自动 3D | Guga fps | 3.5 | **10.6**（DPR 1.2 / 1024×931 与 v13 相同） |
| 每帧 JS 姿态计算 | poseMs | 0.11–0.15 ms | **无**（指标已移除） |

**lead 独立同机对比（`qa/v32/lead-perf-compare.jsonl`，13:40，两版顺序各测一轮）**
| 场景 | v13 ready | v14 ready | v13 fps | v14 fps |
|---|---|---|---|---|
| 低端、点 3D | Wu 4,207 ms / Guga 7,240 ms | Wu 4,455 ms / Guga **5,243 ms** | Wu 24.4 / Guga 7.2 | Wu 13.2 / Guga **13.8** |
| 高端、自动 3D | Wu 6,180 ms / Guga 16,555 ms | Wu 7,306 ms / Guga **6,355 ms** | Wu 14.9 / Guga 3.2 | Wu 7.4 / Guga **10.9** |
| Retina DSF2、自动 3D | Wu 9,236 ms / Guga 15,489 ms | Wu **5,584 ms** / Guga **5,754 ms** | Wu 9.8 / Guga 3.2 | Wu 7.8 / Guga **9.0** |

- 两轮测量均 0 console error，请求均为 200（`wu.glb` 1,146,156 / `guga.glb` 1,820,368 / draco wasm 192,420）。
- **结论**：Guga 收益稳定且大（ready −28%~−63%，fps ×1.9–3.4）；Wu 的 ready 有快有慢（软件渲染下与缓存/预取/宿主机负载相关），**Wu idle fps 下降是实际代价**（hero 19.0 vs 25.3；lead 13.2 vs 24.4）：新 Wu 贴图 2048 + 17 段动画的 mixer 开销在 SwiftShader 下更重；真实 GPU 上帧率上限由 60fps rAF 决定，此差异以软件渲染相对值为准。
- Lead 终验：Wu ready 5.67 s（13:13 build，同脚本 v13 6.78 s）；Guga 切换 4.04 s（v13 13.06 s）；13:25 build：Wu ready 5.07 s 桌面 / 5.42 s 移动、Guga 切换 3.72 s、0 error。

## 4. 证据

- `02-网站与建模工程/qa/v32/perf-v14.log` / `perf-v14.json`、`qa/v31/perf-v13.json`、`qa/v32/lead-final-desktop.log`、`lead-retest.log`、`lead-perf-compare.jsonl`、`qa/v32/lead-report.md`。
- 模型/动画报告：`模型/RIG-REPORT-v14*.md`、`模型/ANIM-REPORT-v14-*.md`、`模型/anims/README.md`（来源/许可/片段清单/UI 映射）；更新说明 `v14-更新说明.md`。

---

# v15 性能与加载（2026-12-30）

> v15 = 吴锦源「先蒙皮→再绑定」+ 动作优化；咕嘎**只换回之前 AI 建模的 v13b 模型**（保留 19 段 CC0 动作/6 morph/交互）。页面外观未改版，仅模型/动作、`?v=17` 与 Guga AI 海报。宣传片按用户指示暂停。数据：`02-网站与建模工程/qa/v33/perf-v15.json`（Chrome SwiftShader 1440×1000；仅同机相对比较）。

## 1. 资源变化（v14 → v15）

| 项 | v14 | v15 |
|---|---|---|
| `models/wu.glb` | 1,146,156 B / 48,438 tri / 18 骨 / 17 段 | **1,207,044 B** / 48,438 tri / 18 骨 / 17 段（md5 32875b55…） |
| `models/guga.glb` | 1,820,368 B / 49,126 tri / 11 骨（S-pose）/ 6 morph | **3,100,748 B（+70%）** / **114,308 tri（+133%）** / 11 骨（AI v13b）/ 6 morph（md5 ce819710…） |
| 两角色 GLB 合计 | 2,966,524 B | **4,307,792 B（+45.2%）** |
| 两角色 tri 合计 | 97,564 | **162,746（+66.8%）** |
| Guga 贴图 | 2048 base + normal | 3 × 1024 JPEG（baseColor 122,059 / normal 25,998 / MR 40,372；与 v13b 逐字节一致） |
| Guga 材质 | doubleSided=false | **doubleSided=true**（v13b base 原样；KHR_materials_specular + MR） |
| Wu 贴图/材质 | albedo 2048 + normal 1024；doubleSided=true | 不变 |
| 静态 JS | 2,311 KiB raw / 688 KiB gzip | 未增（仅 query/版本变化；构建时间 14:24:49） |
| 打包 zip | 38,262,147 B | **38,845,544 B（+583,397）** |

## 2. 实测（v14 → v15）

| 场景 | 指标 | v14 | v15 |
|---|---|---|---|
| 低端 4c/4GB，海报→点 3D | Wu ready / fps | 3.01 s / 19.0 | **2.83 s / 18.7** |
| | Guga ready / fps | 3.88 s / 19.9 | **4.96 s / 7.6** |
| 高端 8c/8GB，自动 3D | 进 3D / 首角色 ready | 2.74 s / 5.23 s | 2.73 s / **5.09 s** |
| | Wu fps | 4.6*（采样受干扰） | 9.6 |
| | Guga ready / fps | 5.81 s / 12.5 | **8.19 s / 4.0** |
| Retina DSF2，自动 3D | 首角色 ready | 5.44 s | 5.33 s |
| | Wu / Guga fps | — / 10.6 | 8.2 / **3.3** |
| | Guga ready | 4.85 s | **9.24 s** |

- Wu：网格/贴图未变（48,438 tri / 1.21 MB），渲染负载不变，ready/fps 与 v14 同量级（软件渲染与主机负载波动；不宣称提升）。
- Guga：换回 AI 模型后明显变重（114k tri、3 张 1024、3.10 MB）——SwiftShader 下 ready 3.88/5.81/4.85 s → 4.96/8.19/9.24 s，fps 19.9/12.5/10.6 → 7.6/4.0/3.3。**这是用户明确选择"只换回 AI 模型"的直接代价**（v13 同款模型时同量级）；真机 GPU 会快得多，页面保留低端海报/点击 3D、延后预取、DRACO、DPR 1.2/1.0 等策略。本次按要求未擅自对 AI 咕嘎减面/降贴图；若要压性能，可后续做保脸减面或降贴图。

## 3. 稳定性 / QA
- Wu 9/9 部位 × 2 变体、Guga 10/10 部位（AI 版）全部通过；6 按钮、键盘、双击 Egg、Surprise、贴纸、拖拽、三视图/近景、移动端（Wu handL、Guga finL/finR/belly/feet）、无片段降级、reduced-motion 全过；**0 console error / 0 个 4xx**；页面实测加载 `wu.glb?v=17` 1,207,044（32875b55…）、`guga.glb?v=17` 3,100,748（ce819710…）。
- 证据：`qa/v33/lead-report.md`（lead 独立验收+性能）、`02-网站与建模工程/qa/v33/v15-report.md`（hero）、`v15-final-wu.log`、`v15-wu-variants.log`、`v15-guga-final.log`、`v15-mobile.log`、`v15-guga-mobile.log`、`v15-fallback.log`、`v15-reduced-motion.log`、`v15-loaded-assets.log`、`perf-v15.log/.json`。
- 模型/动作报告：`模型/RIG-REPORT-v15-wu.md`、`模型/ANIM-REPORT-v15-wu.md`、`模型/ANIM-REPORT-v15-guga.md`；更新说明 `v15-更新说明.md`。

---

# v15.1 性能与加载（2026-12-30，咕嘎模型更正）

> v15 的咕嘎误用了 v13b（11 骨/114,308 tri/3 贴图/6 morph）；v15.1 改为 `gagadodo-static.zip` 里**第一次 AI 建模的咕嘎**（154,434 tri，9 骨，8 网格/36 primitive/32 材质/1 JPEG，3 morph）。Wu 保持 v15（18 骨/17 段/48,438 tri）。`?v=18`。数据 `02-网站与建模工程/qa/v34/perf-v16.json`（Chrome SwiftShader 1440×1000；仅同机相对比较）。

## 1. 资源变化（v15 → v15.1）

| 项 | v15（v13b AI 咕嘎） | **v15.1（第一次 AI 咕嘎）** |
|---|---|---|
| `models/guga.glb` | 3,100,748 B / 114,308 tri / 11 骨 / 1 mesh | **1,226,736 B（−60%）** / **154,430 tri** / **9 骨** / 8 meshes / 36 primitives |
| guga 材质/贴图 | 1 材质 / 3 张 1024 JPEG | **32 材质 / 1 张 1024 JPEG（100,922 B）** + COLOR_0 顶点色 |
| guga morph | 6（Blink,Happy,WinkL,WinkR,Surprise,Smile） | **3**（Brow:Lift + Portrait:Blink,Smile,Lift；页面 blink/smile/lift） |
| guga 动画 | 19 段 CC0 | 19 段同名/同长 CC0（原模型自带 6 段已删除） |
| 浏览器 draw calls | 1 | **37**（36 primitive + 1；`__heroStats` 实测） |
| 浏览器统计 tri | 114,308 | **155,386**（GLB 154,430；差 956 为渲染统计口径） |
| `models/wu.glb` | 1,207,044 B / 48,438 tri | 不变 |
| 两角色合计 | 4,307,792 B | **2,433,780 B（−43.5%）** |
| 打包 zip | 38,845,544 B | **37,863,340 B（−982,204）** |
| 落地页 JS 传输/解码 | 525,742 / 1,853,672 | 525,860 / 1,854,087（≈不变） |

## 2. 实测（SwiftShader，1440×1000；hero `perf-v16.json`）

| 场景 | 指标 | v14 | v15 | **v15.1** |
|---|---|---|---|---|
| 低端 4c/4GB，海报→点 3D | Wu ready / idle fps | 3.01 s / 19.0 | 2.83 / 18.7 | **2.85 s / 18.2** |
| | Guga ready / fps | 3.88 s / 19.9 | 4.96 / 7.6 | **4.92 s / 8.9** |
| 高端 8c/8GB，自动 3D | 进 3D / 首角色 ready | 2.74 / 5.23 s | 2.73 / 5.09 s | 2.78 / **5.22 s** |
| | Wu fps | 4.6*（干扰） | 9.6 | **10.3** |
| | Guga ready / fps | 5.81 s / 12.5 | 8.19 / 4.0 | **8.24 s / 4.0** |
| Retina DSF2，自动 3D | 首角色 ready | 5.44 s | 5.33 s | 5.32 s |
| | Wu / Guga fps | — / 10.6 | 8.2 / 3.3 | **8.5 / 3.3** |
| | Guga ready | 4.85 s | 9.24 s | 9.29 s |

- **结论**：v15.1 的 Guga GLB 从 3.10 MB 降到 1.23 MB，但 draw calls 1→37、tri 114k→154k；**SwiftShader 下 ready/fps 与 v15 基本同档**（低端 4.92 s/8.9 fps vs 4.96 s/7.6 fps；高端 8.24 s/4.0 vs 8.19 s/4.0；Retina 9.29 s/3.3 vs 9.24 s/3.3）。相对 v14 的 49k S-pose 咕嘎仍更重，是换回第一次 AI 模型的固有成本；真机 GPU 上 37 个 draw call 的影响需实机复核（软件渲染只作同机相对比较）。
- Wu：网格/贴图/动作未变（1.21 MB、48,438 tri），ready/fps 与 v15 同档（软件渲染/主机负载噪声）。

## 3. 适配与 QA（全部通过，0 console error / 0 个 4xx）

- **模型**：`guga-v151.glb` 以 old-v10 Draco 版（第一次模型的压缩同版，1,136,284 B；与 zip 原版 rest EEVEE 像素差 mean ≤0.019/255、>8 差 ≤0.005%、少 4 tri）为静态容器；静态数据与 old-v10 逐字节一致；9 joints/8 meshes/36 prims/32 materials/1 JPEG/3 morph 保留；删除原 6 段动画，19 段 CC0 名/时长与 v15 一致；全 19 段 meshZmin **+0.0034 m**；Jump Root +1.315 m、Cheer +0.408 m、Spin 原地 +360°、Wave 抬画面左鳍、WaveL 抬画面右鳍、19/19 首尾闭合。报告 `模型/ANIM-REPORT-v151-guga.md`。
- **页面**：Guga 9 新骨契约；finL→RightFin/RightTip（画面右）、finR→LeftFin/LeftTip（画面左）；多网格 morph 组（`lift` 双通道、`blink`/`smile` 各 1）；`happy→smile .88+lift .22`、`wink→smile .68+lift .22`（无单眼 morph，降级）、`surprise→lift 1.0`、自动眨眼正常；`refinePart`/anchors 按第一次模型重校准（10/10 区稳定、背面 tail 8/8）；Guga 六张海报换回 zip 第一次版本；`?v=18`。
- **QA**：Wu 9/9×2、Guga 10/10×2（含 finL→WaveL/Flap、finR→Wave/Flap、背面 tail→Waddle→Spin）、6 按钮、键盘、双击 Egg、Surprise、贴纸、拖拽、近景/三视图、移动端（Wu handL；Guga finL/finR/belly/feet）、reduced-motion、无片段降级（静态 rest + morph 仍可用）、页面实际加载 md5（guga 1,226,736/94b5787d、wu 1,207,044/32875b55）——全部通过。证据 `qa/v34/lead-report.md`、`02-网站与建模工程/qa/v34/v151-report.md`、`perf-v16.json`、`v16-*.log`。

---

# v15.1b 手腕锁定（2026-12-30，咕嘎不绑手指、手腕不动）

> 用户要求："咕嘎的建模不要绑定手指，手腕不要动"。第一次 AI 咕嘎本来就没有手指骨（9 骨）；把 `LeftTip`/`RightTip`（鳍尖=手腕）在全部 19 段中锁死 rest，只保留肩部 `LeftFin`/`RightFin` 驱动整片鳍刚性摆动。**只改动画通道，静态数据不变。**

- **最终模型**：`models/guga.glb` = `guga-v151b.glb` **1,196,024 B / md5 `d2e8d338b32e1bf2fd9b0150a739e3a1`**（比 v15.1 的 1,226,736 B 少 30,712 B，纯通道减少）；Wu 不变 1,207,044 B / `32875b55…`；`?v=19`（避免旧 guga.glb 缓存）。
- **通道**：15 个片段（Flap, Fly, Wave, WaveL, Dance, Jump, Nod, Shake, ThumbsUp, Bow, Cheer, Spin, March, Crouch, Strut）×2 骨 = **30 条 LeftTip/RightTip rotation 通道删除**；19 段剩余鳍尖通道 0；其余非鳍尖通道与 v151 逐项哈希相同；静态数据（9 joints/8 meshes/36 prims/154,430 tri/32 材质/1 JPEG/3 morph/Draco 686,047 B）与 v151 逐字节一致；19 段名/顺序/时长不变。
- **数值**：19 段逐帧 LeftTip/RightTip 局部旋转相对单位 **0.00000°**、位移 **0.000000 m**；全 19 段 meshZmin 仍 **+0.0034 m**；Jump Root +1.315 m/末帧回 0；Cheer +0.408 m；Spin 原地 +360°；19/19 首尾闭合 0.000°（与 v151 相同，无回退）。
- **观感**：Wave/WaveL 由"鳍尖上折挥手"变为**整片直鳍从肩侧举保持再放下**；Flap/Cheer/Dance 鳍变直；ThumbsUp 为侧举保持；鳍根/尾根/头颈无裂不穿身；rest/材质/脸/Spin/Bow 不变。对照 `模型/out/v16b_guga_verify/sheets/`（before v151 / after v151b）；报告 `模型/ANIM-REPORT-v151-guga.md`（§0bis）。
- **页面 QA**：19 段/morph `lift/blink/smile`（channels lift2/blink1/smile1）；挥手→Wave、finL 画面右→WaveL、finR 画面左→Wave、背面 tail→Waddle→Spin、Egg→Dance+surprise、Surprise→lift、自动眨眼计数增长；6 按钮/键盘/贴纸/拖拽/近景/三视图/移动端（Wu handL；Guga finL→WaveL、belly→Jump）/reduced/降级；0 console error / 0 个 4xx；请求 wu 1,207,044、guga 1,196,024；`__heroStats` 155,386 tri / 37 calls（模型 154,430 tri/36 prims，渲染统计口径）。源码仅 `?v=18→19`（Hero/characters/StickerWall/InventionEffects 15:41:37），`CharacterStage`/`characterActions` 仍 15:08:04。
- **打包**：15:43:20 → `dist/gagadodo-play.zip` **37,850,446 B**（v15.1 为 37,863,340 B）；588 文件；index `v=19` 6 处、v18/17/16/15=0。**性能**与 v15.1 同档（GLB 更小 30 KB；tri 154,430；37 draw calls；SwiftShader ready/fps 未观察到差异，沿用 `qa/v34/perf-v16.json` 作为同机参考）。
- **证据**：`qa/v34/lead_v151b_qa.py` / `lead-v151b-qa.log`、`lead_v151b_retest.py` / `lead-v151b-retest.log`、`qa/v34/v151b-*.log/.png`；模型 `模型/out/guga-v151b.glb`、`guga-v151b-animated.blend`、`v16b_guga_verify/`；说明 `v15.1b-手腕锁定说明.md`。

---

# v15.1c 转圈双脚随身体（2026-12-30）

> 用户反馈："咕嘎转圈圈的时候脚要和身体一起转，这个转圈圈脚都没动，只有身体转。"原因：第一次 AI 咕嘎的 `FeetGroup` 是 Root 下的独立兄弟骨（不在 BodyGroup 下），`Spin` 只给 BodyGroup +360°。

- **改法**：只在 `Spin` 里新增 1 条 `FeetGroup.rotation`（31 帧，1.0s）：取 `BodyGroup` 旋转的偏航分量（本地 Z）、置 x=y=0（保持脚水平），与 Body 同步转整圈；其余 18 段动画、静态几何/材质/贴图/morph/权重/rest 全部不变（与 v15.1b 逐字节一致）。`Spin` 通道 5→6（BodyGroup T/R、HeadGroup R、LeftFin R、RightFin R、FeetGroup R）；总通道 102→103。
- **最终模型**：`models/guga.glb` = `guga-v151c.glb` **1,196,848 B / md5 `7daf75a8d4eaa12ddf8482ee07ecfa7c`**（比 v15.1b +824 B：新 accessor/bufferView/sampler/channel 的 JSON 与 496 B 四元数数据）；Wu 不变 1,207,044 B / `32875b55…`；`?v=20`（避免旧缓存）。
- **数据验证（Lead）**：`Spin` 31 帧中 Body 与 Feet 的偏航每帧差最大 **0.00001°**；脚偏航 f0 −18°→f24 342°（累计 **+360°**）、f30 回 −18°，首末相同；脚四元数 x=y=0（无俯仰/横滚，保持水平）；FeetGroup 原点 xy 位移 0、z 高度不变；静态 JSON/二进制前缀与 v151b 相同；其余 18 段动画完全相同；19 段名/时长不变；9 joints/154,430 tri/32 材质/1 JPEG/3 morph。
- **页面 QA**：键盘 6 / 「转圈」按钮均能进入 `Spin` 并在 1.0s 后回 Idle；0 console error / 0 个 4xx；`guga.glb?v=20` 1,196,848/7daf75a8、`wu.glb?v=20` 1,207,044/32875b55；`__heroStats` 155,386 tri / 37 calls 不变；`qa/v35/lead-v151c-state.log`、`qa/v34/v151c-*.json/.log`（hero Blender 审计：v151b 脚偏航 0°→v151c 脚偏航 −18°→342°、脚原点位移 0、脚竖直高度不变）。
- **打包**：16:10:17 → `dist/gagadodo-play.zip` **37,850,678 B**（588 文件；index `v=20` 6 处、v19/18/17=0）。性能与 v15.1b 同档（只增加 1 条骨旋转通道；模型略大 824 B）。
- **证据**：`模型/work/v16c_spin_feet.py`（补丁）、`v16c_verify.py`、`模型/out/guga-v151c.glb`；`qa/v35/lead_v151c_spin.py`/`lead-v151c-spin.log`、`lead_v151c_state.py`/`lead-v151c-state.log`；hero `qa/v34/v151c-spin-blender.json`、`v151c-spin-channels.json`、`v151c-audit.json`、`v151c-report.md`；说明 `v15.1c-转圈说明.md`。
