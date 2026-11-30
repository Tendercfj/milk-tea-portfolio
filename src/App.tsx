import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { Icon } from './components/Icon'
import { ImageViewer } from './components/ImageViewer'
import { SceneStage } from './scene/SceneStage'
import {
  adminScreens,
  aiScreens,
  contact,
  customerScreens,
  enterpriseProjects,
  requirementTemplate,
  screenshots,
  tenderScreens,
  workflow,
} from './content/portfolio'
import type { Screenshot } from './content/portfolio'
import styles from './App.module.css'

const navItems = [
  ['overview', '概览'],
  ['enterprise', '行业系统'],
  ['projects', '茶饮全案'],
  ['customer', '双端界面'],
  ['delivery', '交付'],
] as const

const customerLabels = ['菜单浏览', '规格选择', '订单确认', '取餐进度']
const adminLabels = ['经营概览', '订单管理', '商品管理']
const stepIcons = ['grid', 'sliders', 'bag', 'clock', 'cup'] as const

const stepTargets: {
  section: 'customer' | 'admin'
  index: number
  label: string
}[] = [
  { section: 'customer', index: 0, label: '查看菜单浏览界面' },
  { section: 'customer', index: 1, label: '查看规格选择界面' },
  { section: 'customer', index: 2, label: '查看订单确认界面' },
  { section: 'admin', index: 1, label: '查看后台订单管理' },
  { section: 'customer', index: 3, label: '查看取餐进度界面' },
]

function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
  )
  const current = tabs.indexOf(document.activeElement as HTMLButtonElement)
  if (current < 0) return
  const next =
    event.key === 'ArrowRight'
      ? (current + 1) % tabs.length
      : event.key === 'ArrowLeft'
        ? (current - 1 + tabs.length) % tabs.length
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? tabs.length - 1
            : -1
  if (next >= 0) {
    event.preventDefault()
    tabs[next].focus()
    tabs[next].click()
  }
}

function SectionHeading({
  kicker,
  title,
  description,
  children,
}: {
  kicker: string
  title: ReactNode
  description?: string
  children?: ReactNode
}) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        <span className={styles.kicker}>{kicker}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('overview')
  const [step, setStep] = useState(0)
  const [customerIndex, setCustomerIndex] = useState(0)
  const [adminIndex, setAdminIndex] = useState(0)
  const [viewer, setViewer] = useState<Screenshot | null>(null)
  const [showTemplate, setShowTemplate] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'failed'>(
    'idle',
  )
  const [copyKind, setCopyKind] = useState('需求清单')
  const [copiedText, setCopiedText] = useState(requirementTemplate)

  const page = useRef<HTMLDivElement>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const customer = customerScreens[customerIndex]
  const admin = adminScreens[adminIndex]

  useEffect(() => {
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveNav(entry.target.id)
        }
      },
      { rootMargin: '-20% 0px -60% 0px' },
    )
    navItems.forEach(([id]) => {
      const section = document.getElementById(id)
      if (section) navObserver.observe(section)
    })

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.06 },
    )
    page.current
      ?.querySelectorAll('[data-reveal]')
      .forEach((element) => revealObserver.observe(element))

    return () => {
      navObserver.disconnect()
      revealObserver.disconnect()
      clearTimeout(copyTimer.current)
    }
  }, [])

  function handleSelectScreenById(screenId: string) {
    const match = screenshots.find((item) => item.id === screenId)
    if (match) setViewer(match)
  }

  function handleStepJump() {
    const target = stepTargets[step]
    if (target.section === 'customer') {
      setCustomerIndex(target.index)
      document.getElementById('customer')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      setAdminIndex(target.index)
      document.getElementById('admin')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  function handleTiltMove(
    event: MouseEvent<HTMLDivElement>,
    maxAngle: number,
  ) {
    const node = event.currentTarget
    const rect = node.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    node.style.setProperty('--rx', `${(-y * maxAngle).toFixed(2)}deg`)
    node.style.setProperty('--ry', `${(x * maxAngle).toFixed(2)}deg`)
  }

  function resetTilt(event: MouseEvent<HTMLDivElement>) {
    const node = event.currentTarget
    node.style.setProperty('--rx', '0deg')
    node.style.setProperty('--ry', '0deg')
  }

  async function copyText(value: string, kind: string) {
    clearTimeout(copyTimer.current)
    setCopiedText(value)
    setCopyKind(kind)
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(value)
      setCopyState('success')
      copyTimer.current = setTimeout(() => setCopyState('idle'), 4500)
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div ref={page} className={styles.page}>
      <a className={styles.skipLink} href="#main">
        跳转到正文
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a
            href="#overview"
            className={styles.brand}
            aria-label="WORKS. 设计与前端作品集，返回顶部"
          >
            <strong>
              WORKS<span>.</span>
            </strong>
            <span className={styles.brandNote}>设计与前端工程作品集</span>
          </a>

          <nav
            className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
            aria-label="主导航"
            id="site-nav"
          >
            {navItems.map(([id, name]) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeNav === id ? styles.activeNav : ''}
                onClick={() => setMenuOpen(false)}
                aria-current={activeNav === id ? 'location' : undefined}
              >
                {name}
              </a>
            ))}
            <a
              href="#contact"
              className={styles.mobileContact}
              onClick={() => setMenuOpen(false)}
            >
              项目沟通与需求清单
            </a>
          </nav>

          <a href="#contact" className={styles.headerCta}>
            项目沟通
            <Icon name="arrow" size={14} />
          </a>

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? '关闭导航' : '打开导航'}
            aria-expanded={menuOpen}
            aria-controls="site-nav"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </header>

      <main id="main">
        <section id="overview" className={`${styles.hero} ${styles.container}`}>
          <div className={styles.heroCopy}>
            <div className={styles.statusPill}>
              <span className={styles.statusDot} />
              行业系统 · 消费产品 · 3D 交互
            </div>
            <h1>
              从复杂行业系统到消费产品，
              <br />
              做清晰、可落地的数字界面。
            </h1>
            <p className={styles.heroDescription}>
              收录新能源功率预测、全球光伏项目看板等非点单类 B
              端业务系统界面，同时完整展示茶饮到店自取双端设计全案与 Three.js
              实时 3D 交互演示。
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primaryButton} href="#enterprise">
                查看行业系统实战
                <Icon name="arrow" size={16} />
              </a>
              <a className={styles.secondaryButton} href="#projects">
                查看茶饮 3D 全案
              </a>
            </div>
            <dl className={styles.heroStats}>
              <div>
                <dt>行业系统实战</dt>
                <dd>新能源监控 · 光伏地图台</dd>
              </div>
              <div>
                <dt>茶饮全案设计</dt>
                <dd>移动 4 屏 · 后台 3 屏 · AI 2 屏</dd>
              </div>
              <div>
                <dt>前端与 3D 栈</dt>
                <dd>React 19 · TypeScript · Three.js</dd>
              </div>
            </dl>
          </div>

          <div className={styles.heroStage}>
            <SceneStage onSelectScreen={handleSelectScreenById} />
          </div>
        </section>

        <section
          id="enterprise"
          className={`${styles.section} ${styles.surfaceBand}`}
        >
          <div className={styles.container} data-reveal>
            <SectionHeading
              kicker="01 · 行业业务系统（非点单项目）"
              title="能源监控与全球项目管理：处理高密度数据与多维态势"
              description="以下两套系统面向新能源场站运维与全球光伏工程管理场景，重点解决多曲线比对、实时告警感知、GIS 地图分布与多角色权限管理问题。"
            >
              <span className={styles.countTag}>
                <Icon name="monitor" size={14} />
                实际系统界面 · 2 套
              </span>
            </SectionHeading>

            <div className={styles.enterpriseList}>
              {enterpriseProjects.map((project, idx) => {
                const screen =
                  tenderScreens.find((s) => s.id === project.screenshotId) ??
                  tenderScreens[idx]
                return (
                  <article className={styles.enterpriseCard} key={project.id}>
                    <div
                      className={styles.enterpriseVisual}
                      onMouseMove={(e) => handleTiltMove(e, 3.2)}
                      onMouseLeave={resetTilt}
                    >
                      <div className={styles.enterpriseBrowser}>
                        <div className={styles.browserBar}>
                          <div
                            className={styles.browserDots}
                            aria-hidden="true"
                          >
                            <i />
                            <i />
                            <i />
                          </div>
                          <span className={styles.browserTitle}>
                            {project.title}
                          </span>
                          <span className={styles.enterpriseTag}>
                            {project.code}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={styles.enterpriseImgBtn}
                          onClick={() => setViewer(screen)}
                          aria-label={`放大查看系统界面：${project.title}`}
                        >
                          <img
                            src={screen.thumbnail}
                            width={screen.width}
                            height={screen.height}
                            alt={screen.alt}
                            loading="lazy"
                          />
                          <span className={styles.enterpriseZoom}>
                            <Icon name="zoom" size={15} />
                            点击放大看细节
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className={styles.enterpriseInfo}>
                      <span className={styles.enterpriseDomain}>
                        {project.domain}
                      </span>
                      <h3>{project.title}</h3>
                      <p className={styles.enterpriseSummary}>
                        {project.summary}
                      </p>

                      <div className={styles.highlightGrid}>
                        {project.highlights.map((item) => (
                          <div key={item.label} className={styles.highlightItem}>
                            <strong>{item.label}</strong>
                            <p>{item.detail}</p>
                          </div>
                        ))}
                      </div>

                      <div className={styles.enterpriseMeta}>
                        <div>
                          <small>系统主要模块</small>
                          <div className={styles.moduleTags}>
                            {project.modules.map((mod) => (
                              <span key={mod}>{mod}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <small>界面与技术要点</small>
                          <div className={styles.techTags}>
                            {project.techFocus.map((tag) => (
                              <span key={tag}>{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section
          id="projects"
          className={`${styles.section} ${styles.container}`}
          data-reveal
        >
          <div className={styles.caseHeader}>
            <div>
              <span className={styles.kicker}>02 · 消费端概念全案（茶饮系统）</span>
              <h2>「沏时」茶饮点单系统</h2>
              <p className={styles.caseSummary}>
                围绕单门店「到店自取」场景，独立制作了顾客点单小程序与门店管理工作台两端全套界面，并探索在菜单推荐与经营复盘中引入
                AI 辅助的合理边界。
              </p>
              <p className={styles.boundaryNote}>
                本案例展示原创界面方案与前端交互实现；「沏时」为虚构品牌，界面内的业务操作与
                AI 结果均为固定演示数据。
              </p>
            </div>
            <dl className={styles.specGrid}>
              <div>
                <dt>使用场景</dt>
                <dd>单门店 · 到店自取</dd>
              </div>
              <div>
                <dt>屏幕构成</dt>
                <dd>移动 4 屏 · 后台 3 屏 · AI 2 屏</dd>
              </div>
              <div>
                <dt>对照订单</dt>
                <dd>DEMO-001 · 取餐号 A018 · ¥42</dd>
              </div>
              <div>
                <dt>7 日统计口径</dt>
                <dd>实收 ¥8,420 · 有效订单 412 笔</dd>
              </div>
            </dl>
          </div>

          <div id="workflow" className={styles.workflowBox}>
            <div className={styles.workflowHead}>
              <div>
                <h3>先理顺订单流转，再组织两端的界面</h3>
                <p>
                  同一笔自取订单，在顾客端与门店端呈现各自关心的信息重心。
                </p>
              </div>
              <span className={styles.stepCounter}>
                0{step + 1} / 0{workflow.length}
              </span>
            </div>

            <div
              className={styles.workflowSteps}
              role="tablist"
              aria-label="业务流程步骤"
              onKeyDown={handleTabKeys}
            >
              {workflow.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  id={`flow-tab-${index}`}
                  aria-selected={step === index}
                  tabIndex={step === index ? 0 : -1}
                  aria-controls="flow-panel"
                  className={`${styles.stepBtn} ${step === index ? styles.selectedStep : ''}`}
                  onClick={() => setStep(index)}
                >
                  <span className={styles.stepIcon}>
                    <Icon name={stepIcons[index]} size={18} />
                  </span>
                  <div className={styles.stepText}>
                    <small>0{index + 1}</small>
                    <strong>{item.name}</strong>
                    <span>{item.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div
              className={styles.flowPanel}
              id="flow-panel"
              role="tabpanel"
              aria-labelledby={`flow-tab-${step}`}
            >
              <div className={styles.perspectiveCard}>
                <span className={styles.perspectiveTitle}>
                  <Icon name="phone" size={15} />
                  顾客视角
                </span>
                <p>{workflow[step].customer}</p>
              </div>
              <div className={styles.perspectiveCard}>
                <span className={styles.perspectiveTitle}>
                  <Icon name="monitor" size={15} />
                  门店视角
                </span>
                <p>{workflow[step].merchant}</p>
              </div>
              <button
                type="button"
                className={styles.flowJump}
                onClick={handleStepJump}
              >
                {stepTargets[step].label}
                <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
        </section>

        <section
          id="customer"
          className={`${styles.section} ${styles.surfaceBand}`}
        >
          <div className={styles.container} data-reveal>
            <SectionHeading
              kicker="02-A · 顾客点单端"
              title="移动端：让选择路径更短、价格更透明"
              description="通过 3D 空间卡组浏览 4 个核心画面，支持悬停视差与点击切换，点击主手机即可放大查看 2× 原图。"
            >
              <span className={styles.countTag}>
                <Icon name="phone" size={14} />
                移动界面 · 4 屏
              </span>
            </SectionHeading>

            <div className={styles.customerShowcase}>
              <div className={styles.customerSidebar}>
                <div
                  className={styles.customerTabs}
                  role="tablist"
                  aria-label="顾客端画面"
                  onKeyDown={handleTabKeys}
                >
                  {customerScreens.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      id={`customer-tab-${index}`}
                      aria-controls="customer-panel"
                      aria-selected={customerIndex === index}
                      tabIndex={customerIndex === index ? 0 : -1}
                      className={
                        customerIndex === index ? styles.selectedCustomer : ''
                      }
                      onClick={() => setCustomerIndex(index)}
                    >
                      <span className={styles.tabNum}>0{index + 1}</span>
                      <span>{customerLabels[index]}</span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>

                <div
                  className={styles.customerCaption}
                  role="tabpanel"
                  id="customer-panel"
                  aria-labelledby={`customer-tab-${customerIndex}`}
                >
                  <h3>{customer.title}</h3>
                  <p>{customer.caption}</p>
                  <div className={styles.chips}>
                    {customer.features.map((feature) => (
                      <span key={feature}>{feature}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={styles.zoomAction}
                    onClick={() => setViewer(customer)}
                  >
                    <Icon name="zoom" size={16} />
                    查看高清原图（2× 尺寸）
                  </button>
                </div>
              </div>

              <div
                className={styles.phoneDeckStage}
                onMouseMove={(e) => handleTiltMove(e, 7)}
                onMouseLeave={resetTilt}
              >
                <div className={styles.phoneDeck}>
                  {customerScreens.map((item, index) => {
                    const offset =
                      (index - customerIndex + customerScreens.length) %
                      customerScreens.length
                    const slotClass =
                      offset === 0
                        ? styles.deckFront
                        : offset === 1
                          ? styles.deckRight
                          : offset === 3
                            ? styles.deckLeft
                            : styles.deckBack

                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles.deckCard} ${slotClass}`}
                        onClick={() =>
                          offset === 0
                            ? setViewer(item)
                            : setCustomerIndex(index)
                        }
                        aria-label={
                          offset === 0
                            ? `放大查看顾客端：${item.title}`
                            : `切换至：${item.title}`
                        }
                      >
                        <span className={styles.phoneNotch} aria-hidden="true" />
                        <img
                          src={item.thumbnail}
                          width="390"
                          height="844"
                          alt={offset === 0 ? item.alt : ''}
                          loading="lazy"
                        />
                        {offset === 0 && (
                          <span className={styles.deckHint}>
                            <Icon name="zoom" size={14} />
                            点击放大
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                <span className={styles.deckFootnote}>
                  悬停感受空间视差 · 点击侧边手机可切换画面
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="admin"
          className={`${styles.section} ${styles.container}`}
          data-reveal
        >
          <SectionHeading
            kicker="02-B · 茶饮门店后台与 AI 构想"
            title="管理后台：让经营指标与订单履约一目了然"
            description="统一统计周期口径，并将待处理订单与商品在售状态直接关联。"
          >
            <div
              className={styles.adminTabs}
              role="tablist"
              aria-label="商家端画面"
              onKeyDown={handleTabKeys}
            >
              {adminScreens.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`admin-tab-${index}`}
                  aria-selected={adminIndex === index}
                  tabIndex={adminIndex === index ? 0 : -1}
                  aria-controls="admin-panel"
                  className={adminIndex === index ? styles.selectedAdmin : ''}
                  onClick={() => setAdminIndex(index)}
                >
                  <Icon
                    name={index === 0 ? 'chart' : index === 1 ? 'bag' : 'grid'}
                    size={15}
                  />
                  {adminLabels[index]}
                </button>
              ))}
            </div>
          </SectionHeading>

          <div
            className={styles.browserPerspective}
            onMouseMove={(e) => handleTiltMove(e, 3.2)}
            onMouseLeave={resetTilt}
          >
            <div
              className={styles.browserFrame}
              role="tabpanel"
              id="admin-panel"
              aria-labelledby={`admin-tab-${adminIndex}`}
            >
              <div className={styles.browserBar}>
                <div className={styles.browserDots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <span className={styles.browserTitle}>
                  沏时门店工作台 · {admin.title}
                </span>
                <span className={styles.browserStatus}>界面方案</span>
              </div>
              <button
                type="button"
                className={styles.adminImage}
                onClick={() => setViewer(admin)}
                aria-label={`放大查看画面：商家端${admin.title}`}
              >
                <img
                  src={admin.thumbnail}
                  width="1440"
                  height="900"
                  alt={admin.alt}
                  loading="lazy"
                />
                <span className={styles.adminZoom}>
                  <Icon name="zoom" size={16} />
                  放大查看原图
                </span>
              </button>
            </div>
          </div>

          <div className={styles.adminMetaRow}>
            <div className={styles.adminFeatures}>
              {admin.features.map((feature, index) => (
                <div key={feature}>
                  <span>0{index + 1}</span>
                  <strong>{feature}</strong>
                </div>
              ))}
            </div>
            <p className={styles.consistencyNote}>
              两端数据对齐：订单 DEMO-001 · 桂花乌龙 × 2 · ¥42 · 取餐号 A018
            </p>
          </div>

          <div id="ai" className={styles.aiSubBlock}>
            <div className={styles.aiSubHeader}>
              <div>
                <span className={styles.kicker}>AI 能力构想 · 概念示意</span>
                <h3>克制地引入 AI：先界定位置与可信边界</h3>
              </div>
              <span className={styles.conceptPill}>
                固定演示内容 · 未接入真实 AI 接口
              </span>
            </div>

            <div className={styles.aiGrid}>
              {aiScreens.map((item, index) => (
                <article className={styles.aiCard} key={item.id}>
                  <button
                    type="button"
                    className={styles.aiImage}
                    onClick={() => setViewer(item)}
                    aria-label={`查看概念画面：${item.title}`}
                  >
                    <img
                      src={item.thumbnail}
                      width="1440"
                      height="900"
                      alt={item.alt}
                      loading="lazy"
                    />
                    <span className={styles.aiZoomBadge}>
                      <Icon name="zoom" size={14} />
                      查看大图
                    </span>
                  </button>
                  <div className={styles.aiCardBody}>
                    <div className={styles.aiCardMeta}>
                      <span>{index ? '经营辅助' : '点单推荐'}</span>
                      <span>0{index + 1}</span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.caption}</p>
                    <div className={styles.aiPipeline}>
                      {item.features.map((feature, itemIndex) => (
                        <div key={feature}>
                          <small>{['输入', '输出', '边界'][itemIndex]}</small>
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="delivery"
          className={`${styles.section} ${styles.surfaceBand}`}
        >
          <div className={styles.container} data-reveal>
            <SectionHeading
              kicker="03 · 工程方法与交付说明"
              title="从行业系统到创意交互，保持一致的工程标准"
              description="不论是高密度数据后台还是消费端 3D 体验页，重点都是结构清晰、状态可验证与可维护交接。"
            />

            <div className={styles.approachGrid}>
              {[
                {
                  num: '01',
                  title: '复杂数据与业务系统经验',
                  desc: '具备新能源监控双轴多曲线图表、全球 GIS 地图调度与多权限中后台系统的实际设计与开发落地经验。',
                },
                {
                  num: '02',
                  title: '3D 场景与空间交互能力',
                  desc: '首页采用 Three.js 实时渲染物理玻璃茶杯与多端设备模型，配合 3D 空间卡组与桌面视差框，并保留完整降级路径。',
                },
                {
                  num: '03',
                  title: '可访问性与静态零依赖交付',
                  desc: '基于 React 19 与 TypeScript 组织，支持键盘焦点管理、原图查看缩放、减少动画模式与本地纯静态构建。',
                },
              ].map((item) => (
                <article className={styles.approachCard} key={item.num}>
                  <span className={styles.approachNum}>{item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>

            <div className={styles.deliveryGrid}>
              <div className={styles.deliveryCard}>
                <h3>本作品集展示内容</h3>
                <ul>
                  <li>
                    <strong>2 套行业系统实战界面</strong>
                    <span>
                      新能源功率预测监控台、帷盛 AI 设计与全球光伏项目地图看板
                    </span>
                  </li>
                  <li>
                    <strong>9 张茶饮全案制作稿 + 3D 场景</strong>
                    <span>
                      顾客端 4 屏、门店后台 3 屏、AI 概念 2 屏及 Three.js 实时展示
                    </span>
                  </li>
                  <li>
                    <strong>工程与源码交接规范</strong>
                    <span>
                      React / TypeScript 组件化架构、设计变量与响应式适配
                    </span>
                  </li>
                </ul>
              </div>

              <div className={styles.deliveryCard}>
                <h3>实际项目合作流程</h3>
                <ol>
                  <li>
                    <span>01</span>
                    <div>
                      <strong>需求与范围确认</strong>
                      <p>明确业务目标、系统模块或页面清单与排期</p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <strong>原型与界面梳理</strong>
                      <p>拆解角色流程与指标口径，确定关键交互状态</p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <strong>前端工程与验收交接</strong>
                      <p>完成业务页面、图表/GIS/3D 集成、多端测试与源码交付</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            <p className={styles.scopeNotice}>
              说明：行业系统板块展示过往非点单类 B 端系统的演示环境界面；茶饮「沏时」板块为静态概念设计全案与演示数据，不含真实支付、数据库、后端服务或在线
              AI 接口。
            </p>
          </div>
        </section>

        <section id="contact" className={styles.contactSection} data-reveal>
          <div className={styles.container}>
            <div className={styles.contactGrid}>
              <div className={styles.contactCopy}>
                <span className={styles.contactKicker}>开始交流</span>
                <h2>
                  有系统界面、数据看板或前端项目？
                  <br />
                  可以从一份需求清单聊起。
                </h2>
                <p>
                  无论是行业后台与可视化系统重构、消费端应用界面，还是 3D
                  交互页面实现，都可以先梳理清楚范围、设备与已有素材。
                </p>
              </div>

              <div className={styles.contactPanel}>
                <h3>项目需求模板</h3>
                <p>
                  包含项目类型、核心页面或图表模块、目标设备与计划周期，复制后即可填写。
                </p>

                <div className={styles.contactActions}>
                  {contact.email && (
                    <a
                      className={styles.contactBtn}
                      href={`mailto:${contact.email}`}
                    >
                      <Icon name="mail" size={16} />
                      发送邮件
                    </a>
                  )}
                  {contact.wechat && (
                    <button
                      type="button"
                      className={styles.contactBtn}
                      onClick={() => copyText(contact.wechat, '微信号')}
                    >
                      <Icon name="copy" size={16} />
                      复制微信号
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.contactPrimaryBtn}
                    onClick={() => copyText(requirementTemplate, '需求清单')}
                  >
                    <Icon
                      name={
                        copyState === 'success' && copyKind === '需求清单'
                          ? 'check'
                          : 'copy'
                      }
                      size={16}
                    />
                    {copyState === 'success' && copyKind === '需求清单'
                      ? '已复制需求清单'
                      : '复制项目需求清单'}
                  </button>
                  <button
                    type="button"
                    className={styles.contactGhostBtn}
                    onClick={() => setShowTemplate((prev) => !prev)}
                    aria-expanded={showTemplate}
                  >
                    {showTemplate ? '收起模板' : '预览模板内容'}
                  </button>
                </div>

                <div
                  className={styles.copyStatus}
                  role="status"
                  aria-live="polite"
                >
                  {copyState === 'success'
                    ? `${copyKind}已复制到剪贴板，粘贴后即可填写。`
                    : copyState === 'failed'
                      ? '浏览器限制了自动复制，请在下方文本框中手动选择复制。'
                      : !contact.email && !contact.wechat
                        ? '公开联系方式暂未配置 · 可先复制或预览需求清单'
                        : '欢迎通过以上方式沟通项目细节'}
                </div>

                {(copyState === 'failed' || showTemplate) && (
                  <div className={styles.copyFallback}>
                    <label htmlFor="copy-template">
                      {copyState === 'failed'
                        ? `${copyKind}（请全选复制）`
                        : '需求清单内容预览'}
                    </label>
                    <textarea
                      id="copy-template"
                      readOnly
                      value={
                        copyState === 'failed' ? copiedText : requirementTemplate
                      }
                      rows={9}
                      onFocus={(event) => event.currentTarget.select()}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <a href="#overview" className={styles.footerBrand}>
            WORKS<span>.</span>
          </a>
          <span>© 2026 设计与前端工程作品集</span>
          <a href="#overview" className={styles.backToTop}>
            回到顶部
            <Icon
              name="down"
              size={14}
              style={{ transform: 'rotate(180deg)' }}
            />
          </a>
        </div>
      </footer>

      {viewer && (
        <ImageViewer
          key={viewer.id}
          initialId={viewer.id}
          items={screenshots.filter((item) => item.group === viewer.group)}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  )
}

export default App
