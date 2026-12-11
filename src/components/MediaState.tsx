import { useState } from 'react'

export function MediaSkeleton({ social = false }: { social?: boolean }) {
  return social ? (
    <div className="media-skeleton media-skeleton--social" aria-hidden="true">
      <div className="skeleton-account"><span /><div><i /><i /></div></div>
      <div className="skeleton-copy"><i /><i /></div>
      <div className="skeleton-media" />
    </div>
  ) : <div className="media-skeleton" aria-hidden="true" />
}

type MediaImageProps = {
  src: string
  alt: string
  width?: number
  height?: number
  eager?: boolean
  className?: string
  draggable?: boolean
}

export function MediaImage({ src, alt, width, height, eager = false, className = '', draggable }: MediaImageProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  return (
    <div className={`media-asset ${className} is-${status}`}>
      {status !== 'ready' && <MediaSkeleton />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        draggable={draggable}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
    </div>
  )
}

export function MediaVideo({ src, poster }: { src: string; poster: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  return (
    <div className={`media-asset viewer-video is-${status}`}>
      {status !== 'ready' && <MediaSkeleton />}
      <video src={src} poster={poster} controls playsInline preload="metadata" onLoadedMetadata={() => setStatus('ready')} onError={() => setStatus('error')} />
    </div>
  )
}
