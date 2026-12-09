import { APIError, type Access, type CollectionConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

const adminOnly: Access = ({ req }) => req.user?.collection === 'admins'

export const BlogCategories: CollectionConfig = {
  slug: 'blog-categories',
  admin: { useAsTitle: 'name', group: 'Insights', defaultColumns: ['name', 'slug', 'updatedAt'] },
  access: {
    create: adminOnly,
    read: () => true,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeDelete: [async ({ id, req }) => {
      const referenced = await req.payload.find({
        collection: 'posts' as never,
        overrideAccess: true,
        draft: true,
        limit: 1,
        where: { category: { equals: id } } as never,
      })
      if (referenced.totalDocs > 0) {
        throw new APIError('Move or remove posts in this category before deleting it.', 409, undefined, true)
      }
    }],
    afterChange: [({ doc }) => {
      revalidateTag('blog:categories', { expire: 0 })
      revalidateTag('blog:posts:list', { expire: 0 })
      revalidatePath('/insights')
      revalidatePath('/')
      return doc
    }],
    afterDelete: [({ doc }) => {
      revalidateTag('blog:categories', { expire: 0 })
      revalidateTag('blog:posts:list', { expire: 0 })
      revalidatePath('/insights')
      revalidatePath('/')
      return doc
    }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 70, index: true },
    {
      name: 'slug', type: 'text', required: true, unique: true, index: true, maxLength: 90,
      validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, numbers, and hyphens.',
    },
    { name: 'description', type: 'textarea', maxLength: 280 },
  ],
}
