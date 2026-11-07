import imageUrlBuilder from '@sanity/image-url'
import {client} from './client'

const builder = imageUrlBuilder(client)

export type SanityImage = Parameters<typeof builder.image>[0]

export function urlFor(source: SanityImage) {
  return builder.image(source)
}