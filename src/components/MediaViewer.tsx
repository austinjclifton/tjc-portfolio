import { useEffect, useRef } from 'react'
import type { CreativeMedia } from '../data/portfolio'
import { InstagramEmbed } from './InstagramEmbed'
import { MediaImage, MediaVideo } from './MediaState'
import { SocialEmbed } from './SocialEmbed'

type MediaViewerProps = {
  items: CreativeMedia[]
  index: number | null
  onChange: (index: number) => void
  onClose: () => void
}

function ViewerMedia({ item }: { item: CreativeMedia }) {
  if (item.kind === 'social' && item.platform === 'instagram') return <InstagramEmbed url={item.publicationUrl} preview={item.preview ? { ...item.preview, alt: item.alt } : undefined} eager />
  if (item.kind === 'social') return <SocialEmbed platform="x" url={item.publicationUrl} preview={item.preview ? { ...item.preview, alt: item.alt } : undefined} eager />
  if (item.kind === 'video') return <MediaVideo src={item.src} poster={item.poster} />
  if (item.kind === 'image') return <MediaImage src={item.src} alt={item.alt} width={item.width} height={item.height} eager className="viewer-image" />
  return (
    <div className="viewer-collection">
      {item.images.map((image) => <MediaImage key={image.src} {...image} eager className="viewer-image" />)}
    </div>
  )
}

export function MediaViewer({ items, index, onChange, onClose }: MediaViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)
  const item = index === null ? null : items[index]
  const isOpen = index !== null

  useEffect(() => {
    if (!isOpen || !dialog.current) return
    const node = dialog.current
    restoreFocus.current = document.activeElement as HTMLElement
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    node.showModal()
    node.querySelector<HTMLButtonElement>('.viewer-close')?.focus()
    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
      if (node.open) node.close()
      restoreFocus.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!item || index === null || items.length < 2) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length)
      if (event.key === 'ArrowRight') onChange((index + 1) % items.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [index, item, items.length, onChange])

  if (!item || index === null) return null
  return (
    <dialog className="media-viewer" ref={dialog} onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === dialog.current) onClose() }} aria-labelledby="viewer-title">
      <div className="viewer-shell">
        <header className="viewer-header">
          <h2 id="viewer-title">{item.title}</h2>
          <button className="viewer-close" type="button" onClick={onClose} aria-label="Close media viewer"><span aria-hidden="true">×</span></button>
        </header>
        <div className="viewer-stage"><ViewerMedia key={item.id} item={item} /></div>
        <footer className="viewer-footer">
          <div>
            {item.organization && <span>{item.organization}</span>}
          </div>
          {items.length > 1 && (
            <div className="viewer-nav" aria-label="Media navigation">
              <button type="button" onClick={() => onChange((index - 1 + items.length) % items.length)} aria-label="Previous media"><span aria-hidden="true">‹</span></button>
              <span>{index + 1} / {items.length}</span>
              <button type="button" onClick={() => onChange((index + 1) % items.length)} aria-label="Next media"><span aria-hidden="true">›</span></button>
            </div>
          )}
        </footer>
      </div>
    </dialog>
  )
}
