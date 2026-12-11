import type { ReactNode } from 'react'
import { profile } from '../data/portfolio'

type ProfileRowProps = {
  logo: string
  logoAlt: string
  organization: string
  position?: string
  dates?: string
  children?: ReactNode
}

function ProfileRow({ logo, logoAlt, organization, position, dates, children }: ProfileRowProps) {
  const logoVariant = organization === 'Dixon Schwabl + Company' ? 'dsco'
    : organization === 'Stevens Institute of Technology' ? 'stevens'
      : organization === 'Saint Peter’s University' ? 'saint-peters'
        : organization === 'SUNY Geneseo' ? 'geneseo'
          : null
  const logoClassName = `profile-logo${logoVariant ? ` profile-logo--${logoVariant}` : ''}`

  return (
    <article className="profile-row">
      <div className={logoClassName}><img src={logo} alt={logoAlt} loading="lazy" decoding="async" /></div>
      <div className="profile-row__main"><h3>{organization}</h3>{position && <p>{position}</p>}{children}</div>
      {dates && <p className="profile-dates">{dates}</p>}
    </article>
  )
}

export function AboutPage() {
  return (
    <main className="page-shell">
      <div className="page-content about-page">
        <section className="about-intro">
          <h1>About Me</h1>
          <p>{profile.biography}</p>
        </section>
        <section className="profile-section" aria-labelledby="experience-title">
          <h2 id="experience-title">Professional Experience</h2>
          <div>{profile.experience.map((item) => <ProfileRow key={item.organization} {...item} />)}</div>
        </section>
        <section className="profile-section" aria-labelledby="education-title">
          <h2 id="education-title">Education</h2>
          <div>{profile.education.map((item) => <ProfileRow key={item.organization} {...item} />)}</div>
        </section>
        {profile.resume && <a className="text-link" href={profile.resume} download>Download Résumé</a>}
      </div>
    </main>
  )
}
