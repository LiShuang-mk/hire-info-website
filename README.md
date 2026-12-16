# 高校招聘信息聚合 · 新闻学硕士求职助手

为 2027 届新闻学硕士定制的静态高校招聘信息服务网站，聚合各高校**辅导员、行政、宣传/编辑、专任教师**等岗位的招聘信息，支持多维筛选与日历规划。

## ✨ 功能

- **岗位列表**：按院校层次（985 / 211 / 双一流 / 双非 / 大专）、岗位类别、报名状态筛选，支持关键词搜索；一键过滤"新闻/传播专业可报"岗位
- **招聘日历**：月视图展示每天"开放报名 / 报名截止"节点，点击查看当日动态；另有时间轴（甘特图）纵览所有岗位的报名窗口
- **高校分类**：按院校层次分组浏览各校在招岗位
- **状态自动计算**：报名状态根据当前日期与报名窗口实时判断，数据无需频繁更新也不会显示过期状态
- 纯静态站点，可一键部署到 GitHub Pages

## 🛠 技术栈

- [Vite 8](https://vite.dev/) + [React 19](https://react.dev/)（函数组件 + Hooks + TypeScript）
- [Tailwind CSS v4](https://tailwindcss.com/)
- [date-fns](https://date-fns.org/) 日期计算
- 数据为纯 JSON 文件，**改数据不需要动代码**

## 🚀 本地开发

```bash
npm install        # 安装依赖（首次）
npm run dev        # 启动开发服务器（默认 http://localhost:5173）
npm run build      # 构建到 dist/
npm run preview    # 本地预览构建产物
```

> ⚠️ 若 `npm install` 报 `ECONNREFUSED 127.0.0.1:7890`：本机环境变量配置了本地代理但代理未开启。
> 解决：开启代理软件，或先执行
> `$env:HTTP_PROXY=$null; $env:HTTPS_PROXY=$null; $env:NODE_USE_ENV_PROXY=$null` 再安装。

## 📝 如何更新数据

### 1. 添加高校 — `src/data/universities.json`

```json
{
  "id": "sysu",
  "name": "中山大学",
  "tiers": ["985", "211", "双一流"],
  "province": "广东",
  "city": "广州",
  "hrUrl": "https://hr.sysu.edu.cn",
  "website": "https://www.sysu.edu.cn"
}
```

- `id`：英文唯一标识（小写），岗位通过它关联高校
- `tiers`：可多选，取值 `"985" | "211" | "双一流" | "双非" | "大专"`
- `hrUrl` / `website`：可选，人事处官网与学校官网

### 2. 添加岗位 — `src/data/positions.json`

```json
{
  "id": "sysu-xuanchuan-2027",
  "universityId": "sysu",
  "title": "党委宣传部工作人员",
  "category": "宣传/编辑",
  "department": "党委宣传部",
  "majors": ["新闻学", "传播学", "中文"],
  "degree": "硕士及以上",
  "headcount": 2,
  "applyStart": "2027-03-01",
  "applyEnd": "2027-03-15",
  "status": "open",
  "sourceUrl": "https://hr.sysu.edu.cn/xxx",
  "notes": "备注信息，如编制性质、报名方式等"
}
```

字段说明：

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | ✅ | 唯一，建议 `高校id-关键词-年份` |
| `universityId` | ✅ | 对应 universities.json 中的 `id` |
| `title` | ✅ | 岗位名称 |
| `category` | ✅ | `辅导员 / 行政 / 专任教师 / 博士后 / 宣传/编辑 / 实验技术 / 其他` |
| `majors` | ✅ | 需求专业数组；命中新闻/传播相关关键词时会标记"新闻可报" |
| `applyStart` / `applyEnd` | 建议 | `YYYY-MM-DD`；填写后日历/倒计时/时间轴自动生效 |
| `status` | ✅ | `open / upcoming / closed / ongoing`（初始值；有日期时页面会按当前日期自动修正显示） |
| `sourceUrl` | 建议 | 官方公告原文链接，务必真实有效 |
| `degree` / `headcount` / `department` / `notes` | 可选 | 学历、人数、部门、备注 |

### 3. 调整分类/配色 — `src/constants.ts`

岗位类别、院校层次及对应颜色都集中在此文件，新增类别时同步修改 `src/types.ts` 中的联合类型即可。

### 4. 数据更新流程

1. 编辑 `src/data/*.json`
2. `npm run dev` 本地预览确认
3. `npm run build` 验证构建
4. 提交推送到 GitHub → 自动部署（见下）

## 🌐 部署到 GitHub Pages

项目已内置 GitHub Actions 工作流（`.github/workflows/deploy.yml`），推送后自动构建发布：

1. 在 GitHub 新建仓库并推送本目录内容
2. 仓库 **Settings → Pages**，将 **Source** 设为 **GitHub Actions**
3. 推送 `main` 分支（或手动触发 workflow），等待 Actions 跑完即可通过 `https://<用户名>.github.io/<仓库名>/` 访问

> 构建产物在 `dist/`，也可手动把 `dist/` 内容推到 `gh-pages` 分支部署。

## 📁 目录结构

```
├── index.html
├── public/favicon.svg
├── src/
│   ├── main.tsx / App.tsx         # 入口与页面框架（统计、标签页、筛选状态）
│   ├── types.ts                   # 数据类型定义
│   ├── constants.ts               # 层次/类别/状态元数据与配色
│   ├── style.css                  # Tailwind 入口与全局样式
│   ├── data/
│   │   ├── universities.json      # 高校数据
│   │   ├── positions.json         # 岗位数据
│   │   └── index.ts               # 数据加载、关联与状态计算逻辑
│   └── components/
│       ├── FilterBar.tsx          # 筛选栏
│       ├── PositionList.tsx       # 岗位卡片列表
│       ├── PositionModal.tsx      # 岗位详情弹窗
│       ├── CalendarView.tsx       # 招聘日历（月视图）
│       ├── TimelineView.tsx       # 时间轴（甘特图）
│       └── UniversityGroups.tsx   # 高校分类浏览
└── .github/workflows/deploy.yml   # GitHub Pages 自动部署
```

## 📌 说明

- 当前数据截至 **2026-12-17**：**136 所高校、216 条岗位**——含全部 38 所 985 高校（军校如国防科技大学除外）、71 所 211 高校，另收录 13 所双一流、8 所双非与 6 所大专；均来自各高校官方招聘公告（个别公告官网不可达时经转载源核实全文，已在 notes 注明）；后续更新请核对每条岗位的 `sourceUrl` 与报名窗口
- 状态为 `ongoing` 的岗位表示常年招聘（如博士后）
- 日历中"截"= 当日报名截止，彩色点 = 当日开放报名
- `research/batch*.json` 为调研原始数据（已加入 .gitignore），`scripts/merge-research.mjs` 可将其合并进 `src/data/`