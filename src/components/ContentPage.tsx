import { useState } from 'react'
import { getAllContent } from '../data/portfolio'
import { MediaTile } from './MediaTile'
import { MediaViewer } from './MediaViewer'

export function ContentPage() {
  const items = getAllContent()
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  return (
    <main className="page-shell">
      <div className="page-content content-page">
        <h1>Content</h1>
        <div className="media-grid">
          {items.map((item, index) => <MediaTile key={item.id} item={item} priority={index < 2} onOpen={() => setViewerIndex(index)} />)}
        </div>
        <MediaViewer items={items} index={viewerIndex} onChange={setViewerIndex} onClose={() => setViewerIndex(null)} />
      </div>
    </main>
  )
}
