import { useEffect, useRef, useState } from 'react'
import { MediaImage, MediaSkeleton } from './MediaState'

type Platform = 'x' | 'instagram'
type Preview = { src: string; width: number; height: number; alt: string }

declare global {
  interface Window {
    twttr?: { widgets: { load: (element?: HTMLElement) => Promise<unknown> } }
    instgrm?: { Embeds: { process: () => void } }
  }
}

const scripts: Record<Platform, string> = {
  x: 'https://platform.twitter.com/widgets.js',
  instagram: 'https://www.instagram.com/embed.js',
}
const scriptLoads = new Map<string, Promise<void>>()

function apiReady(platform: Platform) {
  return platform === 'x' ? Boolean(window.twttr?.widgets) : Boolean(window.instgrm?.Embeds)
}

function loadPlatform(platform: Platform) {
  if (apiReady(platform)) return Promise.resolve()
  const src = scripts[platform]
  const cached = scriptLoads.get(src)
  if (cached) return cached

  const load = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    const script = existing ?? document.createElement('script')
    const done = () => apiReady(platform) ? resolve() : reject(new Error(`${platform} embed API unavailable`))
    script.addEventListener('load', done, { once: true })
    script.addEventListener('error', () => reject(new Error(`Unable to load ${src}`)), { once: true })
    if (!existing) {
      script.src = src
      script.async = true
      document.body.appendChild(script)
    }
  }).catch((error) => {
    scriptLoads.delete(src)
    throw error
  })

  scriptLoads.set(src, load)
  return load
}

export type SocialEmbedProps = {
  platform: Platform
  url: string
  eager?: boolean
  preview?: Preview
}

export function SocialEmbed({ platform, url, eager = false, preview }: SocialEmbedProps) {
  const root = useRef<HTMLDivElement>(null)
  const widget = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(eager)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    if (active || !root.current) return
    if (!('IntersectionObserver' in window)) return setActive(true)
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setActive(true)
        observer.disconnect()
      }
    }, { rootMargin: '320px' })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [active])

  useEffect(() => {
    if (!active || !widget.current) return
    let cancelled = false
    let finished = false
    const node = widget.current
    const markReady = () => {
      if (cancelled) return
      finished = true
      setStatus('ready')
    }
    const onInstagramMessage = (event: MessageEvent) => {
      if (platform !== 'instagram' || event.origin !== 'https://www.instagram.com') return
      const frame = node.querySelector<HTMLIFrameElement>('iframe')
      if (frame?.contentWindow === event.source) markReady()
    }
    const watchFrame = () => {
      const frame = node.querySelector<HTMLIFrameElement>('iframe:not([data-portfolio-observed])')
      if (!frame) return
      frame.dataset.portfolioObserved = 'true'
      frame.addEventListener('load', () => {
        // A blocked Instagram frame still fires load for the browser error page.
        // Instagram's real frame posts resize messages when it is usable.
        if (platform === 'x') markReady()
      }, { once: true })
    }
    const observer = new MutationObserver(watchFrame)
    observer.observe(node, { childList: true, subtree: true })
    window.addEventListener('message', onInstagramMessage)
    const timeout = window.setTimeout(() => { if (!cancelled && !finished) setStatus('failed') }, 12000)

    const initialize = async () => {
      try {
        await loadPlatform(platform)
        if (cancelled) return
        if (platform === 'x') await window.twttr?.widgets.load(node)
        else window.instgrm?.Embeds.process()
        watchFrame()
      } catch {
        if (!cancelled) setStatus('failed')
      }
    }
    void initialize()

    return () => {
      cancelled = true
      observer.disconnect()
      window.removeEventListener('message', onInstagramMessage)
      window.clearTimeout(timeout)
    }
  }, [active, platform, url])

  if (status === 'failed' && preview) {
    return <MediaImage {...preview} className="social-preview" />
  }

  return (
    <div className={`social-embed is-${status}`} ref={root} data-platform={platform}>
      {status === 'loading' && <MediaSkeleton social />}
      {status === 'failed' && <MediaSkeleton social />}
      {active && status !== 'failed' && (
        <div className="social-widget" ref={widget} aria-hidden={status !== 'ready'}>
          {platform === 'x' ? (
            <blockquote className="twitter-tweet" data-dnt="true" data-theme="dark">
              <a href={url}>Post on X</a>
            </blockquote>
          ) : (
            // Omitting data-instgrm-captioned hides the caption in Instagram's native embed.
            <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14">
              <a href={url}>Post on Instagram</a>
            </blockquote>
          )}
        </div>
      )}
    </div>
  )
}
