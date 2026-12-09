import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

import { createFolderField, createTagField } from 'payload'

const adminOnly: Access = ({ req }) => req.user?.collection === 'admins'
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const maxImageSize = 5 * 1024 * 1024

async function invalidatePostsUsingMedia(req: PayloadRequest, mediaIds: Array<string | number | null | undefined>) {
  const ids = [...new Set(mediaIds.filter((id): id is string | number => id !== null && id !== undefined).map(String))]
  if (ids.length === 0) return
  revalidateTag('blog:posts:list', { expire: 0 })
  revalidatePath('/insights')
  revalidatePath('/')
  const results = await Promise.all(ids.map((id) => req.payload.find({
    collection: 'posts' as never,
    overrideAccess: true,
    pagination: false,
    depth: 0,
    where: { featuredImage: { equals: id } } as never,
  }))) as unknown as Array<{ docs: Array<{ slug?: string }> }>
  const slugs = results.flatMap((result) => result.docs.map((post) => post.slug).filter((slug): slug is string => Boolean(slug)))
  for (const slug of new Set(slugs)) {
    revalidateTag(`blog:post:${slug}`, { expire: 0 })
    revalidatePath(`/insights/${slug}`)
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeOperation: [({ req }) => {
      const files = [
        ...(req.file ? [req.file] : []),
        ...Object.values(req.files || {}).flatMap((file) => Array.isArray(file) ? file : [file]),
      ]
      for (const file of files) {
        if (!allowedImageTypes.includes(file.mimetype)) {
          throw new APIError('Upload a JPEG, PNG, WebP, or AVIF image.', 415, undefined, true)
        }
        if (file.size > maxImageSize) {
          throw new APIError('Images must be 5 MB or smaller.', 413, undefined, true)
        }
      }
    }],
    afterChange: [async ({ doc, previousDoc, req }) => {
      await invalidatePostsUsingMedia(req, [doc.id, previousDoc?.id])
      return doc
    }],
    afterDelete: [async ({ doc, req }) => {
      await invalidatePostsUsingMedia(req, [doc.id])
      return doc
    }],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: { mimeTypes: allowedImageTypes },
}
