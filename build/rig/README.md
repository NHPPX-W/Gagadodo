# 角色资产的重建和校验

输入为用户提供的 v15.1c 站点中两份原始 GLB。保留原外形和贴图，在中性网格上计算权重，然后建立各自的层级和逆绑定矩阵，生成新动作。站点运行时不需要 Blender 或 Python。

| 角色 | 文件字节数 | 三角面 | primitive | 骨骼 | 动作 |
| --- | ---: | ---: | ---: | ---: | --- |
| 吴锦源 | 1,144,676 | 48,438 | 1 | 20 | Idle、Wave、Bow、Nod、Show、Look、Welcome、Relax、Survey、Explain |
| 咕嘎 | 955,088 | 157,550 | 11 | 11 | Idle、Wave、Bow、Nod、Show、Look、Cheer、Spin、Welcome、Hop、Peek、Waddle |

## 两套骨架

- 吴锦源保留原始袖口与躯干分区作为腋下边界提示，重新计算肩、肘、手腕、头颈和腿部的权重。按重合顶点跨 UV 接缝平滑，保留每点最强的四个影响。骨架由 Root、Hips、Spine、Chest、Neck、Head 和左右 Shoulder、UpperArm、Forearm、Hand、Thigh、Shin、Foot 组成。手指随手掌整体运动。挥手主要由肘和腕驱动，展示用掌心朝上的引导动作，鞠躬时脚掌落地。
- 咕嘎采用独立非人形骨架。Root 下设 BodyGroup 和 FeetGroup。BodyGroup 下接 HeadGroup、TailGroup、LeftFin 和 RightFin。两片鳍各有一个末端骨 LeftTip、RightTip，仅作轻微随动。FeetGroup 下设 FootLeft、FootRight。躯干下缘向脚根过渡，鳍根、鳍尖和尾根各有渐变权重，新增内领衔接头壳与身体。旋转动作作用于整个 Root，脚和身体同步。没有套用人的脊柱、肘腕或手指动作。
- 咕嘎保留原始面部贴图。新增独立上下眼睑和弧形睫毛，Blink 只作用于 Lids，面部底层不受眨眼影响。Portrait.Smile、Brow.Lift 可独立叠加。眼睑闭合按原脸部曲面采样深度及法线。细看高倍半闭眼时能看到轻微的眼睑与脸颊色差。
- 为降低上传与渲染成本，咕嘎合并了相近材质，单角色 primitive 从 36 降到 11。新增眼睑及内领后，三角面比原来的 154,430 增加 3,120。动作取舍优先考虑网站上的实际用途，旧版的跳舞、蹲下等片段没有继续打包。

## 在 macOS 上重建

在本目录运行。准备 Python 3、NumPy、SciPy 和 Blender 5.2。默认读取 /Applications/Blender.app 内的 Draco 库，其他平台可用环境变量 DRACO_BRIDGE 指向与本地 Blender 匹配的 Draco bridge 动态库。不要将源目录和输出目录设成相同路径。

```sh
python3 rebuild.py /path/to/v15.1c/web/models /path/to/new/web/models
python3 check.py /path/to/new/web/models
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 5 --python-exit-code 1 -P views.py -- /path/to/new/web/models /path/to/previews --size 1200 --samples 26
```

views.py 生成透明 WebP 三视图和海报。另传 `--shots eye0 eye25 eye50 eye75 eye100` 可检视眨眼五个位置。选择需要的图再放进 web/media/characters。

## 已执行的检查

脚本解码交付的 Draco 顶点，检查索引、逆绑定平移、法线与坐标的有限值、每个顶点的归一化权重整数和 65535、各片段时间递增、四元数长度及首末帧与初始姿态一致。Root 作为层级节点，不直接占用顶点权重。用 Blender 5.2 背景模式导入并渲染角色，抽查挥手、引导、鞠躬、侧看、咕嘎转身与独立眼睑。这里的几何校验不代表所有浏览器与显卡的实机帧率。

另用本地 Chromium 和网站的 Three.js 解码器做了模型实测。睁眼、闭合 25%、50%、75% 和完全闭眼五档均能独立显示，眼皮边缘使用透明过渡，原来的深色纹理拉伸未复现。

## v18 的网页交互

GLB 继续使用以上两套蒙皮和绑定。在 `web/js/actor.js` 里从原动作派生另一侧的展示动作 Present，镜像四元数时同时交换两侧骨骼名称。Review 和 Acknowledge 分别基于转头、点头做时长和注视方向的变化。头部骨骼每帧从混合后的局部姿态叠加小幅视线跟随，下一帧采样前恢复，避免偏移累积。以上变化在网页运行时生效。单独打开 GLB 仍是表中列出的原始动作数量。

吴锦源的新片段分别负责入场致意、靠近衣袋的放松姿态、环顾和讲解。咕嘎增加迎宾、小跳、探头和摇摆，跳跃使用根节点位移曲线。节奏由手工关键姿势和插值生成，没有引入外部动作包。模型没有可张开的衣袋或独立手指骨骼。运行时使用持续循环的 Idle 和按权重混合的短动作，后来的手势可打断前一次讲解。触屏和弱网可以主动开启模型，系统减少动画时不自动切换待机姿势。
