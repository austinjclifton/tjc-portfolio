import { useEffect, useRef, useState } from 'react'
import type { CreativeMedia } from '../data/portfolio'
import { MediaTile } from './MediaTile'

type DragState = { pointerId: number; startX: number; startScroll: number } | null

export function ContentGallery({ items }: { items: CreativeMedia[] }) {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState>(null)
  const [edges, setEdges] = useState({ start: true, end: true, overflow: false })

  const readScroll = () => {
    const node = track.current
    if (!node) return
    const max = Math.max(node.scrollWidth - node.clientWidth, 0)
    setEdges({ start: node.scrollLeft <= 2, end: max <= 2 || node.scrollLeft >= max - 2, overflow: max > 2 })
  }

  useEffect(() => {
    const node = track.current
    if (!node) return

    const fitEmbeds = () => {
      node.querySelectorAll<HTMLElement>('.media-tile__frame').forEach((frame) => {
        const embed = frame.querySelector<HTMLElement>('.social-embed')
        if (!embed) return
        const naturalHeight = embed.scrollHeight
        const availableHeight = frame.clientHeight
        const scale = naturalHeight > 0 && availableHeight > 0
          ? Math.min(1, availableHeight / naturalHeight)
          : 1
        const next = scale.toFixed(4)
        if (embed.style.getPropertyValue('--featured-embed-scale') !== next) {
          embed.style.setProperty('--featured-embed-scale', next)
        }
      })
      readScroll()
    }

    let animationFrame = 0
    const scheduleFit = () => {
      window.cancelAnimationFrame(animationFrame)
      animationFrame = window.requestAnimationFrame(fitEmbeds)
    }

    const resizeObserver = new ResizeObserver(scheduleFit)
    resizeObserver.observe(node)
    node.querySelectorAll<HTMLElement>('.media-tile__frame').forEach((frame) => resizeObserver.observe(frame))

    const mutationObserver = new MutationObserver((mutations) => {
      if (mutations.some((mutation) => mutation.type === 'childList' || mutation.target instanceof HTMLIFrameElement)) {
        scheduleFit()
      }
    })
    mutationObserver.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ['height', 'style'] })
    scheduleFit()

    return () => {
      window.cancelAnimationFrame(animationFrame)
      mutationObserver.disconnect()
      resizeObserver.disconnect()
    }
  }, [items.length])

  const move = (direction: -1 | 1) => {
    const node = track.current
    if (!node) return
    const cards = [...node.querySelectorAll<HTMLElement>('[data-media-id]')]
    if (!cards.length) return
    const current = cards.findIndex((card) => card.offsetLeft >= node.scrollLeft - 2)
    const nextIndex = direction > 0 ? Math.min(cards.length - 1, Math.max(0, current + 1)) : Math.max(0, current - 1)
    const inset = Number.parseFloat(getComputedStyle(node).paddingLeft) || 0
    node.scrollTo({ left: Math.max(0, cards[nextIndex].offsetLeft - inset), behavior: 'smooth' })
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (event.clientY >= bounds.bottom - 12) return
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startScroll: event.currentTarget.scrollLeft }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return
    event.currentTarget.scrollLeft = drag.current.startScroll - (event.clientX - drag.current.startX)
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    drag.current = null
    event.currentTarget.classList.remove('is-dragging')
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <section className="featured-content" aria-labelledby="featured-content-title">
      <div className="section-heading">
        <h2 id="featured-content-title">Featured Content</h2>
        {items.length > 1 && edges.overflow && (
          <div className="gallery-controls" aria-label="Featured content navigation">
            <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous featured content"><span aria-hidden="true">‹</span></button>
            <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Next featured content"><span aria-hidden="true">›</span></button>
          </div>
        )}
      </div>
      <div className="content-track" ref={track} tabIndex={0} aria-label="Featured content gallery" onScroll={readScroll} onDragStart={(event) => event.preventDefault()} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        {items.map((item, index) => <MediaTile key={item.id} item={item} priority={index === 0} interaction="carousel" />)}
      </div>
    </section>
  )
}
