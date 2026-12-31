# 作品收录与每五期更新

## 2026 年 12 月 31 日核对结果

公开作品共 122 条。主线 1 至 60 集齐全，第 8 集两段分别保留。两条同为第 10 期的短片标题和视频 ID 不同，按实际发布先后排列。

| 纳入依据 | 数量 | 前端行为 |
| --- | ---: | --- |
| B 站与抖音均有视频直链 | 71 | 两个平台分别跳转原帖 |
| B 站有原帖，抖音作者合集有对应标题及集序 | 34 | 抖音按钮标明合集内的准确序号，使用平台分集链接 |
| B 站首条作品之前的抖音内容 | 17 | 仅展示抖音入口，16 个原帖地址和 1 个合集分集地址 |
| 两边未能对应或首日时刻待核 | 34 | 仅在本地 pending.json 保留 |

早期的两条星际故事《环嘎嘎多多（1）》和《平行咕嘎（1）》由抖音作者合集补录。两条缺少独立封面，使用原站占位图。未知的播放量、互动数据、时长留空。站内的 98 份分镜提示词和 72 份故事脚本来自用户原包，不为缺稿的作品补造文本。

### 证据和边界

- 原包 v15.1c 的首页数据含 108 个 B 站视频、44 条另列的抖音记录和 19 对明确视频直链。原站抖音搜索页、相近发布日期、单独的 TikTok 记录均不作配对依据。
- 旧工程的 `sources/bilibili-videos.json` 显示 B 站首条为 [《料理咕嘎》](https://www.bilibili.com/video/BV1AeJP6NEJN)，北京时间 2026 年 6 月 14 日 19 时 42 分 25 秒。抖音同日的《音乐分享（15）》只有日期，其 ID 对应的创建时间不能证明实际发布时间，先留在待核区。首次上线日期以前已确认的抖音作品全部保留。
- [B 站作者空间](https://space.bilibili.com/190822498/upload/video) 与 B 站原帖元数据确认漏收的 [第 51 集](https://www.bilibili.com/video/BV1tRWi6yEvC)、新增的 [第 59 集](https://www.bilibili.com/video/BV1A52MzfEHK) 和 [第 60 集](https://www.bilibili.com/video/BV1m42CziESF)。对应 [第 51 集抖音](https://www.douyin.com/video/7707576463205109007)、[第 59 集抖音](https://www.douyin.com/video/7724695930762562826)、[第 60 集抖音](https://www.douyin.com/video/7725075587395620123)。这三条封面使用作者 B 站公开投稿封面转 WebP。
- 通过 [抖音作者主页](https://www.douyin.com/user/MS4wLjABAAAAx_3gBTTym65DeJTDe1sBSKrd123c99LfKx75ios42xabI6CCDQm1K3EXrnYGwxQ2) 的「合集」和单集关联列表核实 B 站同名内容。主要依据为 [小剧场](https://www.douyin.com/collection/7662400514994210825/1)、[短视频](https://www.douyin.com/collection/7712306555479148584/1)、[小咕嘎剧场](https://www.douyin.com/collection/7694600956558477331/1)、[异世界](https://www.douyin.com/collection/7653388681814509583/1)、[星际](https://www.douyin.com/collection/7653388536955013154/1) 和 [加勒比](https://www.douyin.com/collection/7653388281983273014/1)。
- 合集序号与片名中的集数可能不同。比如合集含番外、序幕、分段。分集页面已抽查跳转，不能保证平台将来重排合集后链接保持不变。配对按公开标题、系列、集序和原站映射核实，未逐帧比较视频内容。
- 旧作品统计沿用原包快照。第 51、59、60 集为本轮核对时的 B 站统计。前端不会把不同平台的播放、收藏数据相加。
- `evidence.json` 记录各作品对照依据，`pending.json` 保留 6 条 B 站、28 条抖音待核记录。待核仅表示证据不足。原始待核条目的封面及文字材料留在 `archive/`。仅部署项目根目录的 `web/`。

## 使用方式

本地运行 Python 3.9 或更高版本，无额外依赖。脚本不登录平台，不联网抓取，也不推送或部署。添加一条已核对作品后运行更新命令，或将命令接在已有的构建任务中。

1. 把新作品的 WebP 封面放到 `web/media/covers/<BV号>.webp`。可选的文案放到 `web/content/prompts/<BV号>.txt` 和 `web/content/stories/<BV号>.txt`。
2. 在 `build/catalog/additions.json` 数组末尾追加记录。保留旧记录顺序。先比对作者、标题和实际内容，确认双平台都已发布后才把 `checked` 置为 `true`。同一条投稿的多个平台不重复计数。以下仅展示字段，尖括号内容需换成真实数据。

```json
[
  {
    "checked": false,
    "bvid": "<BV号>",
    "douyinUrl": "https://www.douyin.com/video/<抖音视频编号>",
    "date": "2027-01-01",
    "title": "<中文标题>",
    "titleEn": "<英文标题>",
    "category": "小剧场",
    "episode": 61,
    "unit": "集",
    "series": "episode",
    "order": 610,
    "duration": null
  }
]
```

3. 从项目根目录运行 `python3 build/catalog/update.py`。Windows 可使用 `py -3 build/catalog/update.py`。每满五条已确认记录才加入公开清单。若有 12 条已确认记录，会发布 10 条并保留余下两条排队。脚本会拒绝重复 BV 号、重复抖音链接、重复系列顺序、搜索页、缺失封面和误删已发布作品的变更。写入时用临时文件原子替换清单。
4. 运行 `python3 build/catalog/update.py --check` 校验公开清单，运行 `python3 -B build/catalog/test_catalog.py` 验证批次和异常路径。构建后按整站的部署说明更新。脚本本身只生成本地清单。按五期更新的控制点是运行脚本，未连接作者后台的实时发稿通知。
5. 需要日文、韩文标题时，可在 `web/data/titles.json` 以 BV 号为键补充 `ja`、`ko`，未补时使用英文标题。新发明的模型和三视图需要单独制作后录入 `web/data/inventions.json`，作品脚本不会虚构模型或来源。

可选的非负统计字段为 `views`、`likes`、`favorites`、`comments` 和 `danmaku`，均使用同一条 B 站原帖的数据。缺失时使用 null。时长 `duration` 的单位为秒。可选 `featured: true` 会加入代表作。

| 分类 | series | 顺序 |
| --- | --- | --- |
| 小剧场及主线中跨分类的集数 | episode | 通常是集数乘 10。同集下段加 1，序幕减 1 |
| 小咕嘎剧场 | little | 集数乘 10 |
| 短视频 | short | 期号乘 10，同号后发作品加 1 |
| 音乐分享 | music | 编号乘 10 |
| 番外与特辑、异世界、衍生故事、合集 | 具体子系列名，如 bonus、jelly、pea、star、christmas | 在同系列唯一的正整数，独立作品可省略 series |

若需要补入历史待核作品，可先恢复 `archive/` 中对应封面及文案，再核对 `evidence.json`、`pending.json` 与 `base.json`。用已有同类记录作模板，保持 `series`、`order` 的顺序唯一。修改基线只适用于历史更正。后续常规发稿放在 `additions.json`。
