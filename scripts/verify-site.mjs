import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const modulePath = process.env.PLAYWRIGHT_MODULE
const { chromium } = await import(
  modulePath ? pathToFileURL(path.resolve(modulePath)).href : 'playwright'
)
const baseURL = process.env.QA_URL || 'http://127.0.0.1:4173'
const outputDirectory = path.resolve(
  process.env.QA_OUTPUT_DIR || '/tmp/works-portfolio-qa',
)
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : {}),
})

const report = {
  url: baseURL,
  browser: browser.version(),
  checks: [],
  errors: [],
  externalRequests: [],
  sceneLoaded: false,
}
const seenScreenshots = new Set()
await mkdir(outputDirectory, { recursive: true })

function check(name, value, details) {
  assert.ok(value, `${name}${details ? `: ${details}` : ''}`)
  report.checks.push({ name, passed: true, ...(details ? { details } : {}) })
}

async function waitForImages(page) {
  await page.locator('main').waitFor()
  for (const element of await page.locator('main section').all()) {
    await element.scrollIntoViewIfNeeded()
  }
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  )
  await page.waitForTimeout(800)
  return page.evaluate(() =>
    [...document.images]
      .filter((image) => !image.naturalWidth)
      .map((image) => image.src),
  )
}

function collectErrors(page) {
  page.on('pageerror', (error) => report.errors.push(error.message))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (/HeroScene/.test(url.pathname)) report.sceneLoaded = true
    const screenshot = url.pathname.match(
      /(?:screenshots\/([^/]+?)(?:-thumb)?\.webp|tender\/(\d+)\.png)$/,
    )
    if (screenshot) seenScreenshots.add(screenshot[1] || `tender-${screenshot[2]}`)
    if (
      !['data:', 'blob:', 'about:'].includes(url.protocol) &&
      url.origin !== new URL(baseURL).origin
    ) {
      report.externalRequests.push(request.url())
    }
  })
}

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  collectErrors(page)

  for (const width of [1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 })
    await page.goto(baseURL, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    const failedImages = await waitForImages(page)
    check(
      `${width}px 图片正常加载`,
      failedImages.length === 0,
      failedImages.join(', '),
    )
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
    }))
    check(
      `${width}px 无主体横向溢出`,
      dimensions.document <= dimensions.viewport,
      JSON.stringify(dimensions),
    )
    const visibleText = await page.locator('body').innerText()
    check(
      `${width}px 网站定位与品牌标识`,
      /作品集/.test(await page.title()) &&
        /WORKS/i.test(await page.locator('header').innerText()),
    )
    check(
      `${width}px 行业系统展示存在`,
      visibleText.includes('新能源功率预测系统') &&
        visibleText.includes('帷盛 AI 设计'),
    )
    check(
      `${width}px 真实性标识`,
      visibleText.includes('虚构品牌') && visibleText.includes('演示数据'),
    )
    const background = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    )
    const channels = background.match(/[\d.]+/g)?.slice(0, 3).map(Number) || []
    check(
      `${width}px 浅色画廊背景`,
      channels.length === 3 &&
        channels.reduce((sum, value) => sum + value, 0) / 3 > 220,
      background,
    )
    const canvasBox = await page.locator('canvas').first().boundingBox()
    check(
      `${width}px 3D WebGL Canvas 已渲染`,
      !!canvasBox && canvasBox.width > 200 && canvasBox.height > 200,
      JSON.stringify(canvasBox),
    )
    const externalLinks = await page
      .locator('a[href]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href'))
          .filter((href) => /^https?:/i.test(href || '')),
      )
    check(
      `${width}px 无仓库外链`,
      !externalLinks.some((href) => /github|gitlab|gitee/i.test(href || '')),
    )
    for (const link of await page.locator('header a[href^="#"]').all()) {
      const href = await link.getAttribute('href')
      check(
        `${width}px 导航目标 ${href}`,
        !!href && (await page.locator(href).count()) === 1,
      )
    }
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForTimeout(300)
    await page.screenshot({
      path: path.join(outputDirectory, `site-${width}.png`),
      fullPage: true,
      animations: 'disabled',
    })
    if (width === 1440) {
      await page.screenshot({
        path: path.join(outputDirectory, 'hero-1440.png'),
        fullPage: false,
      })
    }
  }

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(baseURL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)

  // Test 3D flavor & camera presets + toggle
  await page.getByRole('button', { name: '抹茶轻乳' }).click()
  check(
    '3D 口味切换至抹茶轻乳',
    (await page.getByRole('button', { name: '抹茶轻乳' }).getAttribute('aria-pressed')) === 'true',
  )
  await page.getByRole('button', { name: '杯体' }).click()
  await page.waitForTimeout(800)
  check(
    '3D 视角切换至杯体',
    (await page.getByRole('button', { name: '杯体' }).getAttribute('aria-pressed')) === 'true',
  )
  await page.screenshot({
    path: path.join(outputDirectory, 'hero-matcha-cup.png'),
    fullPage: false,
  })
  await page.getByRole('button', { name: '全景' }).click()
  await page.getByRole('button', { name: '桂花乌龙' }).click()

  await page.getByRole('button', { name: /3D 开启/ }).click()
  check('可手动关闭 3D 渲染', (await page.locator('canvas').count()) === 0)
  await page.getByRole('button', { name: /3D 关闭/ }).click()
  await page.waitForTimeout(600)
  check('可重新开启 3D 渲染', (await page.locator('canvas').count()) === 1)

  const tabs = page.getByRole('tab')
  for (const tab of await tabs.all()) {
    await tab.click()
    check(
      `分类切换 ${await tab.innerText()}`,
      (await tab.getAttribute('aria-selected')) === 'true',
    )
  }
  for (const tablist of await page.getByRole('tablist').all()) {
    const items = tablist.getByRole('tab')
    await items.first().focus()
    await page.keyboard.press('ArrowRight')
    check(
      `Tablist 右箭头 ${await tablist.getAttribute('aria-label')}`,
      (await items.nth(1).getAttribute('aria-selected')) === 'true',
    )
    await page.keyboard.press('End')
    check(
      `Tablist End ${await tablist.getAttribute('aria-label')}`,
      (await items.last().getAttribute('aria-selected')) === 'true',
    )
    await page.keyboard.press('Home')
    check(
      `Tablist Home ${await tablist.getAttribute('aria-label')}`,
      (await items.first().getAttribute('aria-selected')) === 'true',
    )
  }

  const openers = page
    .locator('button')
    .filter({ has: page.locator('img[src*="screenshots"], img[src*="tender"]') })
  check('图片存在可访问的放大入口', (await openers.count()) > 0)
  const opener = openers.first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor({ state: 'visible' })
  check('Enter 打开图片查看器', await dialog.isVisible())
  check(
    '打开后焦点进入查看器',
    await dialog.evaluate((element) =>
      element.contains(document.activeElement),
    ),
  )
  check(
    '查看器锁定背景滚动',
    await page.evaluate(() => document.body.style.overflow === 'hidden'),
  )
  const firstImage = await dialog.locator('img').getAttribute('src')
  await page.keyboard.press('ArrowRight')
  check(
    '右箭头切换图片',
    (await dialog.locator('img').getAttribute('src')) !== firstImage,
  )
  await page.keyboard.press('ArrowLeft')
  check(
    '左箭头切回图片',
    (await dialog.locator('img').getAttribute('src')) === firstImage,
  )
  await dialog.getByRole('button', { name: '放大图片细节' }).click()
  check(
    '图片细节放大有效',
    (await dialog
      .getByRole('button', { name: '缩小图片' })
      .getAttribute('aria-pressed')) === 'true',
  )
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  check(
    'Esc 关闭查看器并归还焦点',
    await opener.evaluate((element) => element === document.activeElement),
  )
  check(
    '关闭后恢复背景滚动',
    await page.evaluate(() => document.body.style.overflow !== 'hidden'),
  )

  const copyButton = page.getByRole('button', { name: /复制.*需求清单/ })
  await copyButton.click()
  const clipboard = await page.evaluate(() => navigator.clipboard.readText())
  check(
    '复制需求清单',
    clipboard.length > 50 && clipboard.includes('项目') && clipboard.includes('需求'),
  )
  check(
    '全部 11 张界面素材可完整浏览（2 套行业系统 + 9 张茶饮全案）',
    seenScreenshots.size === 11,
    [...seenScreenshots].sort().join(', '),
  )

  await context.close()
  const reducedContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  const reducedPage = await reducedContext.newPage()
  collectErrors(reducedPage)
  await reducedPage.goto(baseURL, { waitUntil: 'networkidle' })
  check('减少动画模式标题可读', await reducedPage.locator('main h1').isVisible())
  check(
    '减少动画模式不创建 WebGL Canvas',
    (await reducedPage.locator('canvas').count()) === 0,
  )
  check(
    '减少动画模式图片正常加载',
    (await waitForImages(reducedPage)).length === 0,
  )
  await reducedContext.close()

  const fallbackContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  })
  const fallbackPage = await fallbackContext.newPage()
  collectErrors(fallbackPage)
  await fallbackPage.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (
        kind === 'webgl' ||
        kind === 'webgl2' ||
        kind === 'experimental-webgl'
      ) {
        return null
      }
      return getContext.call(this, kind, ...args)
    }
  })
  await fallbackPage.goto(baseURL, { waitUntil: 'networkidle' })
  await fallbackPage.waitForTimeout(800)
  check(
    'WebGL 不可用时界面素材正常',
    (await waitForImages(fallbackPage)).length === 0,
  )
  check(
    'WebGL 不可用时正文与海报仍可读',
    await fallbackPage.locator('main h1').isVisible(),
  )
  await fallbackContext.close()

  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 900 },
  })
  const mobilePage = await mobileContext.newPage()
  collectErrors(mobilePage)
  await mobilePage.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Clipboard denied')) },
    })
  })
  await mobilePage.goto(baseURL, { waitUntil: 'networkidle' })
  await mobilePage.getByRole('button', { name: '打开导航' }).click()
  check(
    '手机导航打开',
    await mobilePage.getByRole('navigation', { name: '主导航' }).isVisible(),
  )
  await mobilePage
    .getByRole('navigation', { name: '主导航' })
    .locator('a[href="#projects"]')
    .click()
  check(
    '手机导航跳转并收起',
    (await mobilePage.getByRole('button', { name: '打开导航' }).isVisible()) &&
      (await mobilePage.evaluate(() => location.hash === '#projects')),
  )
  await mobilePage.getByRole('button', { name: /复制.*需求清单/ }).click()
  check(
    '复制拒绝后显示手动复制文本',
    (await mobilePage.locator('textarea').isVisible()) &&
      (await mobilePage.locator('[role="status"]').innerText()).includes('手动'),
  )
  await mobileContext.close()

  check(
    '页面没有未处理异常',
    report.errors.length === 0,
    report.errors.join('; '),
  )
  check(
    '不请求任何外部资源或 API',
    report.externalRequests.length === 0,
    report.externalRequests.join('; '),
  )
  check('3D 场景模块已按需加载', report.sceneLoaded)
  console.log(JSON.stringify(report, null, 2))
} catch (error) {
  report.failure = error.message
  console.error(error)
  process.exitCode = 1
} finally {
  await writeFile(
    path.join(outputDirectory, 'report.json'),
    JSON.stringify(report, null, 2),
  )
  await browser.close()
}
