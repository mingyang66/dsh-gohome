# dsh-gohome 下班倒计时

> 当前版本 **1.1.9** · [更新日志](CHANGELOG.md) · [发布流程](docs/PUBLISHING.md)

在 DeepSeek Harness 消息输入框下方的 dock 区域显示一行实时倒计时，按你设置的工作时段计算（默认 `09:00–11:30` + `13:00–18:00`，可增减时段，也可按周几单独设置）。

- **上班时间之前**：`距离上班 HH:MM:SS`
- **工作时段内**：`距离下班 HH:MM:SS`；进入提前提醒区间后标签变为 `即将下班`
- **时段之间（午休）**：`午休 HH:MM:SS`，倒计时到下一段上班时间
- **到点提醒**：提前 N 分钟（默认 30，设置页可改 0–120）与最后 5 分钟各脉冲一次
- **下班之后**：`加班 +HH:MM:SS`；刚过下班时间的一分钟里先显示 `该下班了`
- **休息日**：周六/周日默认显示 `周末休息 周一 <上班时间>`；也可给某一天设成休息或改成上班
- **多语言**：中文 / English / 日本語 / Español / Français / Deutsch / Русский / Português，跟随宿主语言自动切换
- **点击展开**：点这一行会在它上方弹出一个小面板（和宿主「缓存命中」浮层同风格），显示下班时间、今日进度、时段划分、午休区间与总工时；点外部或按 `Esc` 关闭
- **特效（三选一）**：每次进入休息或下班时播放彩带 / 气泡 / 粒子，单选且必选其一（默认彩带）；三者都只受「每秒 N 个」与「持续 N 秒」约束，气泡在该时长内连续全屏生成，到点后自然淡出。设置页「特效」卡右上角的 **试放** 可以立即按当前草稿播放一次，不用等到点、也不影响正式触发

输入框下面的那行只显示标签与倒计时，没有进度条也没有百分比；需要看进度时点这一行，弹出面板里有完整进度条、百分比与今日时段。每秒刷新一次，只读取本机时钟，不发送任何数据。

位置：该行注册在 `conversation.composer.dock` 的 `order: 999`，并用自己的 flex `order: 9999` 排到那一行的最右端（宿主自己的上下文占用环也在同一行，属于宿主、不归插件的 slot 管）。

**注意**：该行属于输入框下方的 dock，只在会话的输入框形态下渲染；空白的新会话首屏（hero）没有输入框卡片，所以发第一条消息后才会出现。

## 使用

安装本 bundle 并保持启用后，打开任意会话即可在输入框下方看到倒计时行。它属于 Client 装饰，不需要在对话里触发。

## 修改上下班时间

唯一入口是设置页：`设置 → 上班配置`。页面是四张卡片：

1. **今日预览**：当前状态、大字倒计时、进度条，改完设置保存后立刻能对照
2. **工作时段**：默认两段 `09:00 → 11:30` 与 `13:00 → 18:00`；点卡片底部的「+ 添加时段」可继续添加（最多 4 段），段与段之间自动按午休处理
3. **例外**：给某一天单独设时间（例如周五 `09:00 → 17:00`），或把「休息」开关打开；周末默认休息，添加周六/周日并填时间即可改成上班
4. **提前提醒**：0–120 分钟，0 表示关闭

保存后立即生效；未改动时「保存」为禁用态。倒计时行本身只做展示，不可点击编辑。

规则与限制：

- 时段必须「开始早于结束」，段与段不能重叠；同一天只能有一条「按天调整」
- 至少保留一个工作时段，否则保存会被拦下并提示
- 保存后立即生效，无需刷新；主会话、右侧栏、设置页三处同步更新
- 记录在浏览器 `localStorage`（键 `dsh-gohome:work-hours`；v1 的单段记录会自动迁移成一段，改名前的 `dsh-timer:work-hours` 也会自动迁移），**按浏览器保存**：换浏览器、换机器或清站点数据会回到默认值
- 设置页导航项没有自定义图标，宿主会给它一个通用图标

为什么不做成插件 Config：Client 半边拿不到 Host 的 Config/`cordis.patch.yml`，要走 Host RPC 或自建 HTTP 路由才能读配置，对这一个纯展示插件不划算。当前用 UI + localStorage 换取「改完即生效」。

## 已知限制

- 仅按本地时区计算，不做跨时区换算。
- 不识别法定节假日与调休，只按周一至周五判断工作日；可以用「按天调整」手动把某天设成休息。
- 提醒只是行内视觉脉冲，没有系统通知或声音；页面不在前台时看不到。
- 一天最多 4 个时段，且每段不跨午夜（`23:59` 为上限）。
- 设置按浏览器保存（localStorage），不同浏览器/设备互不同步；写存储失败时会提示「未能写入浏览器存储，仅本次有效」，不会谎报已保存。
- 关闭插件后该行消失，不影响会话数据。

## Files

| File | Purpose |
| --- | --- |
| `cordis.patch.yml` | 插入 `dsh-gohome` 插件行 |
| `index.js` | Host 半边（无逻辑） |
| `client.js` | 倒计时 UI、时段/按天状态机、提醒与加班、locale 注册 |
| `locale/en.json`, `locale/zh.json` | 插件管理器标题与描述 |
| `icon.svg` | 插件图标 |
| `CHANGELOG.md` | 版本变化 |
| `docs/PUBLISHING.md` | 发布、收录、排错手册 |
| `test/contract.test.mjs` | 包契约测试（8 项） |
| `test/logic.test.mjs` | 时段/按天/提醒逻辑测试（23 项） |

## English

`dsh-gohome` shows a live workday countdown below the message composer. A workday can be split into several windows (for example 09:00-11:30 and 13:00-18:00) and any weekday can have its own hours or be marked as a rest day. The row shows the time left, a break countdown between windows, an ahead-reminder pulse N minutes before the end (30 by default) plus a final 5-minute pulse, and an overtime timer (`+HH:MM:SS`) after the last window ends. Clicking the row opens a small upward panel (same style as the host's cache-hit popover) with the end time, today's progress, the window split, the break range and the total workload; click outside or press `Esc` to close. Open the Settings entry (「上班配置」 / "Work hours") to edit windows, per-day overrides and the reminder, or reset to defaults. Settings live in `localStorage`; the plugin has no dependencies, no build step, and makes no network requests.

Current release: **1.1.9** — see [CHANGELOG](CHANGELOG.md).

### Install

```sh
npm install dsh-gohome
```

or through DSH itself:

```text
plugin_manager → install_bundle → target: dsh-gohome
```

Refresh the page afterwards. Requires DeepSeek Harness `^0.2.2-rc.5 || ^0.3.0-rc.1 || ^0.4.0-alpha.1` (verified on 0.4.1-alpha.1).

### From source

```sh
git clone https://github.com/mingyang66/dsh-gohome.git
cd dsh-gohome
npm test
```

Then pass the absolute path of that directory to `plugin_manager` `install_bundle`.

### License

[MIT](LICENSE)

## 发布流程

维护者看 [docs/PUBLISHING.md](docs/PUBLISHING.md)：GitHub 发布、dsh-market 收录 PR、npm 可选发布、版本迭代与排错。
