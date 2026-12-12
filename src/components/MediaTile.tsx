import type { CreativeMedia } from '../data/portfolio'
import { InstagramEmbed } from './InstagramEmbed'
import { MediaImage } from './MediaState'
import { SocialEmbed } from './SocialEmbed'

type MediaTileProps = {
  item: CreativeMedia
  interaction?: 'viewer' | 'carousel'
  onOpen?: () => void
  priority?: boolean
}

export function MediaTile({ item, interaction = 'viewer', onOpen, priority = false }: MediaTileProps) {
  const opensViewer = interaction === 'viewer' && Boolean(onOpen)
  const preview = item.kind === 'social' ? (item.preview ? { ...item.preview, alt: item.alt } : undefined)
    : item.kind === 'video' ? { src: item.poster, alt: item.alt }
      : item.kind === 'image' ? { src: item.src, alt: item.alt, width: item.width, height: item.height }
        : item.images[0]
  const className = [
    'media-tile',
    `media-tile--${item.orientation}`,
    `media-tile--span-${item.span}`,
    item.kind === 'social' ? 'media-tile--social' : '',
    interaction === 'carousel' ? 'media-tile--carousel' : '',
  ].filter(Boolean).join(' ')

  return (
    <article className={className} data-media-id={item.id} data-span={item.span}>
      <div className="media-tile__frame">
        {item.kind === 'social' && item.platform === 'instagram' ? (
          <InstagramEmbed
            url={item.publicationUrl}
            preview={item.preview ? { ...item.preview, alt: item.alt } : undefined}
            eager={priority}
          />
        ) : preview && opensViewer ? (
          <button className="media-tile__preview" type="button" onClick={onOpen} aria-label={`Open ${item.title}`}>
            <MediaImage {...preview} eager={priority} />
            {item.kind === 'video' && <span className="play-indicator" aria-hidden="true">▶</span>}
          </button>
        ) : preview ? (
          <div className="media-tile__preview">
            <MediaImage {...preview} eager={priority} draggable={false} />
            {item.kind === 'video' && <span className="play-indicator" aria-hidden="true">▶</span>}
          </div>
        ) : item.kind === 'social' ? (
          <SocialEmbed platform={item.platform} url={item.publicationUrl} />
        ) : null}
        {(!preview || (item.kind === 'social' && item.platform === 'instagram')) && opensViewer && (
          <button className="media-expand" type="button" onClick={onOpen} aria-label={`Open ${item.title} in media viewer`}>
            <span aria-hidden="true">⛶</span>
          </button>
        )}
      </div>
    </article>
  )
}
