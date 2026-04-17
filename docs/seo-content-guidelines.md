# 星泊导航 SEO 与内容录入规范

日期：2026-04-17

## 1. 适用范围

本规范同时适用于以下三类内容入口：

- 前端 fallback 数据：`F:\office_share\导航站\cms\src\seed\initial-content.json`
- Strapi 初始化种子：`F:\office_share\导航站\cms\src\seed\initial-content.json`
- 详情页 / 分类页 / 首页的 SEO 输出规则

当前仓库已经把前端 fallback 与 Strapi seed 收口到同一份内容基线。新增或批量修改首批工具内容时，优先维护这份种子数据。

## 2. 当前品牌与域名基线

- 站点名：`星泊导航`
- 品牌定位：`发现值得用的 AI 产品`
- 默认占位域名：`https://www.xingbo-nav.example`
- 正式域名未定前：
  - `VITE_SITE_URL` 留空时允许使用占位域名生成 canonical、sitemap、robots
  - 不要把临时测试域名写入 `index.html`、`metadata.json`、SEO 文案或 Strapi 内容

## 3. 正式域名切换清单

正式域名确定后，按这个顺序处理：

1. 更新 `.env` / 线上环境变量中的 `VITE_SITE_URL`
2. 重新执行 `npm run build`
3. 检查 `public/robots.txt` 与 `public/sitemap.xml`
4. 抽查首页、分类页、详情页 `canonical`
5. 补充 Search Console / 站长平台验证
6. 确认 OG 分享卡片域名已切换

## 4. 页面级 SEO 规则

### 首页

- Title：优先使用品牌名 + 品牌定位
- Description：一句话说明站点价值 + 核心筛选方式 + 中文可用性
- 禁止写成空泛口号，比如“最强”“全网第一”“神器集合”

推荐格式：

- Title：`星泊导航 | 发现值得用的 AI 产品`
- Description：`星泊导航，发现值得用的 AI 产品。按分类、任务和场景筛选中文可用的 AI 工具，帮助用户更快完成发现与选型。`

### 分类页

- 直接使用分类对象中的 `seoTitle` 与 `seoDescription`
- 标题聚焦“分类名 + 导航 / 合集 / 精选”
- 描述聚焦“适合谁 + 解决什么问题 + 如何比较”

推荐写法：

- `AI 对话助手导航，精选中文好用的 AI 聊天工具`
- `收录适合中文问答、写作辅助和任务处理的 AI 对话助手，快速比较不同模型与工具定位。`

### 详情页

- Title 必须包含：工具名 + 是什么 / 功能 / 价格 / 官网入口中的至少 3 个
- Description 必须包含：工具名 + 核心价值 + 适合人群或场景 + 价格模式
- 不写无法验证的“全网第一”“最准”“最好用”

当前落地公式：

- Title：`{工具名} 是什么？{分类名}功能、价格与官网入口`
- Description：`{工具名}：{excerpt} 适合 {前三个目标人群}。价格模式：{pricingModel}。`

## 5. 工具详情内容录入规范

每个工具至少维护以下字段：

- `title`
- `tagline`
- `excerpt`
- `description`
- `targetUsers`
- `coreFeatures`
- `useCases`
- `pros`
- `cons`
- `pricingText`
- `pricingModel`
- `platforms`
- `languages`
- `faqItems`
- `relatedToolSlugs`
- `recommendationWeight`
- `websiteUrl`

### tagline

- 长度建议：18-32 字
- 只说定位，不说空话
- 模板：`适合 {核心任务} 的 AI {工具类型}`

### excerpt

- 长度建议：28-50 字
- 用一句话回答“它适合谁，用来干什么”
- 不要重复标题

### description

- 建议 3 段
- 第 1 段：它是什么
- 第 2 段：它适合谁
- 第 3 段：什么时候应该优先试它

### targetUsers

- 3-4 个即可
- 用真实角色，不用泛词
- 好例子：`产品经理`、`内容运营`、`独立开发者`
- 差例子：`所有人`、`各类用户`

### coreFeatures

每条都要回答 4 件事：

- 功能是什么
- 为什么有价值
- 更适合什么场景
- 不要只写功能名

### useCases

- 用“角色 + 任务”表达
- 直接对应真实工作流
- 避免写成抽象口号

### pros / cons

- 每侧 3 条最合适
- `pros` 只写明确优势
- `cons` 必须写真实限制，比如：
  - 中文一般
  - 价格偏高
  - 结果需人工复核
  - 更适合短内容，不适合长文

### FAQ

每个工具至少 3 条：

- 它适合什么场景
- 它适合谁
- 它和相邻产品怎么区分，或是否能直接替代某类工具

FAQ 回答规则：

- 直接回答，不绕弯
- 不复制简介
- 不编造官方能力边界

### recommendationWeight

- 这是后台推荐权重，不是用户评分
- 用途：首页头部推荐位、默认推荐排序、运营手动精选
- 建议范围：`0-100`
- 判断规则：
  - 越值得优先推荐，值越高
  - 不代表真实口碑分或站外评分
  - “最新收录”列表不使用这个字段，而是按创建时间倒序

## 6. 文案风格约束

- 统一使用简体中文
- 先写事实，再写判断
- 允许“更适合”“更偏向”“适合先试”这类克制表达
- 不允许“顶级”“无敌”“碾压”“闭眼入”
- 不要写未经验证的数据、用户量、融资信息、价格细项

## 7. 首批 32 个工具的维护方式

当前首批内容通过以下命令同步：

```bash
npm run content:sync
```

该命令会更新：

- `F:\office_share\导航站\cms\src\seed\initial-content.json`

使用建议：

1. 批量改首批基线时，先改 `F:\office_share\导航站\scripts\sync-initial-content.mjs`
2. 执行 `npm run content:sync`
3. 再执行 `npm run lint` 与 `npm run build`

## 8. 上线前最终检查

- 品牌文案已统一为“星泊导航”
- `心流` 相关旧文案已清理
- 首页 / 分类页 / 详情页都有 Title、Description、canonical、JSON-LD
- `robots.txt` 和 `sitemap.xml` 指向当前域名
- 每个分类不少于 4 个工具
- 每个工具都有官网链接、FAQ、优缺点和适合人群
