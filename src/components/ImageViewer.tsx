import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Screenshot } from '../content/portfolio'
import { Icon } from './Icon'
import styles from './ImageViewer.module.css'

export function ImageViewer({
  initialId,
  items,
  onClose,
}: {
  initialId: string
  items: Screenshot[]
  onClose: () => void
}) {
  const [current, setCurrent] = useState(
    items.findIndex((item) => item.id === initialId),
  )
  const [zoomed, setZoomed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const image = items[current]

  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement as HTMLElement | null
    const scroll = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    element?.showModal()
    return () => {
      element?.close()
      document.body.style.overflow = scroll
      previous?.focus({ preventScroll: true })
    }
  }, [])

  function navigate(direction: number) {
    setCurrent((value) => (value + direction + items.length) % items.length)
    setZoomed(false)
  }

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="viewer-title"
      aria-describedby="viewer-description"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Tab') {
          const buttons = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              'button:not(:disabled)',
            ),
          )
          const first = buttons[0]
          const last = buttons[buttons.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
          }
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          navigate(-1)
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          navigate(1)
        }
      }}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>{image.statusLabel}</span>
            <h2 id="viewer-title">{image.title}</h2>
          </div>
          <button
            type="button"
            autoFocus
            className={styles.iconButton}
            aria-label="关闭图片查看器"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </header>
        <div className={`${styles.imageArea} ${zoomed ? styles.zoomed : ''}`}>
          <button
            type="button"
            className={styles.imageButton}
            onClick={() => setZoomed(!zoomed)}
            aria-label={zoomed ? '缩小图片' : '放大图片细节'}
            aria-pressed={zoomed}
            style={zoomed ? { width: image.width / 2 } : undefined}
          >
            <img
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
            />
          </button>
        </div>
        <footer className={styles.footer}>
          <p id="viewer-description">
            {image.caption}
            <span>
              点击图片{zoomed ? '恢复全图' : '查看细节'} ·{' '}
              {image.footnote ?? '虚构品牌与演示数据'}
            </span>
          </p>
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="上一张图片"
              onClick={() => navigate(-1)}
            >
              <Icon name="chevron-left" />
            </button>
            <span aria-live="polite">
              {current + 1} / {items.length}
            </span>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="下一张图片"
              onClick={() => navigate(1)}
            >
              <Icon name="chevron-right" />
            </button>
          </div>
        </footer>
      </div>
    </dialog>,
    document.body,
  )
}
