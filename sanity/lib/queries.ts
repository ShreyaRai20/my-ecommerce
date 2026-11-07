import type {SanityImage} from './image'

export type Banner = {_id: string; title: string; subtitle?: string; image: SanityImage; link?: string}
export type Category = {_id: string; title: string; slug: string; image?: SanityImage}
export type ProductCard = {
  _id: string
  name: string
  slug: string
  price: number
  stock: number
  lowStockThreshold?: number
  category?: string
  image?: SanityImage
}
export type ServiceCard = {
  _id: string
  title: string
  slug: string
  shortDescription?: string
  price?: number
  durationMinutes?: number
  mode?: 'in-person' | 'online' | 'both'
  bookingMethod?: 'payment' | 'whatsapp'
}

export const BANNERS_QUERY = `*[_type == "banner" && active == true] | order(order asc){
  _id, title, subtitle, image, link
}`

export const CATEGORIES_QUERY = `*[_type == "category"] | order(order asc){
  _id, title, "slug": slug.current, image
}`

export const FEATURED_PRODUCTS_QUERY = `*[_type == "product" && active == true && featured == true] | order(_createdAt desc)[0...8]{
  _id, name, "slug": slug.current, price, stock, lowStockThreshold,
  "category": category->title, "image": images[0]
}`

export const SERVICES_QUERY = `*[_type == "service" && active == true] | order(order asc)[0...6]{
  _id, title, "slug": slug.current, shortDescription, price, durationMinutes, mode, bookingMethod
}`