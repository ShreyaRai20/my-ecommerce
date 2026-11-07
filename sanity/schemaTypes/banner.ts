import {defineField, defineType} from 'sanity'

export const banner = defineType({
  name: 'banner',
  title: 'Banner',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'subtitle', type: 'string'}),
    defineField({name: 'image', type: 'image', options: {hotspot: true}, validation: (r) => r.required()}),
    defineField({name: 'link', type: 'string', description: 'e.g. /shop/rudraksh'}),
    defineField({name: 'active', type: 'boolean', initialValue: true}),
    defineField({name: 'order', title: 'Sort order', type: 'number', initialValue: 0}),
  ],
  preview: {select: {title: 'title', media: 'image'}},
})