import {defineField, defineType} from 'sanity'

export const booking = defineType({
  name: 'booking',
  title: 'Booking',
  type: 'document',
  fields: [
    defineField({name: 'service', type: 'reference', to: [{type: 'service'}, {type: 'workshop'}], validation: (r) => r.required()}),
    defineField({name: 'clerkUserId', type: 'string', readOnly: true}),
    defineField({name: 'customerName', type: 'string'}),
    defineField({name: 'email', type: 'string'}),
    defineField({name: 'phone', type: 'string'}),
    defineField({name: 'preferredDate', type: 'datetime'}),
    defineField({name: 'mode', type: 'string', options: {list: ['in-person', 'online']}}),
    defineField({name: 'notes', type: 'text', rows: 3, description: 'Name, date of birth, question (as the client shared them)'}),
    defineField({
      name: 'status',
      type: 'string',
      options: {list: ['requested', 'confirmed', 'completed', 'cancelled']},
      initialValue: 'requested',
    }),
    defineField({name: 'paymentStatus', type: 'string', options: {list: ['unpaid', 'paid', 'refunded']}, initialValue: 'unpaid'}),
    defineField({name: 'order', type: 'reference', to: [{type: 'order'}], weak: true}),
    defineField({name: 'createdAt', type: 'datetime', readOnly: true}),
  ],
  preview: {select: {title: 'customerName', subtitle: 'status'}},
})