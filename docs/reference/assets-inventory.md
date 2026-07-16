# 新素材包盘点报告

盘点范围：`client/src/assets/pixel/` 下 5 个新包
(FarmingCrops16x16 / Animals / PixelArtBird16x16 / butterfly-1.0 / TopDownBoat)

盘点方法：`find` 递归列目录 + Python PIL 读取每张 PNG 尺寸 / 用透明通道分析
sprite sheet 的帧网格（列/行分段）+ 目视放大检查每包代表帧。

---

## 1. FarmingCrops16x16 (josehzz, OpenGameArt, CC0)

**文件清单**：仅 2 个文件
- `Crop_Spritesheet.png` — 192×160px，16px 无边距网格 = **12 列 × 10 行**
- `README.txt`

**尺寸规律**：单张 sheet，12×10 个 16×16 格，全部格子非空（无留白）。
每行 = 2 种作物 × 6 格：`[成熟单体图标(portrait), 完整植株(挂在茎/藤上), 中型, 小型, 幼苗, 种子(散点)]`。
20 种作物 × 6 格 = 120 格，与 192×160 精确吻合。

作物顺序（行, 左列作物/右列作物）：
Turnip/Rose, Cucumber/Tulip, Tomato/Melon, Eggplant/Lemon, Pineapple/Rice,
Wheat/Grapes, Strawberry/Cassava, Potato/Coffee, Orange/Avocado, Corn/Sunflower

**license 摘录**：CC0 (`creativecommons.org/publicdomain/zero/1.0`)，商用个人皆可，署名非强制（建议注明
`opengameart.org/users/josehzz`）。**这是 5 包里唯一 license 条款最干净的一个。**

**文档小瑕疵**：README 称"first and sixth columns are portraits"，但实际目视确认是每 12 列行内
**第 1 列和第 7 列**（即每个 6 格作物块的首列）才是 portrait，第 6/12 列其实是"种子"散点图。文档描述与实际网格对不上，凭图定位更可靠。

**庭院元素发现（重点）**：
1. **葡萄棚架 / trellis**：第 6 行（0-idx row5）右半区块「Grapes」的第 2~5 格
   （像素区域 x:112–191, y:80–95，对应 `col7..col11, row5`）画的不是普通藤蔓，而是**一整套木制棚架（trellis/arbor）**——
   深棕色立柱 + 浅棕色横梁的框架结构，葡萄藤逐级爬满/爬空棚架，从枝繁叶茂到光秃木架。
   这是最接近"庭院栅栏/构筑物"的素材，但它是**焗死在葡萄生长动画里的美术**，不是独立可复用的 fence 贴图，
   要单独用作"栅栏"需要手动裁切/去背景处理，且棚架跨越多个 16px 格、和藤叶像素纠缠在一起。
2. **黄瓜藤支架**：第 2 行（0-idx row1）左半区块「Cucumber」5 个生长阶段里都带一根 **L 形木桩支架**，
   黄瓜藤缠绕其上——比棚架小、更像单株的园艺支柱（stake），同样嵌在作物美术里非独立文件。
3. 除以上两处，**全包没有独立的 fence / path / 花坛 / 水井 / 篱笆门文件**——用户记忆中的"庭院素材"目前只能在
   Crop_Spritesheet.png 内部的葡萄棚架与黄瓜支架里找到，两者都需二次裁切加工才能作为独立庭院装饰使用。

**儿童适宜性**：全部为卡通水果/蔬菜/花卉图标，无问题。

---

## 2. Animals (Stojkea, itch.io)

**文件清单**：35 个子文件夹、228 张 PNG，每张都是**单帧**（不是 sprite sheet），
文件夹名 = 物种，文件按 `xxx1.png xxx2.png ...` 编号 = 该物种一套动画的逐帧图。

**尺寸规律**：228 张全部为 **32×32px**，无例外。

**帧数统计**（部分物种拆成基础姿态 + "jump/curl" 变体文件夹，二者算同一物种的两套动画）：
Bat3 / Bear9 / Bee2 / Camel8 / Cat4+Cat jump7 / Chick6 / Cow8 / Deer6 / Dog8 /
Dolphin6 / Elephant6 / Fox6 / Frog4 / Goat8 / Horse10+Horse jump8 / Kangaroo9 /
Lizard6 / Monkey9 / Owl6 / Parrot6 / Penguin6 / Pig9 / Pigeon6 / Poisonous frog4 /
Rabbit5+Rabbit jump4 / Rat5 / Rooster6 / Sheep9 / Snake12 / Squirrel5 / Turtle5+Turtle curl in7

**去重后物种数：31 种**（Cat/Cat jump、Horse/Horse jump、Rabbit/Rabbit jump、Turtle/Turtle curl in
各算 1 个物种的 2 套动画），基本对应用户说的"32 种动物"。

**license 摘录**：**⚠️ 包内没有任何 license / readme / credits 文件**，35 个文件夹里只有裸 PNG。
无法从文件本身证实"Stojkea itch.io"的具体授权条款（免费个人/商用/署名要求），需要回源 itch.io 页面确认。

**庭院元素**：无（全部是动物本体，无背景/道具/栅栏元素）。

**儿童适宜性抽查**：抽查 Snake / Bat / Poisonous frog / Rat 四个"最可能引起不适"的物种——
全部是圆润卡通风格，无血腥/尖牙獠牙/恐怖元素，Poisonous frog 只是撞色鲜艳（粉红+红），
定性为**完全适合儿童**，无需替换或警示。

---

## 3. PixelArtBird16x16 (ma9ici4n, itch.io)

**文件清单**：仅 2 个文件，无 license/readme。
- `BirdSprite.png` — 128×48px = **8 列 × 3 行**，16×16 格，帧间无间距
- `BirdSpriteBig.png` — 1280×480px

**帧布局**（BirdSprite.png）：
- 第 1 行：仅前 2 格有内容（站立/idle 2 帧），其余 6 格透明
- 第 2 行：8 格连续的飞行扇翅动画（完整一套 fly cycle）
- 第 3 行：3 格降落/收翅动作

**BirdSpriteBig.png 关系核实**：尺寸恰好是 BirdSprite.png 的 **10 倍**（128×10=1280, 48×10=480）。
用最近邻缩小比对像素，约 7% 像素不同——说明它不是纯粹的最近邻放大导出，而像是**手工精修过的高分辨率版本**，
但内容/帧网格与小图完全一致，并非额外新帧。

**license 摘录**：**⚠️ 包内无任何 license / readme 文件**，同样需回源确认。

**庭院元素**：无。

**儿童适宜性**：卡通蓝色小鸟，无问题。

---

## 4. butterfly-1.0 (Jordan Irwin / AntumDeluge, OpenGameArt, CC-BY 3.0+)

**文件清单**：
- `PNG/16x32/butterfly.png` — 48×32... 实测 **48×128px = 3 列 × 4 行**，16×32 格
- `preview.png` (48×16)、`preview.gif`
- `source/butterfly-16x32.xcf`、`source/preview.xcf`（GIMP 源文件）
- `README.txt`、`LICENSE.txt`

**帧布局**：3 帧扇翅动画 × 4 个朝向（4 方向 × 3 帧），与用户描述完全吻合。目视确认色彩为
粉/黄/青撞色的卡通蝴蝶，可爱不违和。

**license 摘录**：OpenGameArt.org Attribution (OGA-BY) 3.0+，等价于可按 **CC-BY 3.0+** 条款再分发，
需署名 "Jordan Irwin (AntumDeluge)"，原始用途是为 Stendhal 游戏创作。**5 包中唯一 license 文本齐全、来源可溯的包。**

**庭院元素**：无（蝴蝶本体，无场景元素）。

**儿童适宜性**：无问题。

---

## 5. TopDownBoat (MinZinn, itch.io, 声称 CC-BY 4.0)

**文件清单**：4 类船 × 8 色（boat 只有 1 个无色变体）= 32 张 sprite sheet，无 license/readme/credits，
仅一个 `.DS_Store`（macOS 系统文件，非素材）。
- `boat/boat0001-sheet.png`（无色变体，1 张）
- `kayak/kayak_{black,blue,brown,green,purple,red,white,yellow}_0001-sheet.png`（8 张）
- `sailboat/sailboat_{8色}_0001-sheet.png`（8 张）
- `speedboat/speedboat_{8色}_0001-sheet.png`（8 张）
- `steamboat/steamboat_{8色}_0001-sheet.png`（8 张）

**尺寸规律**：
- `boat`、`kayak`、`speedboat` 的 sheet 均为 **448×448px**
- `sailboat`、`steamboat` 的 sheet 均为 **896×896px**（正好是前者的 2 倍分辨率，同一套帧布局的高清版本，非额外帧）

**帧布局**（透明通道分段分析确认）：统一 **7×7 = 49 格网格**（448 时格宽 64px，896 时格宽 128px），
用透明像素分段验证列/行边界精确落在整数格线上——49 个旋转朝向帧，用于船只 360° 平滑转向。
用户描述的"32/64px 船"对应的正是这两档分辨率导出（64px 格 vs 128px 格）。

**license 摘录**：**⚠️ 包内完全没有 license / readme / credits 文件**——用户转述"MinZinn itch.io，CC-BY 4.0"
无法从文件本身验证，是 5 包里文档缺失最严重的一个，必须回 itch.io 原页面核实条款和署名要求后才能正式使用。

**庭院元素**：无（水上载具，与庭院无关，仅在"混排是否违和"意义上参与目检）。

**儿童适宜性**：卡通木船/皮划艇/帆船/汽艇/蒸汽船，无武器无战斗元素，适合儿童。

---

## 意外发现汇总

1. **License 缺口**：Animals、PixelArtBird16x16、TopDownBoat 三个包**完全没有**任何 license/readme/credits 文件，
   仅剩用户口述来源，正式上线前必须回源核实（itch.io 页面可能随时下架或修改条款，建议截图存证）。
2. **FarmingCrops16x16 README 的列位置描述与实际网格不符**（见第 1 节文档小瑕疵），凭图定位可靠，凭文字会踩坑。
3. **没有找到独立的庭院素材文件**（无 fence.png / path.png / well.png / flowerbed.png 之类）——
   "看到过庭院素材"的记忆来源，目前唯一能对应上的是 FarmingCrops16x16 里 Grapes 生长动画自带的
   **葡萄棚架（trellis）** 和 Cucumber 生长动画自带的 **支架桩**，都是嵌入式美术、需二次裁切才能独立使用，
   不是即拿即用的"栅栏"素材。如果用户记忆中的庭院素材来自其他未下载的包，需要用户回忆具体是哪个素材站/包名以便追加下载核实。
4. **BirdSpriteBig.png 并非新增帧**，只是 BirdSprite.png 的 10 倍分辨率重绘版本（帧网格一致，像素细节有精修）。
5. **sailboat / steamboat 是 boat/kayak/speedboat 的双倍分辨率版本**，同一 49 帧旋转网格，不是不同的动画内容。
6. 未发现任何损坏 / 无法打开的 PNG。

---

## 代表物候选总表（能直接支撑的具象名词）

共 **58 个** 具象名词可由 5 个新包直接提供素材支持：

### Animals（31 个，32×32 单帧，来源 `Animals/<物种>/<文件>`）
Bat, Bear, Bee, Camel, Cat, Chick, Cow, Deer, Dog, Dolphin, Elephant, Fox, Frog, Goat,
Horse, Kangaroo, Lizard, Monkey, Owl, Parrot, Penguin, Pig, Pigeon, Toad(Poisonous frog),
Rabbit, Rat, Rooster, Sheep, Snake, Squirrel, Turtle

### FarmingCrops16x16（20 个，来源 `FarmingCrops16x16/Crop_Spritesheet.png` 裁格）
Turnip, Rose, Cucumber, Tulip, Tomato, Melon, Eggplant, Lemon, Pineapple, Rice,
Wheat, Grapes, Strawberry, Cassava, Potato, Coffee, Orange, Avocado, Corn, Sunflower

### 其他（7 个）
Bird（`PixelArtBird16x16/BirdSprite.png`）、Butterfly（`butterfly-1.0/PNG/16x32/butterfly.png`）、
Boat / Kayak / Sailboat / Speedboat / Steamboat（`TopDownBoat/*/*-sheet.png`）

### 与常见 CVC / 简单音标教学词的直接命中（约 11 个）
cat, dog, pig, fox, bat, rat, cow, owl, bee, corn, boat ——
其余如 hen / cup / bag / box / hat / map / net / bed / bus / duck / ant / ox / fish / crab 等
经典 CVC 词在这 5 包里**没有对应素材**（Chick/Rooster 可勉强替代 hen 但非严格对应）。
其余 47 个名词偏中高难度词汇（elephant/kangaroo/butterfly/pineapple/strawberry 等），
可用于覆盖 44 个音标中发音更复杂、需要多音节示例词的部分。

---

## 目检产出文件

- `catalog.png` — 5 包代表 sprite 分包分行拼版，4x 最近邻放大，白底 + 小标签
- `style-check.png` — Tiny Swords 草地 tile 背景 + 原生树/羊/骑士房参照 + 新包候选物
  分别以 2x / 4x 两行摆放，用于比对像素密度与色板是否违和
