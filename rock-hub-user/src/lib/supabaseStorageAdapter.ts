
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'

type SupabaseStorageAdapterArgs = {
  bucket: string
  prefix?: string
  signed?: boolean
  signedUrlExpiresIn?: number
}

function cleanPath(value: string) {
  return value.replace(/^\/+|\/+$/g, '')
}

function encodePath(value: string) {
  return value.split('/').map(encodeURIComponent).join('/')
}

function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).replace(/\/+$/, '')

  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''

  if (!url || !key) {
    throw new Error('Supabase storage credentials are missing.')
  }

  return { url, key }
}

async function storageFetch(path: string, init: RequestInit) {
  const { url, key } = getSupabaseConfig()

  const response = await fetch(`${url}/storage/v1/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      ...(init.headers || {}),
    },
  })

  if (!response.ok) {
    const message = await response.text().catch(() => '')

    throw new Error(
      `Supabase Storage ${response.status}: ${message.slice(0, 300)}`,
    )
  }

  return response
}

function publicUrl(bucket: string, path: string) {
  const { url } = getSupabaseConfig()

  return `${url}/storage/v1/object/public/${bucket}/${encodePath(cleanPath(path))}`
}

async function signedUrl(
  bucket: string,
  path: string,
  expiresIn: number,
) {
  const { url } = getSupabaseConfig()

  const response = await storageFetch(
    `object/sign/${bucket}/${encodePath(cleanPath(path))}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiresIn }),
    },
  )

  const data = (await response.json()) as {
    signedURL?: string
    signedUrl?: string
  }

  const result = data.signedURL || data.signedUrl

  if (!result) {
    throw new Error('Supabase did not return a signed URL.')
  }

  return result.startsWith('http')
    ? result
    : `${url}/storage/v1${result}`
}

export const supabaseStorageAdapter = ({
  bucket,
  prefix: configuredPrefix = 'payload-media',
  signed = false,
  signedUrlExpiresIn = 3600,
}: SupabaseStorageAdapterArgs): Adapter => {
  return ({ prefix }) => {
    const managedPrefix = cleanPath(prefix || configuredPrefix)

    const makeUrl = (path: string) =>
      signed
        ? signedUrl(bucket, path, signedUrlExpiresIn)
        : publicUrl(bucket, path)

    // Only Payload-managed files can be deleted.
    // Existing public/uploads files are protected.
    const deleteManagedObject = async (path: string) => {
      const safePath = cleanPath(path)

      if (
        !safePath ||
        !safePath.startsWith(`${managedPrefix}/`)
      ) {
        return
      }

      await storageFetch(`object/${bucket}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prefixes: [safePath],
        }),
      })
    }

    return {
      name: 'supabase-storage',

      async handleUpload({ file, storageFilePath }) {
        const path = cleanPath(storageFilePath)

        if (
          !path ||
          !path.startsWith(`${managedPrefix}/`)
        ) {
          throw new Error(
            'Upload path is outside the managed media directory.',
          )
        }

        await storageFetch(
          `object/${bucket}/${encodePath(path)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type':
                file.mimeType || 'application/octet-stream',
              'x-upsert': 'false',
            },
            // Convert Node Buffer to a fetch-compatible body.
            body: new Uint8Array(file.buffer),
          },
        )

        return {
          filename: file.filename,
        }
      },

      async handleDelete({ storageFilePath }) {
        await deleteManagedObject(storageFilePath)
      },

      async deleteFile({ storageFilePath }) {
        await deleteManagedObject(storageFilePath)
      },

      async copyFile({ from, to }) {
        const source = cleanPath(from)
        const destination = cleanPath(to)

        if (
          !source.startsWith(`${managedPrefix}/`) ||
          !destination.startsWith(`${managedPrefix}/`)
        ) {
          throw new Error(
            'Copy is restricted to Payload-managed media.',
          )
        }

        await storageFetch('object/copy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bucketId: bucket,
            sourceKey: source,
            destinationKey: destination,
          }),
        })
      },

      async moveFile({ from, to }) {
        const source = cleanPath(from)
        const destination = cleanPath(to)

        if (
          !source.startsWith(`${managedPrefix}/`) ||
          !destination.startsWith(`${managedPrefix}/`)
        ) {
          throw new Error(
            'Move is restricted to Payload-managed media.',
          )
        }

        await storageFetch('object/move', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bucketId: bucket,
            sourceKey: source,
            destinationKey: destination,
          }),
        })
      },

      async generateURL({ filename, prefix: documentPrefix }) {
        const path = [
          cleanPath(documentPrefix || managedPrefix),
          cleanPath(filename),
        ]
          .filter(Boolean)
          .join('/')

        return makeUrl(path)
      },

      async staticHandler(_req, { params }) {
        const path = [
          cleanPath(params.prefix || managedPrefix),
          cleanPath(params.filename),
        ]
          .filter(Boolean)
          .join('/')

        const location = await makeUrl(path)

        return Response.redirect(location, 302)
      },
    }
  }
}
