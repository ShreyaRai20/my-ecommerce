import {defineField, defineType} from 'sanity'

export const workshop = defineType({
  name: 'workshop',
  title: 'Workshop / Course',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'description', type: 'blockContent'}),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'startDate', type: 'datetime', validation: (r) => r.required()}),
    defineField({name: 'endDate', type: 'datetime'}),
    defineField({name: 'location', type: 'string', description: 'Venue or "Online"'}),
    defineField({name: 'seats', title: 'Total seats', type: 'number', validation: (r) => r.required().min(1).integer()}),
    defineField({name: 'price', title: 'Price (INR)', type: 'number', validation: (r) => r.required().min(0)}),
    defineField({name: 'active', title: 'Visible in store', type: 'boolean', initialValue: true}),
  ],
  orderings: [{title: 'Start date', name: 'startDate', by: [{field: 'startDate', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'startDate', media: 'image'}},
})