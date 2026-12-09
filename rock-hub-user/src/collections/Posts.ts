import type { Access, CollectionConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

const isAdmin: Access = ({ req }) => req.user?.collection === 'admins'
function invalidatePostRoutes(slugs: Array<string | undefined>) {
  revalidateTag('blog:posts:list', { expire: 0 })
  revalidatePath('/')
  revalidatePath('/insights')
  for (const slug of new Set(slugs.filter((value): value is string => Boolean(value)))) {
    revalidateTag(`blog:post:${slug}`, { expire: 0 })
    revalidatePath(`/insights/${slug}`)
  }
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    group: 'Insights',
    defaultColumns: ['title', 'category', '_status', 'publishedAt', 'updatedAt'],
  },
  access: {
    create: isAdmin,
    read: ({ req }) => req.user?.collection === 'admins' ? true : ({
      and: [
        { _status: { equals: 'published' } },
        { publishedAt: { less_than_equal: new Date().toISOString() } },
      ],
    } as never),
    update: isAdmin,
    delete: isAdmin,
  },
  versions: { drafts: { autosave: { showSaveDraftButton: true }, schedulePublish: true } },
  hooks: {
    beforeValidate: [({ data }) => {
      if (!data) return data
      if (typeof data.title === 'string') data.title = data.title.trim()
      if (typeof data.slug === 'string') data.slug = data.slug.trim().toLowerCase()
      if (!data.slug && typeof data.title === 'string') {
        data.slug = data.title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      }
      if (typeof data.excerpt === 'string') data.excerpt = data.excerpt.trim()
      if (typeof data.author === 'string') data.author = data.author.trim()
      const fields = data as unknown as { _status?: string; publishedAt?: string | null }
      if (fields._status === 'published' && !fields.publishedAt) fields.publishedAt = new Date().toISOString()
      return data
    }],
    afterChange: [({ doc, previousDoc }) => {
      invalidatePostRoutes([previousDoc?.slug, doc.slug])
      return doc
    }],
    afterDelete: [({ doc }) => {
      invalidatePostRoutes([doc.slug])
      return doc
    }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 180, index: true },
    {
      name: 'slug', type: 'text', required: true, unique: true, index: true, maxLength: 190,
      validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, numbers, and hyphens.',
    },
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 320 },
    { name: 'featuredImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'category', type: 'relationship', relationTo: 'blog-categories' as never, required: true, index: true },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'author', type: 'text', required: true, maxLength: 100 },
    { name: 'publishedAt', type: 'date', index: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'content', type: 'richText', required: true, editor: lexicalEditor({ features: ({ defaultFeatures }) => defaultFeatures }) },
    {
      name: 'seo', type: 'group', fields: [
        { name: 'title', type: 'text', maxLength: 180 },
        { name: 'description', type: 'textarea', maxLength: 320 },
      ],
    },
  ],
}
