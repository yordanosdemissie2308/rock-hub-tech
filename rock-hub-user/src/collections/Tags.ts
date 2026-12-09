import type { Access, CollectionConfig } from 'payload'

const adminOnly: Access = ({ req }) => req.user?.collection === 'admins'

export const Tags: CollectionConfig = {
  slug: 'tags',
  access: { create: adminOnly, read: () => true, update: adminOnly, delete: adminOnly },
  admin: {
    useAsTitle: 'name',
  },
  tags: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
  ],
}
