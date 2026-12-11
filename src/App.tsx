import { useCallback, useEffect, useState } from 'react'
import { AboutPage } from './components/AboutPage'
import { HomePage } from './components/HomePage'
import { ContentPage } from './components/ContentPage'
import { profile } from './data/portfolio'

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const toRelativePath = (pathname: string) => {
  const relative = pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname
  return ['/content', '/about'].includes(relative) ? relative : '/'
}
const readPath = () => {
  const redirectedPath = new URLSearchParams(window.location.search).get('path')
  return toRelativePath(redirectedPath || window.location.pathname)
}
const links = [{ href: '/', label: 'Home' }, { href: '/content', label: 'Content' }, { href: '/about', label: 'About' }]

function LinkedInIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04s-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.63-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V9h3.56v11.45ZM22.23 0H1.77A1.75 1.75 0 0 0 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45A1.76 1.76 0 0 0 24 22.27V1.73A1.76 1.76 0 0 0 22.23 0Z" /></svg>
}

function EmailIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 3.25-8 5.25-8-5.25V6l8 5 8-5v1.25Z" /></svg>
}

export default function App() {
  const [path, setPath] = useState(readPath)

  useEffect(() => {
    const syncPath = () => setPath(readPath())
    window.addEventListener('popstate', syncPath)
    return () => window.removeEventListener('popstate', syncPath)
  }, [])

  useEffect(() => {
    document.title = path === '/content' ? 'Content — Trevor Clifton' : path === '/about' ? 'About — Trevor Clifton' : 'Trevor Clifton — Creative Portfolio'
  }, [path])

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', `${base}${nextPath}`)
    setPath(nextPath)
    window.scrollTo({ top: 0 })
  }, [])

  const page = path === '/content' ? <ContentPage /> : path === '/about' ? <AboutPage /> : <HomePage navigate={navigate} />

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="wordmark" href={`${base}/`} onClick={(event) => { event.preventDefault(); navigate('/') }}>{profile.name}</a>
          <nav aria-label="Primary navigation">
            {links.map((link) => <a key={link.href} className={path === link.href ? 'is-active' : undefined} href={`${base}${link.href}`} aria-current={path === link.href ? 'page' : undefined} onClick={(event) => { event.preventDefault(); navigate(link.href) }}>{link.label}</a>)}
          </nav>
        </div>
      </header>
      <div id="main-content" tabIndex={-1}>
        {page}
      </div>
      <footer className="site-footer">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <div className="footer-links">
          {profile.email ? <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.name}`}><EmailIcon /></a> : <span className="footer-link--disabled" aria-label="Email address not configured" title="Email address not configured"><EmailIcon /></span>}
          <a href={profile.linkedIn} target="_blank" rel="noreferrer" aria-label={`${profile.name} on LinkedIn`}><LinkedInIcon /></a>
        </div>
      </footer>
    </>
  )
}
