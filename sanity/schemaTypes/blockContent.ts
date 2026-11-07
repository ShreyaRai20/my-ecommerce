import {defineType, defineArrayMember} from 'sanity'

// Rich text used for descriptions
export const blockContent = defineType({
  title: 'Block Content',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({type: 'block'}),
    defineArrayMember({type: 'image', options: {hotspot: true}}),
  ],
})