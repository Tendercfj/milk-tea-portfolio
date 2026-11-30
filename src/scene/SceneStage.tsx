import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'
import type { SceneView, TeaFlavor } from './HeroScene'
import styles from './SceneStage.module.css'

const HeroScene = lazy(() => import('./HeroScene'))

const FLAVORS: { id: TeaFlavor; label: string; dot: string }[] = [
  { id: 'oolong', label: '桂花乌龙', dot: '#d89b52' },
  { id: 'matcha', label: '抹茶轻乳', dot: '#7da870' },
  { id: 'berry', label: '莓果云顶', dot: '#d87f92' },
]

const VIEWS: { id: SceneView; label: string }[] = [
  { id: 'studio', label: '全景' },
  { id: 'cup', label: '杯体' },
  { id: 'screens', label: '双端界面' },
]

function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function SceneStage({
  onSelectScreen,
}: {
  onSelectScreen?: (screenId: string) => void
}) {
  const container = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [pageVisible, setPageVisible] = useState(
    document.visibilityState === 'visible',
  )
  const [effects, setEffects] = useState(true)
  const [failed, setFailed] = useState(false)
  const [loadScene, setLoadScene] = useState(false)
  const [ready, setReady] = useState(false)
  const [flavor, setFlavor] = useState<TeaFlavor>('oolong')
  const [view, setView] = useState<SceneView>('studio')

  const handleError = useCallback(() => setFailed(true), [])
  const handleReady = useCallback(() => setReady(true), [])
  const reduced = useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '80px' },
    )
    if (container.current) observer.observe(container.current)
    const onVisibility = () =>
      setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const enabled = !reduced && effects && !failed

  useEffect(() => {
    if (!enabled || !visible || loadScene) return
    const frame = window.requestAnimationFrame(() => setLoadScene(true))
    return () => window.cancelAnimationFrame(frame)
  }, [enabled, visible, loadScene])

  return (
    <div className={styles.wrapper}>
      <div className={styles.stage} ref={container}>
        <div className={styles.stageTop}>
          <span className={styles.stageTag}>
            <span className={styles.liveDot} />
            {enabled && ready
              ? '拖拽可旋转视角 · 点击设备可放大'
              : '概念视觉预览'}
          </span>
          {!reduced && !failed && (
            <button
              type="button"
              className={styles.toggleButton}
              onClick={() => setEffects((prev) => !prev)}
              aria-pressed={effects}
            >
              3D {effects ? '开启' : '关闭'}
            </button>
          )}
        </div>

        <div className={styles.viewport}>
          <img
            className={`${styles.poster} ${enabled && ready ? styles.posterHidden : ''}`}
            src={`${import.meta.env.BASE_URL}assets/posters/tea-cup.svg`}
            alt="沏时茶饮点单系统 3D 概念预览"
            width="600"
            height="540"
            fetchPriority="high"
          />
          {enabled && loadScene && (
            <div className={styles.canvas}>
              <SceneBoundary onError={handleError}>
                <Suspense fallback={null}>
                  <HeroScene
                    active={visible && pageVisible}
                    flavor={flavor}
                    view={view}
                    onSelectScreen={onSelectScreen}
                    onError={handleError}
                    onReady={handleReady}
                  />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
        </div>

        <div className={styles.hud}>
          <div className={styles.hudGroup} role="group" aria-label="切换茶饮风味">
            {FLAVORS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.hudBtn} ${flavor === item.id ? styles.hudActive : ''}`}
                onClick={() => setFlavor(item.id)}
                aria-pressed={flavor === item.id}
              >
                <span
                  className={styles.flavorDot}
                  style={{ background: item.dot }}
                />
                {item.label}
              </button>
            ))}
          </div>
          <div className={styles.hudGroup} role="group" aria-label="切换 3D 视角">
            {VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.hudBtn} ${view === item.id ? styles.hudActive : ''}`}
                onClick={() => setView(item.id)}
                aria-pressed={view === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className={styles.caption}>
        Three.js 实时场景 · 虚构品牌「沏时」概念模型与双端界面预览
      </p>
    </div>
  )
}
