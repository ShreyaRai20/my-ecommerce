import {defineField, defineType} from 'sanity'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'order', title: 'Sort order', type: 'number', initialValue: 0}),
  ],
  preview: {select: {title: 'title', media: 'image'}},
})