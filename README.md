# KARDS Mini — 原创二战题材卡牌游戏

一个可以自己随便改、随便玩的二战卡牌游戏，桌面版。
**引擎、规则、卡牌、美术全部原创**，不含任何商业游戏的素材或代码。

## 功能

- **7 个阵营**：盟军 / 轴心 / 中立 / 苏联 / 英国 / 日本 / 德国，共 307 张卡牌
- **60 张牌库**：选 2 个国家作为卡组组件（48 张国���卡 + 12 件道具）
- **组件卡组**：手动组牌，每种最多 2 份，带自动填充
- **对战**：双人热座（交接帘幕防偷看）/ 人机 AI
- **元游戏**：商店、军需箱开卡、每日与战役任务、乱斗锦标赛（5 赛段）
- **存档**：写入系统 userData 目录，进度持久化
- **原创矢量美术**：41 个 SVG 兵种/装备原型，按阵营自动换配色

## 运行

```bash
npm install
npm start          # 开发运行
npm run build      # 打包（输出到 dist/）
```

依赖 Node.js 18+ 与 npm。

## 目录

```
main.js              Electron 主进程（窗口 + 存档 IPC）
src/
  index.html         界面与 UI 逻辑
  game.js            规则引擎（零 DOM 依赖，可在 Node 中测试）
  nations.js         各国专属卡池
  art.js             SVG 美术原型库
  profile.js         存档 / 经济 / 收集系统
  ui-meta.js         主菜单、商店、任务、开箱、锦标赛
  preload.js         存档桥接（contextBridge）
  test-*.js          单元与端到端测试
  fuzz-click.js      点击层模糊测试
tools/               构建与截图工具（不参与打包）
```

## 测试

```bash
node src/test-rules.js        # 规则引擎
node src/test-profile.js      # 存档与经济
node src/test-battle-flow.js  # 对局统计与结算
node src/fuzz-click.js        # 随机点击模糊测试
```

## 设计要点

规则引擎（`game.js`）不引用任何 DOM，界面通过 `setHook()` 注册回调单向接收事件。
因此整套规则可以直接在 Node 里跑测试，包括几百局随机对局的压力测试。

## 说明

本项目是独立创作，与任何商业卡牌游戏没有关联，也不包含其素材。
玩法机制属于通用游戏设计范畴，所有卡牌名称、数值、插画均为原创。
