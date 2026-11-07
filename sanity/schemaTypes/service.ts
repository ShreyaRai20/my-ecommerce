import {defineField, defineType} from 'sanity'

// Bookable sessions: tarot, astrology, akashic, vastu, theta, past life regression...
export const service = defineType({
  name: 'service',
  title: 'Session / Service',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'shortDescription', type: 'text', rows: 3}),
    defineField({name: 'description', type: 'blockContent'}),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'durationMinutes', type: 'number'}),
    defineField({
      name: 'mode',
      type: 'string',
      options: {list: [{title: 'In person', value: 'in-person'}, {title: 'Online', value: 'online'}, {title: 'Both', value: 'both'}], layout: 'radio'},
      initialValue: 'both',
    }),
    defineField({name: 'price', title: 'Fee (INR)', type: 'number', description: 'Leave empty to show "Contact for fee"'}),
    defineField({
      name: 'bookingMethod',
      type: 'string',
      options: {list: [{title: 'Pay online', value: 'payment'}, {title: 'Request via WhatsApp', value: 'whatsapp'}], layout: 'radio'},
      initialValue: 'payment',
    }),
    defineField({name: 'featured', type: 'boolean', initialValue: false}),
    defineField({name: 'order', title: 'Sort order', type: 'number', initialValue: 0}),
    defineField({name: 'active', title: 'Visible in store', type: 'boolean', initialValue: true}),
  ],
  preview: {select: {title: 'title', subtitle: 'price', media: 'image'}},
})