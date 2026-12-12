import { SocialEmbed, type SocialEmbedProps } from './SocialEmbed'

type InstagramEmbedProps = Omit<SocialEmbedProps, 'platform'>

export function InstagramEmbed(props: InstagramEmbedProps) {
  return <SocialEmbed {...props} platform="instagram" />
}
