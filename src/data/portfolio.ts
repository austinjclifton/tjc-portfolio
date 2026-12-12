export type MediaOrientation = 'portrait' | 'square' | 'landscape'
export type SlotSpan = 1 | 2

type MediaBase = {
  id: string
  title: string
  orientation: MediaOrientation
  span: SlotSpan
  alt: string
  organization?: string
  featured: boolean
  featuredOrder?: number
  contentOrder: number
}

export type ImageMedia = MediaBase & {
  kind: 'image'
  src: string
  width: number
  height: number
  publicationUrl?: string
}

export type VideoMedia = MediaBase & {
  kind: 'video'
  src: string
  poster: string
  publicationUrl?: string
}

export type SocialMedia = MediaBase & {
  kind: 'social'
  platform: 'x' | 'instagram'
  publicationUrl: string
  preview?: { src: string; width: number; height: number }
}

export type ImageCollectionMedia = MediaBase & {
  kind: 'image-collection'
  images: Array<{ src: string; alt: string; width: number; height: number }>
  publicationUrl?: string
}

export type CreativeMedia = ImageMedia | VideoMedia | SocialMedia | ImageCollectionMedia

export const creativeMedia: CreativeMedia[] = [
  {
    id: 'stevens-mens-volleyball-national-champions',
    title: 'Men’s Volleyball National Champions',
    kind: 'social',
    platform: 'instagram',
    publicationUrl: 'https://www.instagram.com/p/CrrHEoXPbZ9/',
    preview: {
      src: `${import.meta.env.BASE_URL}media/content/stevens-mens-volleyball-national-champions.jpg`,
      width: 576,
      height: 720,
    },
    orientation: 'portrait',
    span: 1,
    alt: 'Stevens men’s volleyball National Champions poster featuring five players and the NCAA trophy.',
    organization: 'Stevens Institute of Technology',
    featured: true,
    featuredOrder: 1,
    contentOrder: 1,
  },
  {
    id: 'saint-peters-2000-career-points',
    title: 'Kendrea Williams — 2,000 Career Points',
    kind: 'image',
    src: `${import.meta.env.BASE_URL}media/content/saint-peters-2000-career-points.jpg`,
    width: 576,
    height: 324,
    orientation: 'landscape',
    span: 2,
    alt: 'Saint Peter’s women’s basketball graphic recognizing Kendrea Williams reaching 2,000 career points.',
    organization: 'Saint Peter’s University',
    featured: false,
    featuredOrder: 2,
    contentOrder: 2,
  },
  {
    id: 'stevens-golf-gus-vickers-scorecard',
    title: 'Gus Vickers — Garden State Collegiate Classic',
    kind: 'social',
    platform: 'instagram',
    publicationUrl: 'https://www.instagram.com/p/C5wnUPZutug/',
    preview: {
      src: `${import.meta.env.BASE_URL}media/content/stevens-golf-gus-vickers-scorecard.jpg`,
      width: 576,
      height: 622,
    },
    orientation: 'portrait',
    span: 1,
    alt: 'Stevens golf scorecard graphic showing Gus Vickers shooting two under par in the second round.',
    organization: 'Stevens Institute of Technology',
    featured: true,
    featuredOrder: 3,
    contentOrder: 3,
  },
  {
    id: 'stevens-softball-madison-subbiondo-academic-all-district',
    title: 'Madison Subbiondo — Academic All-District',
    kind: 'social',
    platform: 'instagram',
    publicationUrl: 'https://www.instagram.com/p/C7hQzUNxi86/',
    preview: {
      src: `${import.meta.env.BASE_URL}media/content/stevens-softball-madison-subbiondo-academic-all-district.jpg`,
      width: 576,
      height: 576,
    },
    orientation: 'square',
    span: 1,
    alt: 'Stevens softball Academic All-District graphic featuring Madison Subbiondo holding a bat.',
    organization: 'Stevens Institute of Technology',
    featured: true,
    featuredOrder: 4,
    contentOrder: 4,
  },
  {
    id: 'saint-peters-looks-about-right',
    title: 'March Madness — Looks About Right',
    kind: 'social',
    platform: 'x',
    publicationUrl: 'https://x.com/SPUAthletics/status/1505396952225226765',
    orientation: 'portrait',
    span: 1,
    alt: 'Saint Peter’s Athletics March Madness post reading “Looks about right.”',
    organization: 'Saint Peter’s Athletics',
    featured: true,
    featuredOrder: 5,
    contentOrder: 5,
  },
]

export const getFeaturedMedia = () => creativeMedia
  .filter((item) => item.featured)
  .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER))

export const getAllContent = () => [...creativeMedia].sort((a, b) => a.contentOrder - b.contentOrder)

type ProfileEntry = {
  organization: string
  logo: string
  logoAlt: string
  position?: string
  dates?: string
}

export const profile = {
  name: 'Trevor Clifton',
  identity: 'Social Media, Digital Media & Content Creation',
  intro: 'I create digital content for teams and brands, shaped by a background in communications and collegiate athletics.',
  aboutPreview: 'I studied communications at SUNY Geneseo and continued graduate study at Saint Peter’s University before building my career in athletics communications. My experience with Saint Peter’s and Stevens shaped my approach to digital media, which I now bring to Dixon Schwabl + Company.',
  biography: 'My professional path began with communications studies at SUNY Geneseo and Saint Peter’s University. I went on to build experience in strategic and athletics communications at Saint Peter’s, then joined Stevens Institute of Technology as Athletic Communications Manager. Today, I bring that experience in social media, digital content, graphic design and video production to Dixon Schwabl + Company.',
  portrait: undefined as string | undefined,
  linkedIn: 'https://www.linkedin.com/in/trevorclifton3/',
  email: undefined as string | undefined,
  resume: undefined as string | undefined,
  experience: [
    {
      organization: 'Dixon Schwabl + Company',
      logo: 'https://dsco.us-east-1.linodeobjects.com/static/dsco-logo-square-padding.png',
      logoAlt: 'Dixon Schwabl + Company logo',
      dates: 'August 2026 — Present',
    },
    {
      organization: 'Stevens Institute of Technology',
      logo: 'https://www.stevens.edu/favicon/safari-pinned-tab.svg',
      logoAlt: 'Stevens Institute of Technology logo',
      position: 'Athletic Communications Manager',
      dates: 'Joined March 2023',
    },
    {
      organization: 'Saint Peter’s University',
      logo: 'https://www.saintpeters.edu/wp-content/themes/spc-base-theme/images/favicon/safari-pinned-tab.svg',
      logoAlt: 'Saint Peter’s University logo',
      position: 'Assistant Athletics Director for Strategic Communications',
      dates: 'Before March 2023',
    },
  ] satisfies ProfileEntry[],
  education: [
    {
      organization: 'SUNY Geneseo',
      logo: 'https://www.geneseo.edu/wp-content/uploads/2026/07/PrimaryBrandmark_onWhite-2.png',
      logoAlt: 'SUNY Geneseo logo',
      position: 'Bachelor of Arts in Communications',
      dates: '2021',
    },
    {
      organization: 'Saint Peter’s University',
      logo: 'https://www.saintpeters.edu/wp-content/themes/spc-base-theme/images/favicon/safari-pinned-tab.svg',
      logoAlt: 'Saint Peter’s University logo',
      position: 'Graduate study in Communications',
    },
  ] satisfies ProfileEntry[],
}
