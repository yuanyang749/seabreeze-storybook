# 海风绘本馆 · Seabreeze 2.5D Storybook Library

零构建、纯前端原生的 **2.5D 立体有声手绘绘本合集**，涵盖 3 大题材系列、共 6 本不同艺术风格与交互配乐的六幕立体跨页故事书（各含第一集与第二集）。

- **在线体验（GitHub Pages）**：https://yuanyang749.github.io/seabreeze-storybook/

---

## 馆藏书目

| 序号 | 书名 | 艺术风格与装帧 | 音乐与氛围 | 章节与彩蛋 |
| :--- | :--- | :--- | :--- | :--- |
| VOL.01 · EP.01 | **海风坡道上的风车烘焙坊** | 吉卜力暖阳水彩 · 靛蓝布面烫金 (`linen-foil`) | 海风钢琴 (`seaside-piano`) | 6 幕 / 16 枚海风彩蛋 |
| VOL.01 · EP.02 | **海风坡道上的风车烘焙坊 Ⅱ** | 吉卜力夏日海岛水彩 · 靛蓝布面烫金 (`linen-foil`) | 海岛尤克里里 (`island-ukulele`) + 温柔海浪底噪 | 6 幕 / 16 枚海岛邮戳 |
| VOL.02 · EP.01 | **雨巷茶馆与云游小狐狸** | 东方青绿水墨 · 宣纸靛青线装 (`ricepaper-stitch`) | 江南古韵 (`jiangnan-guzheng`) + 细雨底噪 | 6 幕 / 16 枚水墨印记 |
| VOL.02 · EP.02 | **雨巷茶馆与云游小狐狸 Ⅱ** | 东方青绿水墨 · 宣纸靛青线装 (`ricepaper-stitch`) | 山涧竹笛 (`bamboo-flute`) + 溪水底噪 | 6 幕 / 16 枚秋茶墨印 |
| VOL.03 · EP.01 | **极光列车与冬夜森林驿站** | 北欧冬夜版画 · 墨绿绒面烫金 (`forest-gilt`) | 冬夜八音盒 (`nordic-musicbox`) + 炉火底噪 | 6 幕 / 16 枚星夜火漆 |
| VOL.03 · EP.02 | **极光列车与冬夜森林驿站 Ⅱ** | 北欧冬夜版画 · 墨绿绒面烫金 (`forest-gilt`) | 极夜钢片琴 (`polar-celesta`) + 雪风底噪 | 6 幕 / 16 枚极夜星章 |

---

## 核心特性

- **2.5D 实体精装书引擎**：封面、立体跨页、书脊凹槽与封底共用同一套 3D 透视结构，零白缝无缝翻页。
- **统一手势与桌面交互**：支持桌面/移动端左右滑动翻页、空格键折平/展开纸艺、热区彩蛋触发与「✕ 返回本幕」手动关闭。
- **默认开启有声沉浸体验**：融合实录书页拟音与 Web Audio 分书主题配乐、粒子特效，翻书与彩蛋实时存档到 `localStorage`。
- **数据驱动与防穿帮 QA**：新增书册只需增加独立 `books/<id>/book.json` 并在 `books/catalog.json` 注册，遵循 [`docs/continuity-qa-guide.md`](docs/continuity-qa-guide.md) 防穿帮巡检规范。

---

## 本地运行

```bash
python3 -m http.server 4173
```

随后在浏览器访问 `http://127.0.0.1:4173/`（或使用直链参数 `http://127.0.0.1:4173/?book=ink-teahouse-2`、`?book=aurora-train-2`）。
