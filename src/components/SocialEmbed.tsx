import { useEffect, useRef, useState } from 'react'
import { MediaImage, MediaSkeleton, MediaUnavailable } from './MediaState'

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

type SocialEmbedProps = {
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
    const watchFrame = () => {
      const frame = node.querySelector<HTMLIFrameElement>('iframe:not([data-portfolio-observed])')
      if (!frame) return
      frame.dataset.portfolioObserved = 'true'
      frame.addEventListener('load', () => {
        if (!cancelled) {
          finished = true
          setStatus('ready')
        }
      }, { once: true })
    }
    const observer = new MutationObserver(watchFrame)
    observer.observe(node, { childList: true, subtree: true })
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
      window.clearTimeout(timeout)
    }
  }, [active, platform, url])

  if (status === 'failed' && preview) {
    return <MediaImage {...preview} className="social-preview" />
  }

  return (
    <div className={`social-embed is-${status}`} ref={root} data-platform={platform}>
      {status === 'loading' && <MediaSkeleton social />}
      {status === 'failed' && <MediaUnavailable url={url} />}
      {active && status !== 'failed' && (
        <div className="social-widget" ref={widget} aria-hidden={status !== 'ready'}>
          {platform === 'x' ? (
            <blockquote className="twitter-tweet" data-dnt="true" data-theme="dark">
              <a href={url}>Post on X</a>
            </blockquote>
          ) : (
            <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14">
              <a href={url}>Post on Instagram</a>
            </blockquote>
          )}
        </div>
      )}
    </div>
  )
}
