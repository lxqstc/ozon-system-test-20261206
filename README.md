# Ozon 店铺辅助管理系统 · 本地开发版

基于已确认的交互原型开发的本地可运行版本。本地版默认使用**虚拟数据**；云端测试站支持导入店铺 API 拉取真实数据。页面、交互、成本/保本价、库存、促销、搜索、多店铺等核心流程均可操作并持久化。


### 真实数据接入（测试站）

1. 打开测试地址，进入「设置 → 真实数据接入」。
2. 选择本机的 `shops.json`（或含 `clientId` / `apiKey` 的 `config.json`）。
3. 页面会把凭据保存在**当前浏览器 localStorage**，然后经现有 Cloudflare Worker `/proxy/seller` 拉取真实商品、价格、库存、近 30 天订单、活动和 T-2 关键词。
4. 凭据不回显、不写入仓库；换电脑/清缓存需重新导入。

当前已接入：商品、价格、库存（rFBS/FBS/FBO）、订单、活动、关键词。
未接入：广告商品级归因（广告订单/曝光暂显示 0，已在页面标注）、成本需在「成本档案」里补录。

## 云端测试地址（GitHub Pages）

<https://lxqstc.github.io/ozon-system-test-20261206/>

- 静态托管，打开即用，不需要服务。
- 成本档案、新增商品、店铺保存在**当前浏览器 localStorage**，刷新保留；换浏览器/清缓存会重置。
- 默认是演示数据；在「设置 → 真实数据接入」导入本机 `shops.json` 后可接真实 Ozon API。密钥只存在当前浏览器，不写入仓库；不导入则不连 Ozon。

## 启动

需要 Node.js 18+（仓库自带 `runtime/node.exe` 时可直接用 `启动系统.bat`）。

```bash
cd system
node server.js
```

打开：<http://127.0.0.1:8788>

也可以双击 `system/启动系统.bat`。默认只监听 `127.0.0.1`，不对外网开放。

## 页面

| 入口 | 页面 | 主要能力 |
|---|---|---|
| 总览 | 经营驾驶舱 | KPI、风险待办、趋势、商品 Top、预警下钻 |
| 商品 | 商品列表 / 商品卡片 | 商品卡片、筛选、成本档案、最优利润率、从 Ozon 同步（模拟） |
| 商品 | 商品 360 | 利润、流量、关键词、库存、促销、趋势一屏聚合 |
| 利润 | 利润测算 | rFBS/FBP/OGL 三方案、费用明细、模拟售价、参数联动 |
| 利润 | 定价计算器 | 成本/费率/汇率/目标利润率 → 保本价/建议售价 |
| 流量 | 搜索可见性 | 单日/区间、关键词按搜索量/金额排序、历史/导出 |
| 流量 | 流量结构 | 总/广告/自然订单、广告曝光-自然订单叠加 |
| 库存 | 库存中心 | rFBS/FBP/OGL/FBS/FBO、仓库明细、状态规则、补货建议 |
| 促销 | 促销守护 | 活动监控、底价守护、单件亏损、变动日志、V1 只读 |
| 订单 | 历史订单 | 查询/过滤/导出 |
| 数据 | 数据中心 | 同步状态、备份、模块健康 |
| 设置 | 多店铺管理 | 店铺 CRUD、切换、老板视角 |

## 本地数据

- 数据文件：`system/data/store.json`
- 首次启动自动使用该文件；删除后可用 `system/seed/` 重新生成（如无 seed，请保留一份备份）。
- 成本档案、商品、店铺、同步日志通过 API 写回。
- 测试使用 `store.test.json` / `store.ui.json` 副本，不会改动主数据。
- 没有包含任何真实店铺密钥、`config.json`、`shops.json`。

## API

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 健康检查 |
| GET | `/api/bootstrap` | 返回前端启动数据（商品/店铺/活动/订单/关键词/设置） |
| POST | `/api/cost` | 保存成本档案、保本价、活动风险、重量/尺寸 |
| POST | `/api/products` | 新增/更新商品 |
| POST | `/api/shops` | 保存多店铺（只保存名称/Client-Id/状态，不保存密钥） |
| POST | `/api/sync` | 记录一次同步（本地模拟） |
| POST | `/api/settings` | 保存设置 |

## 测试

```bash
# API + 12 页面渲染 + 重启持久化
node system/test/run-tests.js

# 真实点击/输入/弹窗交互（需要 Edge + Python websocket-client）
python system/test/ui-test.py
```

最新结果：

- API / 页面：**26 / 26 通过**
- UI 交互：**16 / 16 通过**
- 无“页面脚本出错 / 数据加载出错”
- Bug 表见 [`BUG_TABLE.md`](BUG_TABLE.md)，最终全部关闭

## 目录

```
system/
  server.js             本地 HTTP 服务 + JSON 持久化
  public/               前端（原型同源，已接本地 API）
  data/store.json       虚拟数据
  test/run-tests.js     API/页面/重启测试
  test/ui-test.py       CDP 交互测试
  BUG_TABLE.md          Bug 表与复测记录
  README.md
```

## 已知限制

- 不连接真实 Ozon API；“从 Ozon 同步”只写本地同步日志。
- 促销退出/改价只做确认弹窗，不调用真实写接口。
- 库存“在途”未建模；FBP/OGL 字段以真实账号权限为准。
- 多店铺老板视角是演示汇总，真实落地需后端按店铺聚合。
- 数据为 JSON 文件，生产化建议 SQLite + 快照层。

## 下一步

1. 接真实 Ozon Seller / Performance API，替换 `store.json` 为同步数据。
2. 按 `BUG_TABLE.md` 已知限制逐项补齐。
3. 生产化：SQLite、密钥加密、定时任务、备份恢复、日志与权限。

交接对象：Workbuddy。先看原型确认交互，再按功能表与 Bug 表继续开发。
