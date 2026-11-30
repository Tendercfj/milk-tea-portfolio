export type Screenshot = {
  id: string
  group: 'tender' | 'customer' | 'admin' | 'ai'
  title: string
  src: string
  thumbnail: string
  width: number
  height: number
  alt: string
  caption: string
  statusLabel: string
  footnote?: string
  features: string[]
}

export type EnterpriseProject = {
  id: string
  code: string
  title: string
  domain: string
  summary: string
  screenshotId: string
  modules: string[]
  highlights: { label: string; detail: string }[]
  techFocus: string[]
}

const screenshotAsset = (name: string) =>
  `${import.meta.env.BASE_URL}assets/screenshots/${name}`

const tenderAsset = (name: string) =>
  `${import.meta.env.BASE_URL}assets/tender/${name}`

export const screenshots: Screenshot[] = [
  {
    id: 'tender-power-forecast',
    group: 'tender',
    title: '新能源功率预测系统 · 综合监控台',
    src: tenderAsset('1.png'),
    thumbnail: tenderAsset('1.png'),
    width: 2870,
    height: 1496,
    alt: '新能源功率预测系统首页界面，展示古顶光伏站今日实时气象数据、7条功率与辐照度对比曲线及设备接入异常告警',
    caption:
      '支持按电站、15分钟分辨率与日期检索导出；左侧聚合实测气象与功率指标，右侧以双Y轴对比7条预测与实测曲线，并联动右上角硬件接入告警。',
    statusLabel: '行业系统实战 · 能源监控',
    footnote: '实际业务系统界面展示 · 演示环境截图',
    features: ['7曲线双轴时序图', '实时气象与功率看板', '设备异常非阻塞告警'],
  },
  {
    id: 'tender-solar-map',
    group: 'tender',
    title: '帷盛 AI 设计 · 全球项目与招投标看板',
    src: tenderAsset('2.png'),
    thumbnail: tenderAsset('2.png'),
    width: 2878,
    height: 1490,
    alt: '帷盛AI设计首页界面，展示全球光伏项目地图点位分布、顶部悬浮毛玻璃统计卡片与多维筛选栏',
    caption:
      '以全屏全球地图呈现跨区域光伏项目点位分布，顶部悬浮统计项目总数、中标数量、中标比例与总装机容量（MW），支持按时间区间及产品系列筛选。',
    statusLabel: '行业系统实战 · 项目管理',
    footnote: '实际业务系统界面展示 · 演示环境截图',
    features: ['全球GIS点位地图', '悬浮KPI与系列筛选', '文档与权限体系'],
  },
  {
    id: 'customer-menu',
    group: 'customer',
    title: '菜单与分类浏览',
    src: screenshotAsset('customer-menu.webp'),
    thumbnail: screenshotAsset('customer-menu-thumb.webp'),
    width: 780,
    height: 1688,
    alt: '沏时顾客菜单界面方案，按分类展示饮品、价格与可售状态',
    caption:
      '用分类导航、价格层级与售罄标识组织商品信息，区分可浏览与可选择状态。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['分类信息层级', '可售状态表达', '购物袋摘要'],
  },
  {
    id: 'customer-options',
    group: 'customer',
    title: '规格与加料选择',
    src: screenshotAsset('customer-options.webp'),
    thumbnail: screenshotAsset('customer-options-thumb.webp'),
    width: 780,
    height: 1688,
    alt: '桂花乌龙规格界面方案，基础16元、大杯加2元、珍珠加3元',
    caption:
      '集中呈现杯型、温度、甜度与加料，并在底部汇总已选规格与价格，减少重复核对。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['选项分组', '选中状态区分', '规格与金额汇总'],
  },
  {
    id: 'customer-checkout',
    group: 'customer',
    title: '订单确认与金额明细',
    src: screenshotAsset('customer-checkout.webp'),
    thumbnail: screenshotAsset('customer-checkout-thumb.webp'),
    width: 780,
    height: 1688,
    alt: '结算界面方案，两杯大杯加珍珠桂花乌龙，共42元，到店自取',
    caption:
      '将门店、自取方式、商品规格与金额分区展示，提供下单前的信息复核路径。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['门店与取餐方式', '金额明细结构', '确认操作层级'],
  },
  {
    id: 'customer-order',
    group: 'customer',
    title: '订单进度与取餐信息',
    src: screenshotAsset('customer-order.webp'),
    thumbnail: screenshotAsset('customer-order-thumb.webp'),
    width: 780,
    height: 1688,
    alt: '订单进度界面方案，订单DEMO-001，取餐号A018，两杯共42元',
    caption:
      '分别表达订单编号、取餐号与制作进度，让订单追踪和到店核对各有明确的信息入口。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['状态进度表达', '订单与取餐号区分', '订单信息回顾'],
  },
  {
    id: 'admin-overview',
    group: 'admin',
    title: '经营概览与数据层级',
    src: screenshotAsset('admin-overview.webp'),
    thumbnail: screenshotAsset('admin-overview-thumb.webp'),
    width: 2880,
    height: 1800,
    alt: '门店经营概览界面方案，最近7天实收8420元、412单，固定演示图表',
    caption:
      '以统一统计周期组织实收、订单与客单价，将核心指标、趋势和进行中订单放在同一工作台。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['指标与趋势层级', '统一统计口径', '数据与业务关联'],
  },
  {
    id: 'admin-orders',
    group: 'admin',
    title: '订单列表与处理状态',
    src: screenshotAsset('admin-orders.webp'),
    thumbnail: screenshotAsset('admin-orders-thumb.webp'),
    width: 2880,
    height: 1800,
    alt: '订单管理界面方案，展示DEMO-001及取餐号A018，桂花乌龙两杯42元',
    caption:
      '围绕处理状态组织筛选与操作，并用同一演示订单核对顾客端与后台的信息对应关系。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['状态筛选结构', '双端订单一致性', '处理操作入口'],
  },
  {
    id: 'admin-products',
    group: 'admin',
    title: '商品信息与可售状态',
    src: screenshotAsset('admin-products.webp'),
    thumbnail: screenshotAsset('admin-products-thumb.webp'),
    width: 2880,
    height: 1800,
    alt: '商品管理界面方案，分类、价格、在售与售罄状态列表',
    caption:
      '将分类、基础价、规格与可售状态放进表格，展示商品信息的管理结构及售罄反馈。',
    statusLabel: '界面方案 · 虚构品牌',
    features: ['商品字段结构', '规格价格关联', '可售与售罄反馈'],
  },
  {
    id: 'ai-recommend',
    group: 'ai',
    title: '口味推荐概念',
    src: screenshotAsset('ai-recommend.webp'),
    thumbnail: screenshotAsset('ai-recommend-thumb.webp'),
    width: 2880,
    height: 1800,
    alt: 'AI饮品推荐概念示意，根据清爽、低甜偏好推荐可售饮品并解释理由',
    caption:
      '从口味偏好到可售商品推荐，说明输入、结果与推荐理由的关系；仅展示概念，未接入 AI。',
    statusLabel: '能力构想 · 概念示意',
    features: ['偏好输入表达', '可售范围约束', '推荐理由呈现'],
  },
  {
    id: 'ai-analysis',
    group: 'ai',
    title: '经营分析概念',
    src: screenshotAsset('ai-analysis.webp'),
    thumbnail: screenshotAsset('ai-analysis-thumb.webp'),
    width: 2880,
    height: 1800,
    alt: 'AI经营分析概念示意，基于最近7天8420元实收与412单提供分析',
    caption:
      '基于与概览一致的固定演示数据，组织问题、趋势与结论；展示分析思路，不构成经营承诺。',
    statusLabel: '能力构想 · 概念示意',
    features: ['问题与结果结构', '统计口径一致', '概念边界说明'],
  },
]

export const tenderScreens = screenshots.filter(
  (item) => item.group === 'tender',
)
export const customerScreens = screenshots.filter(
  (item) => item.group === 'customer',
)
export const adminScreens = screenshots.filter((item) => item.group === 'admin')
export const aiScreens = screenshots.filter((item) => item.group === 'ai')

export const enterpriseProjects: EnterpriseProject[] = [
  {
    id: 'power-forecast',
    code: 'CASE A',
    title: '新能源功率预测系统',
    domain: '新能源发电监控 · 时序数据可视化',
    summary:
      '面向光伏与新能源场站的运行监控平台，将高密度气象采集指标、多周期功率预测曲线与硬件接入异常告警整合在同一工作视图中。',
    screenshotId: 'tender-power-forecast',
    modules: [
      '首页监控',
      '曲线展示',
      '场站管理',
      '报表管理',
      '上报管理',
      '告警管理',
      '日志管理',
    ],
    highlights: [
      {
        label: '多维度条件检索与导出',
        detail:
          '支持电站名称（如古顶光伏站）、15 分钟超短期分辨率及日期筛选，并提供一键数据导出。',
      },
      {
        label: '今日实时气象与发电参数',
        detail:
          '结构化呈现实际功率（MW）、全/直/散辐射（W/m²）、温湿度、压强、空气密度及日出日落时间。',
      },
      {
        label: '7 曲线双 Y 轴综合比对',
        detail:
          '以功率与辐照度双纵轴同屏展示实际、短期/超短期预测与上报功率及实测/预测全辐射走势。',
      },
      {
        label: '硬件接入异常非阻塞提示',
        detail:
          '右上角聚合逆变器、辐照仪数据接入异常浮窗，确保巡检人员在查看曲线时同步感知设备状态。',
      },
    ],
    techFocus: ['双 Y 轴高密度时序图表', '高频实时指标排版', '分层告警交互'],
  },
  {
    id: 'solar-ai-design',
    code: 'CASE B',
    title: '帷盛 AI 设计与全球项目看板',
    domain: '全球光伏工程 · GIS 地图与项目台账',
    summary:
      '服务全球光伏支架及工程设计业务的管理平台，通过全球 GIS 地图态势层与悬浮指标卡，贯通项目立项、招投标跟踪、文档沉淀与权限管控。',
    screenshotId: 'tender-solar-map',
    modules: [
      '全球态势首页',
      '新建项目',
      '项目列表',
      '项目文档',
      '配置管理',
      '权限管理',
      '操作日志',
    ],
    highlights: [
      {
        label: '全球站点分布 GIS 视角',
        detail:
          '在全屏世界地图中标注欧洲、非洲、亚洲及大洋洲区域的项目坐标点位，快速把握跨区布局。',
      },
      {
        label: '悬浮磨砂玻璃指标聚合',
        detail:
          '顶部悬浮卡实时汇总项目总数量、中标数量、中标比例（%）与中标总装机容量（MW），兼顾地图视野。',
      },
      {
        label: '时间与产品系列联动筛选',
        detail:
          '支持起止日期、本月/本年/全部快捷切换，以及全部、地面、柔性等产品系列维度的即时过滤。',
      },
      {
        label: '项目全生命周期后台骨架',
        detail:
          '侧边栏规范拆分项目管理、项目文档、配置管理、权限管理与操作日志，支撑团队协同与审计。',
      },
    ],
    techFocus: ['GIS 地图与悬浮玻璃层', '多维业务聚合看板', '企业级权限后台'],
  },
]

export const workflow = [
  {
    name: '选饮品',
    label: '分类与状态',
    customer: '按分类浏览饮品，对照价格和可售状态区分可选商品。',
    merchant: '维护商品分类、基础价格与在售状态，让菜单信息保持一致。',
  },
  {
    name: '选规格',
    label: '规格与价格',
    customer: '按杯型、温度、甜度与加料分组选择，并核对规格对应的价格。',
    merchant: '统一杯型与加料选项，接单时清楚看到每杯的制作要求。',
  },
  {
    name: '确认下单',
    label: '信息与核对',
    customer: '两杯桂花乌龙：每杯16元＋大杯2元＋珍珠3元，合计42元。',
    merchant: '同一笔 DEMO-001 订单展示两杯饮品和42元金额，减少信息落差。',
  },
  {
    name: '门店制作',
    label: '进度与流转',
    customer: '从已接单到制作中，区分当前状态与后续取餐阶段。',
    merchant: '按状态查看订单与规格，完成制作后提示进入待取餐阶段。',
  },
  {
    name: '到店取餐',
    label: '取餐与完成',
    customer: '凭取餐号 A018 到店领取，订单号与取餐号分别展示。',
    merchant: '核对取餐信息，完成本次服务，再回看经营数据。',
  },
]

// 填入经本人确认、可公开的真实信息后，联系按钮才会启用。
export const contact = { email: '', wechat: '' }

export const requirementTemplate = `设计与前端项目需求清单

项目类型与背景（B 端业务系统 / 数据可视化 / 小程序 / 3D 展示等）：
目标用户与核心使用场景：
主要模块与页面范围：
核心数据指标、图表或交互要求：
目标设备与技术栈要求：
已有原型、设计稿或接口文档：
计划周期与预算范围：
方便联系的方式：`
