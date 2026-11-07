import {defineField, defineType} from 'sanity'

// Physical items: rudraksh, crystals, oracle cards, vastu items
export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'name'}, validation: (r) => r.required()}),
    defineField({name: 'category', type: 'reference', to: [{type: 'category'}], validation: (r) => r.required()}),
    defineField({name: 'description', type: 'blockContent'}),
    defineField({
      name: 'images',
      type: 'array',
      of: [{type: 'image', options: {hotspot: true}, fields: [{name: 'alt', type: 'string', title: 'Alt text'}]}],
      validation: (r) => r.required().min(1).max(6),
    }),
    defineField({name: 'price', title: 'Price (INR)', type: 'number', validation: (r) => r.required().min(0)}),
    defineField({name: 'stock', type: 'number', initialValue: 0, validation: (r) => r.required().min(0).integer()}),
    defineField({name: 'lowStockThreshold', type: 'number', initialValue: 5}),
    defineField({
      name: 'variants',
      title: 'Variants (e.g. bead size)',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {name: 'label', type: 'string', title: 'Label (e.g. 10 mm)'},
            {name: 'price', type: 'number', title: 'Price override (INR)'},
            {name: 'stock', type: 'number'},
          ],
          preview: {select: {title: 'label', subtitle: 'stock'}},
        },
      ],
    }),
    defineField({
      name: 'details',
      title: 'Details (material, mukhi, etc.)',
      type: 'array',
      of: [{type: 'object', fields: [{name: 'label', type: 'string'}, {name: 'value', type: 'string'}]}],
    }),
    defineField({name: 'featured', type: 'boolean', initialValue: false}),
    defineField({name: 'active', title: 'Visible in store', type: 'boolean', initialValue: true}),
  ],
  preview: {select: {title: 'name', subtitle: 'price', media: 'images.0'}},
})