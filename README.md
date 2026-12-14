# 敬新 の 宝可小百科 · 项目文档

宝可梦 PTCG 实用速查站，**纯静态**项目：无构建、无依赖、不跑服务器，仓库里每个 `.html` 双击（`file://`）即可打开。

> 文中所有代码/图片路径均相对**项目根目录**。

- 入口页：`index.html`
- 内容页：`html/standard-format.html`（H、I、J 赛制卡牌参考）、`html/weakness-resistance.html`（属性弱点 & 抗性速查）、`html/deck-sites.html`（卡组站点导航）
- 全站共用：公共页脚、右侧悬浮工具组、全屏宝可梦掉落特效

---

## 1. 目录结构

```
├─ index.html                    首页（卡片式入口）
├─ html/                         内容页（子目录页面，引用统一用 ../ 前缀）
│  ├─ standard-format.html       H、I、J 赛制卡牌参考
│  ├─ weakness-resistance.html   属性弱点 & 抗性速查
│  └─ deck-sites.html            卡组站点（左右两栏 4+4 站点卡片，图标已本地化）
├─ css/
│  ├─ common.css                 全局重置 + body 基础 + 公共页脚样式
│  ├─ floating-widgets.css       右侧悬浮工具组 / 圆形按钮 / 回顶动画
│  ├─ pokemon-fall.css           掉落容器与粒子 + 开关点亮色 + 宝可梦选择面板
│  ├─ home.css                   首页专属（卡片 480px、卡片内页脚）
│  ├─ standard-format.css        赛制页专属
│  ├─ weakness-resistance.css    属性页专属（环形选择器节点定位）
│  └─ deck-sites.css             卡组站点页专属（左右两栏 + 紧凑纵向排版 + 图标贴左卡片）
├─ js/
│  ├─ floating-widgets.js        通用悬浮工具组（返回主页 + 回到顶部，可被其他模块插入按钮）
│  ├─ footer.js                  公共页脚生成器（版权 + 链接组）
│  ├─ pokemon-sprites.js         掉落宝可梦池数据（15 组 472 只，首组「初代151」跨两列且为默认分组）
│  ├─ pokemon-fall.js            掉落特效 + 全局开关 + 分组选择设置面板
│  ├─ main.js                    通用页面交互（分类抽屉、data-href 跳转、目录高亮、侧栏折叠）
│  └─ weakness-resistance.js     属性页交互（环形选择、弱点抗性面板）
├─ img/
│  ├─ ui/                        界面图标（favicon、皮卡丘开关两态、回顶、首页卡片图标等）
│  ├─ types/                     10 个属性图标（type-*.png，属性页 + 赛制页基本能量共用）
│  ├─ sites/                     卡组站点页的外站图标（7 个站点 favicon / Logo，本地缓存）
│  └─ pokemon/                   掉落宝可梦池，按分组分子目录（15 个组共 472 只，目录名 = 分组 id）
│     ├─ eevee-family/ starters/ route-bug/ route-bird/ route-rodent/
│     ├─ electric-mouse/ goofy-faces/ baby/ paradox/ fossil/
│     └─ legendary/ mythical/ pseudo-legendary/ ultra-beast/
└─ docs/                          项目文档
   └─ 宝可梦分类对照清单.md        宝可梦池 15 组分类对照 + 全量图鉴号索引（由数据生成）
```

---

## 2. 页面清单（加载关系一览）

| 页面 | 作用 | CSS | JS | 页脚 |
| --- | --- | --- | --- | --- |
| `index.html` | 首页入口（三张导航卡片） | `common` → `floating-widgets` → `pokemon-fall` → `home` | `floating-widgets` → `pokemon-sprites` → `pokemon-fall` → `main` | 卡片内 `.home-footer`（**不接**公共页脚） |
| `html/standard-format.html` | 赛制卡牌参考（左侧目录 + 分类抽屉） | `common` → `floating-widgets` → `pokemon-fall` → `standard-format` | 同首页 + 末尾 `footer.js` | `<body data-footer-group="regulation">` |
| `html/weakness-resistance.html` | 属性弱点抗性（环形选择器） | `common` → `floating-widgets` → `pokemon-fall` → `weakness-resistance` | 同首页 + `weakness-resistance.js` + `footer.js` | 默认只显示版权 |
| `html/deck-sites.html` | 卡组站点导航（左右两栏卡片式外链） | `common` → `floating-widgets` → `pokemon-fall` → `deck-sites` | 同首页 + `footer.js` | 默认只显示版权 |

CSS 层叠顺序固定为：**公共基础 → 悬浮组件 → 功能模块 → 页面专属**，页面样式最后加载，覆盖优先级最高。

---

## 3. 文件功能说明

### 3.1 页面

- **`index.html`**：`.home-container`（`max-width:480px`）内含标题、三张 `.nav-card-btn` 导航卡片（`data-href` + `data-self="true"`，不用 `<a href>` 以屏蔽浏览器左下角链接预览条）、卡片内版权。三张卡片的图标分别是 `card.png`（30×30）、`shield-sword.png`（30×30）、`deck-sites.png`（34×27，横宽比图标不强制压成正方形）。首页刻意只显示「掉落开关 + 设置齿轮」两个悬浮按钮，没有返回主页与回到顶部。
- **`html/standard-format.html`**：左侧 `.side-nav` 目录（`position:fixed; left:16px` + `top:50%; translateY(-50%)` 竖直居中，6 个大类锚点，点「目录」标题可缩放成小胶囊）+ 若干 `details.category-drawer` / `details.sub-drawer` 分类折叠块，含规则说明黄框（`.rule-yellow-box`）、`.rule-flag`（f、h 深红标注）、`.energy-img-grid` 基本能量图。
- **`html/weakness-resistance.html`**：51 行纯结构，`.page-wrap` 包裹说明面板 + 环形属性选择器；9 个周边节点 + 1 个中心无色节点的位置全部由 CSS 的 `[data-type]` 规则给出（无内联 style）。
- **`html/deck-sites.html`**：`.site-columns` 两栏网格（左「中文站」4 条、右「外文站」4 条），每条为 `.site-card` 卡片式外链；同样用 `data-href` 而不用 `<a href>`，避免浏览器左下角链接预览条，`data-href` 未加 `data-self` 即在新标签页打开。
  - 卡片结构：`.site-badge`（站点图标，`img/sites/` 本地文件，绝对定位贴左 + 白底描边）+ `.site-body`（站名 / 域名 / 说明，全部居中）+ `.site-arrow`（悬停淡入，贴在右侧）。
  - 图标贴左但**不推挤文字**：卡片左右内边距固定为 62px，文字始终落在卡片中线上。
  - 纵向排布按「一屏放下 + 页脚完整可见」压缩（页面容器 20/22px 内边距、栏内 16px、卡片 11px、卡片间距 10px）；新增站点卡片时保持这套间距，否则低分辨率窗口会把页脚顶到折叠线以下。

### 3.2 CSS

| 文件 | 内容 |
| --- | --- |
| `common.css` | 全局 `*` 重置、`body`（纵向 flex、`min-height:100vh`、`#f0f4f8` 背景）、`.page-footer` 满宽页脚、`.footer-links` 窄屏换行 |
| `floating-widgets.css` | `.floating-widget-group`（右侧垂直居中，`gap:10px`）、`.floating-action-btn`（38×38 圆形）、`.widget-icon-img/svg`、`.back-to-top-btn` 显隐动画、窄屏 34×34 |
| `pokemon-fall.css` | `.pokemon-fall-container`（`fixed;inset 0;pointer-events:none;z-index:9999`）、`.falling-pokemon`（含 50px 上限）+ `@keyframes pokemonFall`、`.pokemon-toggle-btn.active` 点亮色、设置面板全套（含全部文字居中） |
| `home.css` | 首页卡片布局 + `.home-footer` |
| `standard-format.css` | 页内排版、左侧目录侧栏（贴左 16px、`top:50%` 竖直居中、含点击缩放 `.is-collapsed` 胶囊态）、抽屉卡片（1040px 宽）、`.text-block h2`、`.rule-yellow-box .rule-flag`、`.energy-img-grid .energy-img-item` |
| `weakness-resistance.css` | `.page-wrap` 容器、说明面板、环形选择器、`.property-selector-wheel .energy-img-item[data-type=…]` 九个节点 top/left、中心 `.center-node` |
| `deck-sites.css` | `.page-wrap`（1160px，纵向内边距 20/22px）、`.page-title`（下边框横线）、`.site-columns`（1:1 两栏，900px 以下单列）、`.site-card`（62px 左右内边距保文字居中）、`.site-badge` 站点图标（贴左、白底描边）+ `.site-badge--wide` 横版字标、`.site-arrow` 悬停淡入 |

### 3.3 JS

| 文件 | 职责 | 说明 |
| --- | --- | --- |
| `floating-widgets.js` | 创建悬浮工具组：内页「返回主页」+「回到顶部」，暴露 `window.FloatingWidgets` | 幂等 `mount()`；`addButton(btn)` 插到「主页之后、回顶之前」；自动判断 `../` 前缀；滚动 300px 展开回顶 |
| `footer.js` | 生成公共页脚（版权 + 链接组） | 读 `<body data-footer-group>`；`LINK_GROUPS` 配置化；空组不渲染；`data-no-footer` 可关闭 |
| `pokemon-sprites.js` | 导出 `window.POKEMON_SPRITE_GROUPS` 数据 | 15 组 472 只（首组带 `wide: true` 跨两列），纯数据无副作用 |
| `pokemon-fall.js` | 掉落粒子 + 开关 + 设置面板 | 依赖前两个模块；`localStorage` 记忆开关与分组 |
| `main.js` | 通用页面交互 | ①`details.category-drawer` 常开且点标题不收起、`sub-drawer` 状态记忆；②`[data-href]` 点击跳转（默认新窗口，`data-self="true"` 当前窗口，并支持 Enter / 空格）；③侧栏锚点平滑滚动 + 滚动高亮；④`#sideNavTitle` 点击缩放侧栏（展开 ⇄ 收起成小胶囊，过渡全在 CSS）。**靠 DOM 存在性判断，页面上没有对应元素时空转，可无脑引用** |
| `weakness-resistance.js` | 属性页交互 | `typeData`（名称/图标）、`typeRelations`（弱点/抗性）；点节点显示关系，点空白取消（点页脚区域除外） |

### 3.4 img（按用途分子目录）

图片总量 499 张 = `ui` 10 张（117 KB）+ `types` 10 张（934 KB）+ `sites` 7 张（143 KB）+ `pokemon` 472 张（512 KB），约 1.67 MB。

**`img/ui/`：界面图标**

| 文件 | 用途 |
| --- | --- |
| `favicon.png` | 浏览器标签页图标 |
| `pokedex.png` | 首页标题图 |
| `card.png` | 首页「赛制卡牌参考」按钮图标 |
| `shield-sword.png` | 首页「弱点 & 抗性」按钮图标 |
| `deck-sites.png` | 首页「卡组站点」按钮图标（三张扇形卡牌 + 精灵球，透明底） |
| `pokeball.png` | 赛制页 / 卡组站点页目录标题图 |
| `master-ball.png` | 赛制页大标题两侧 |
| `pikachu-outline.png` / `pikachu-filled.png` | 掉落开关关/开两态 |
| `scroll-top.png` | 回到顶部按钮 |

**`img/types/`：属性图标（10 张）**

`type-grass / fire / water / lightning / psychic / fighting / darkness / metal / dragon / colorless .png`
属性页环形选择器、赛制页基本能量共用同一套。

**`img/sites/`：卡组站点页图标（7 张）**

| 文件 | 对应站点 | 来源 |
| --- | --- | --- |
| `mik.png` | 第零区观测站 | `tcg.mik.moe/apple-touch-icon.png` |
| `pokemoncn.png` | 宝可梦卡牌（简中官网） | `pokemon.cn` 站点图标（300×300） |
| `asia.png` | 繁中（台湾 / 香港） | `asia.pokemon-card.com/favicon.ico` 内 128×128 帧 |
| `limitless.png` | Limitless TCG | 官方 `logo.png`（横版字标） |
| `cardforge.svg` | CardForge | `cardforgeapp.gg/icon.svg` |
| `jp.png` | 宝可梦卡牌官网（日） | `pokemon-card.com/favicon.ico`（卡背图标，32×32） |
| `pokecabook.png` | ポケカブック | 站点图标（192×192） |

图标全部本地缓存，页面不请求外站资源；台湾 / 香港共用同一张 `asia.png`。横版字标（Limitless）用 `.site-badge--wide` 按宽矩形展示，避免压进方块后糊成一团。

**`img/pokemon/<分组 id>/<图鉴编号>.png`：掉落宝可梦池（472 张，15 组）**

顺序即设置面板的卡片顺序：

| # | 子目录 | 分组 | 张数 | 收录范围 |
| --- | --- | --- | --- | --- |
| 1 | `gen1-151/` | 初代151 | 151 | 图鉴号 1–151 全收录；面板首张跨两列，未勾选任何分组时的默认池 |
| 2 | `eevee-family/` | 伊布家族 | 9 | 伊布及全部进化形 |
| 3 | `starters/` | 御三家 | 27 | 各世代最初的伙伴（三只全收） |
| 4 | `route-bug/` | 家门虫 | 36 | 每世代初始路线的虫，含完整进化链 |
| 5 | `route-bird/` | 家门鸟 | 25 | 每世代初始路线的鸟，含完整进化链 |
| 6 | `route-rodent/` | 家门鼠 | 18 | 每世代初始路线的鼠，含完整进化链 |
| 7 | `electric-mouse/` | 电气鼠 | 13 | 鼠类外形的电系 |
| 8 | `goofy-faces/` | 憨头呆脑 | 14 | 呆滞憨态的一批 |
| 9 | `baby/` | 宝宝宝可梦 | 19 | 内部 `is_baby` 标记 |
| 10 | `fossil/` | 化石宝可梦 | 25 | 图鉴分类栏即「化石宝可梦」 |
| 11 | `paradox/` | 悖谬宝可梦 | 22 | 古代种 + 未来种 |
| 12 | `mythical/` | 幻之宝可梦 | 23 | 需配信获得 |
| 13 | `legendary/` | 传说宝可梦 | 69 | 原一级神 25 + 二级神 46 合并 |
| 14 | `pseudo-legendary/` | 准神 | 10 | 600 种族值 + 三段进化 + 慢速成长 |
| 15 | `ultra-beast/` | 究极异兽 | 11 | UB 7 只 + 追加 4 只 |

文件名用图鉴编号（对应 PokeAPI 的 ID），中文名保留在 `js/pokemon-sprites.js` 的 `name` 字段里。
`大牙狸`（399）同时属于「憨头呆脑」与「家门鼠」，两个目录各存一份，互不影响。
家门虫（36）/ 家门鸟（25）/ 家门鼠（18）收录的是**完整进化链**：初始形态 + 全部进化形态，含分支进化的所有分支（如刺尾虫的甲壳茧线 → 狩猎凤蝶、盾甲茧线 → 毒粉蛾；土居忍士 → 铁面忍者 + 脱壳忍者），链内按进化顺序连续排列在 `js/pokemon-sprites.js` 中。同一世代有多种初期虫 / 鸟时全部收录：关都同时收绿毛虫线与独角虫线，神奥收圆法师线与三蜜蜂线，帕底亚收团珠蛛线与豆蟋蟀线、怒鹦哥与电海燕线；无进化的（怒鹦哥）单独一只。

---

## 4. 可引用项与用法

### 4.1 悬浮工具组（返回主页 + 回到顶部）

```html
<link rel="stylesheet" href="../css/floating-widgets.css">
<script src="../js/floating-widgets.js"></script>
```

- 根目录页面把 `../` 去掉。
- 首页（`index.html`）自动不显示这两个按钮，只创建容器。
- 其他模块要把按钮插进这个工具组时：

```js
// 插在「返回主页」之后、「回到顶部」之前
FloatingWidgets.addButton(myBtn);
```

- 可用属性：`FloatingWidgets.basePath`（`""` 或 `"../"`，拼图片路径用）、`FloatingWidgets.isHomePage`、`FloatingWidgets.group`（容器 DOM）、`FloatingWidgets.backToTopBtn`。

### 4.2 公共页脚

```html
<body data-footer-group="regulation">   <!-- 页面声明要用哪些链接组 -->
...
<script src="../js/footer.js"></script>
```

页面写法与效果：

| 写法 | 效果 |
| --- | --- |
| `<body>` 或无声明 | 只显示版权 `© BJ_Xin白敬新 · 版权所有` |
| `<body data-footer-group="regulation">` | 版权 + 赛制组 4 条链接（简中 / 繁中 tw / 繁中 hk / 日版） |
| `<body data-footer-group="custom">` | 版权 + 自建组（当前为空组，**空组不渲染链接**） |
| `<body data-footer-group="regulation,custom">` | 多组按顺序拼接，`|` 分隔符自动生成 |
| `<body data-regulation>` | 旧写法，等价于 `regulation` 组（保留兼容） |
| `<body data-no-footer>` | 完全不生成页脚 |
| 页面已有 `.page-footer` | 不重复插入 |
| `<div id="footer-slot"></div>` | 页脚挂到该位置，否则追加到 `body` 末尾 |

新增/修改链接只改 `js/footer.js` 里的 `LINK_GROUPS`，全站同步生效：

```js
var LINK_GROUPS = {
  regulation: [ { text: '简中赛制', href: 'https://…' }, … ],
  custom:     [ { text: '显示文字', href: 'https://…' } ]   // 往空组里加一条即生效
};
```

### 4.3 掉落特效（粒子 + 开关 + 分组设置）

```html
<link rel="stylesheet" href="../css/floating-widgets.css">
<link rel="stylesheet" href="../css/pokemon-fall.css">
<script src="../js/floating-widgets.js"></script>
<script src="../js/pokemon-sprites.js"></script>
<script src="../js/pokemon-fall.js"></script>
```

- 顺序要求：`floating-widgets.js` → `pokemon-sprites.js` → `pokemon-fall.js`。
- 自动添加两个按钮：开关（皮卡丘图标，点亮后蓝底）→ 设置齿轮（**仅开关点亮时出现**，紧跟开关下方）。
- 面板行为：15 个分组卡片多选（首张「初代151」跨两列，长度等于两个小卡片之和）、勾选即生效；「全选 / 清空」；不显示每组的只数；文字全部居中；点外部或 `Esc` 收起。
- 宝可梦图片**全部本地化**在 `img/pokemon/<分组 id>/`，不再请求网络；图片缺失时该粒子自动跳过，不会出现破图。
- 想只用数据不要特效：单独引用 `pokemon-sprites.js`，读 `window.POKEMON_SPRITE_GROUPS`。

数据结构（`file` 是**相对 `img/` 目录**的路径，使用方自己拼前缀）：

```js
window.POKEMON_SPRITE_GROUPS = [
  { id: 'gen1-151', name: '初代151', wide: true,
    sprites: [ { name: '妙蛙种子', dex: 1, file: 'pokemon/gen1-151/1.png' }, … ] },
  { id: 'eevee-family', name: '伊布家族',
    sprites: [ { name: '伊布', dex: 133, file: 'pokemon/eevee-family/133.png' }, … ] },
  …
];
```

`wide: true` 只影响面板卡片排布（跨两列），不参与数据筛选。

`js/pokemon-fall.js` 内部按页面位置拼前缀：根目录页面 → `img/<file>`，`html/` 子目录页面 → `../img/<file>`（即 `BASE_PATH`）。

| id | 名称 | 数量 |
| --- | --- | --- |
| `gen1-151` | 初代151（默认分组） | 151 |
| `eevee-family` | 伊布家族 | 9 |
| `starters` | 御三家 | 27 |
| `route-bug` | 家门虫 | 36 |
| `route-bird` | 家门鸟 | 25 |
| `route-rodent` | 家门鼠 | 18 |
| `electric-mouse` | 电气鼠 | 13 |
| `goofy-faces` | 憨头呆脑 | 14 |
| `baby` | 宝宝宝可梦 | 19 |
| `fossil` | 化石宝可梦 | 25 |
| `paradox` | 悖谬宝可梦 | 22 |
| `mythical` | 幻之宝可梦 | 23 |
| `legendary` | 传说宝可梦 | 69 |
| `pseudo-legendary` | 准神 | 10 |
| `ultra-beast` | 究极异兽 | 11 |
| — | 合计 | **472** |

### 4.4 通用页面交互（可选）

```html
<script src="../js/main.js"></script>
```

无需传参，按约定认领页面元素：

- `details.category-drawer` + `summary.category-title` → 分类块固定展开、点标题不收起
- `details.sub-drawer` → 展开状态存 `localStorage`（键 `sub_drawer_state_序号`）
- 任何元素加 `data-href="https://…"` → 点击新窗口打开（页脚链接即用此机制）
- 再加 `data-self="true"` → 改为当前窗口跳转（首页三张导航卡片用它；卡组站点页的站点卡片**不写** `data-self`，即新标签页打开）；不用 `<a href>` 是为了避免鼠标悬停时浏览器左下角弹出链接预览条，卡片配 `role="link"` + `tabindex="0"`，并支持 Enter / 空格触发
- `.side-nav-list a` + 对应 `id` 的区块 → 平滑跳转 + 滚动高亮
- `#sideNav` + `#sideNavTitle` → 点「目录」标题缩放侧栏：展开 ⇄ 收起成小胶囊（切 `.is-collapsed` 类，缩放与列表折叠都由 `standard-format.css` 的 transition 完成，JS 只管类名；标题带 `role="button"` + `tabindex="0"`，支持 Enter / 空格）

---

## 5. 新增页面模板

子目录页面（`html/xxx.html`）——根目录页面把 `../` 去掉：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面标题</title>
  <link rel="icon" href="../img/favicon.png" type="image/png">
  <link rel="stylesheet" href="../css/common.css">
  <link rel="stylesheet" href="../css/floating-widgets.css">
  <link rel="stylesheet" href="../css/pokemon-fall.css">      <!-- 不需要掉落特效可删 -->
  <link rel="stylesheet" href="../css/xxx.css">               <!-- 页面专属样式 -->
  <script src="../js/floating-widgets.js"></script>
  <script src="../js/pokemon-sprites.js"></script>            <!-- 随掉落特效一起删 -->
  <script src="../js/pokemon-fall.js"></script>               <!-- 随掉落特效一起删 -->
  <script src="../js/main.js"></script>
</head>
<body data-footer-group="custom">   <!-- 链接组按需指定；不写则只显示版权 -->

  <div class="page-wrap">
    <!-- 页面内容 -->
  </div>

  <script src="../js/footer.js"></script>
</body>
</html>
```

要点：正文宽度限制放在 `.page-wrap`（或页面自己的容器）里，**不要**给 `body` 加 `max-width` / 左右 padding，否则页脚会被压窄（这正是历史 bug 的成因）。

---

## 6. 约定与注意事项

1. **命名规范**：全小写 + 连字符 + 英文语义名；页面与专属 CSS/JS 同名（`standard-format.html` ↔ `standard-format.css`）。
2. **路径规则**：根目录页面用 `css/`、`js/`、`img/`；`html/` 子目录页面统一 `../` 前缀（悬浮组与掉落模块内部已自动处理）。
3. **图片分类**：`img/` 下不再平铺文件——界面图标放 `img/ui/`，属性图标放 `img/types/`，外站图标放 `img/sites/`，掉落宝可梦按分组放 `img/pokemon/<分组 id>/`；新增图片按类别归位，不要堆在 `img/` 根。
4. **`index.html` 保持原样**：卡片内版权，不接公共页脚、不加返回主页/回顶按钮；改首页时不要顺手塞公共页脚。
5. **CSS 写在文件里**：页面不要写内联 `style`；一次性微调也应落到对应 CSS（历史上的节点定位、规则框颜色都已抽到 CSS）。
6. **JS 抽在文件里**：页面不要写内联脚本；新逻辑按「通用 → `js/main.js` / 功能模块；页面专属 → 同名 js」放。
7. **不要重复实现**：页脚用 `footer.js`、悬浮按钮用 `floating-widgets.js`、掉落用 `pokemon-fall.js`，新页面只引用不复制。
8. **字体与主色**：正文系统字体（`common.css` 的 `body`），主色 `#2c6fbb`，深色 `#1a497b`，背景 `#f0f4f8`，页脚底色 `#f7f9fa`。

### 新增一只掉落宝可梦 / 新增一个分组

1. 把图片放进 `img/pokemon/<分组 id>/<图鉴编号>.png`（新分组就新建同名目录）；
2. 在 `js/pokemon-sprites.js` 对应分组里补一行 `{ name: '中文名', dex: 编号, file: 'pokemon/<分组 id>/<编号>.png' }`；
3. 新分组还要在 `sprites` 数组外加 `{ id: '新分组id', name: '分组名', sprites: [...] }`（面板自动多一张卡片，无需改 CSS/JS）。

### 本地存储键

| 键 | 内容 | 默认 |
| --- | --- | --- |
| `pokemon_fall_enabled` | `"true"` / `"false"`，掉落实效开关 | 缺省视为开启 |
| `pokemon_fall_groups` | 勾选分组 id 的 JSON 数组 | 缺省 / 损坏 → 全部选中；`[]` → 回落初代151 |
| `sub_drawer_state_N` | 第 N 个 `details.sub-drawer` 的展开状态 | 未存过则用 HTML 里的 `open` |

### 改动速查：想改什么去哪里

| 需求 | 位置 |
| --- | --- |
| 掉落粒子大小 | `js/pokemon-fall.js` 的 `minSize` / `maxSize`（桌面 30~50，窄屏 20~40），上限同步 `css/pokemon-fall.css` 的 `.falling-pokemon` `max-width/height`（窄屏 40） |
| 掉落下落速度 / 水平范围 | `js/pokemon-fall.js` 的 `duration`（5~9s）、`startLeft`（2~92vw） |
| 生成频率 | `js/pokemon-fall.js` 的 `setInterval(…, 300)` |
| 分组名称 / 增删分组 | `js/pokemon-sprites.js`（分组与成员对照见 `docs/宝可梦分类对照清单.md`）；新增图片放 `img/pokemon/<分组 id>/` |
| 新增/替换宝可梦图片 | 覆盖同名 `img/pokemon/<分组 id>/<图鉴编号>.png` 即可，不用改代码 |
| 界面图标 / 属性图标 / 外站图标 | `img/ui/`、`img/types/`、`img/sites/`（引用路径为 `img/ui/…`、`img/types/…`、`img/sites/…`） |
| 卡组站点清单（增删站点） | `html/deck-sites.html` 的 `.site-list`（左右各 4 张 `.site-card`，站名 / 域名 / 一句话说明写在 `.site-body` 里） |
| 卡组站点图标替换 | 覆盖 `img/sites/` 下同名文件；横版字标加 `site-badge--wide` 类 |
| 卡组站点页纵向间距 / 一屏放下 | `css/deck-sites.css` 第 1、2、3 段的 padding / gap（压缩后页脚才能完整显示） |
| 面板文字、间距、居中 | `css/pokemon-fall.css` 第 2 段（设置面板） |
| 页脚版权文字 | `js/footer.js` 的 `FOOTER_COPYRIGHT` |
| 页脚链接 | `js/footer.js` 的 `LINK_GROUPS` |
| 悬浮按钮尺寸 / 间距 | `css/floating-widgets.css`（`.floating-action-btn` 38×38、`.floating-widget-group` `gap:10px`） |
| 回顶出现阈值 | `js/floating-widgets.js` 的 `window.scrollY > 300` |
| 属性弱点/抗性数据 | `js/weakness-resistance.js` 的 `typeRelations` |
| 属性节点位置 | `css/weakness-resistance.css` 的 `[data-type=…]` 规则 |

---

## 7. 维护检查清单

- [ ] 页面无内联 `style` / 内联 `<script>`（数据脚本除外）
- [ ] 新增页面已引用 `common.css` + `floating-widgets.css/.js`，并按需声明 `data-footer-group`
- [ ] 新图片已放进 `img/ui/`、`img/types/`、`img/sites/` 或 `img/pokemon/<分组 id>/`，`img/` 根目录保持无散图
- [ ] 正文宽度限制在 `.page-wrap`，`body` 未加 `max-width` / 左右 padding
- [ ] 浏览器控制台无 `Uncaught` / 资源 404
- [ ] 首页仍只有「开关 + 设置」两个悬浮按钮
- [ ] 缩到 1366×768 窗口看一遍：正文不溢出、公共页脚（版权行）完整可见、不被折叠线切掉
- [ ] 外站资源已本地化（`img/sites/` 等），页面不依赖第三方 CDN

---

## 8. 托管与同步

| 环节 | 地址 / 说明 |
| --- | --- |
| 代码仓库（双远程） | GitHub `BJXIN/JX_Poke`、Gitee `bjxin/JX_Poke`；本地 `origin` 的 `pushurl` 同时指向两个仓库，一条 `git push origin master` 双推 |
| 线上站点 | `https://jx-poke.yzxcbyb521314.workers.dev/`（Cloudflare Worker 静态资源，非 Pages） |
| 更新方式 | 本地改完 → `git push origin master` → 到 Cloudflare 重新上传 / 部署（当前未接 Git 自动部署） |

注意事项：

- `workers.dev` 域名在中国大陆被 DNS 污染，解析会落到无关 IP、页面打不开；需要国内可访问时绑自有域名（Cloudflare 自定义域名，不走 `workers.dev`），或换有国内节点的托管（要求已备案域名）。
- Worker 的静态资源默认 `html_handling` 会把 `/x.html` 307 重定向到 `/x`（内容正常但地址变了）；要保留 `.html` 后缀需在 `wrangler.jsonc` 里把 `assets.html_handling` 设为 `none`。
- 站点是纯静态的，任何支持静态托管的服务都能直接吃这份仓库，不依赖特定平台。
