import { getFeaturedMedia, profile } from '../data/portfolio'
import { ContentGallery } from './ContentGallery'

export function HomePage({ navigate }: { navigate: (path: string) => void }) {
  const featured = getFeaturedMedia()
  const showPortraitPlaceholder = import.meta.env.DEV && !profile.portrait
  const hasPortraitArea = Boolean(profile.portrait || showPortraitPlaceholder)

  return (
    <main className="page-shell">
      <div className="home-section-inner">
        <section className={`home-intro${hasPortraitArea ? '' : ' home-intro--no-portrait'}`} aria-labelledby="home-title">
          <div className="home-intro__copy">
            <h1 id="home-title">Trevor <span>Clifton</span></h1>
            <p className="home-identity">{profile.identity}</p>
            <p className="home-summary">{profile.intro}</p>
          </div>
          {profile.portrait && <div className="home-portrait"><img src={profile.portrait} alt="Portrait of Trevor Clifton" /></div>}
          {showPortraitPlaceholder && (
            <div className="home-portrait home-portrait--placeholder" aria-label="Development preview for Trevor Clifton’s future portrait">
              <strong>Portrait · 4:5</strong>
              <small>Final image required</small>
            </div>
          )}
        </section>
      </div>
      <div className="featured-exhibition">
        <div className="featured-exhibition__inner">
        <ContentGallery items={featured} />
          <div className="view-all-wrap"><a className="text-link view-all-link" href="/content" onClick={(event) => { event.preventDefault(); navigate('/content') }}>View All</a></div>
        </div>
      </div>
      <div className="home-section-inner">
        <section className="about-preview" aria-labelledby="about-preview-title">
          <h2 id="about-preview-title">About Me</h2>
          <div>
            <p>{profile.aboutPreview}</p>
            <a className="text-link" href="/about" onClick={(event) => { event.preventDefault(); navigate('/about') }}>More About Me</a>
          </div>
        </section>
      </div>
    </main>
  )
}
