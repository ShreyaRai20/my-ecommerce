import {defineField, defineType} from 'sanity'

// Created by your server (webhook) using a write token, not by hand
export const order = defineType({
  name: 'order',
  title: 'Order',
  type: 'document',
  fields: [
    defineField({name: 'orderNumber', type: 'string', readOnly: true}),
    defineField({name: 'clerkUserId', type: 'string', readOnly: true}),
    defineField({name: 'email', type: 'string', readOnly: true}),
    defineField({name: 'customerName', type: 'string', readOnly: true}),
    defineField({
      name: 'items',
      type: 'array',
      readOnly: true,
      of: [
        {
          type: 'object',
          fields: [
            {name: 'kind', type: 'string', options: {list: ['product', 'service', 'workshop']}},
            {name: 'ref', type: 'reference', to: [{type: 'product'}, {type: 'service'}, {type: 'workshop'}], weak: true},
            {name: 'name', type: 'string', description: 'Name at time of purchase'},
            {name: 'variant', type: 'string'},
            {name: 'quantity', type: 'number'},
            {name: 'unitPrice', type: 'number', description: 'INR at time of purchase'},
          ],
          preview: {select: {title: 'name', subtitle: 'quantity'}},
        },
      ],
    }),
    defineField({name: 'total', title: 'Total (INR)', type: 'number', readOnly: true}),
    defineField({
      name: 'status',
      type: 'string',
      options: {list: ['pending', 'paid', 'shipped', 'delivered', 'cancelled']},
      initialValue: 'pending',
    }),
    defineField({
      name: 'payment',
      type: 'object',
      readOnly: true,
      fields: [
        {name: 'provider', type: 'string', options: {list: ['razorpay', 'stripe']}},
        {name: 'paymentId', type: 'string'},
        {name: 'sessionId', type: 'string'},
      ],
    }),
    defineField({
      name: 'shippingAddress',
      type: 'object',
      fields: ['name', 'phone', 'line1', 'line2', 'city', 'state', 'pincode', 'country'].map((n) => ({name: n, type: 'string'})),
    }),
    defineField({name: 'createdAt', type: 'datetime', readOnly: true}),
  ],
  orderings: [{title: 'Newest', name: 'newest', by: [{field: 'createdAt', direction: 'desc'}]}],
  preview: {select: {title: 'orderNumber', subtitle: 'email'}},
})