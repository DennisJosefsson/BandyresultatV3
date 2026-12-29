import { beforeEach, describe, expect, test, vi } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { resetDb } from '@tests/db/helpers'
import { isRedirect } from '@tanstack/react-router'
import { teamlogos } from '@/db/schema'
import { db } from '@/db'
import { editTeamLogo } from './editTeamLogo'
import { addTeamLogo } from './addTeamLogo'

const asAdmin = { as: 'admin' } as const

const { bucket, put } = vi.hoisted(() => {
  const files = new Map<string, string>()
  return {
    bucket: files,
    put: vi.fn((key: string, value: ArrayBuffer) => {
      files.set(key, new TextDecoder().decode(value))
      return Promise.resolve()
    }),
  }
})

// A fake image is the text "<name> <width>x<height>".
vi.mock('@/lib/bindings', () => {
  const read = async (stream: ReadableStream) => {
    const [name, size] = (await new Response(stream).text()).split(' ')
    if (!size) throw new Error('Not an image')
    const [width, height] = size.split('x').map(Number)
    return { name, width, height }
  }
  return {
    LOGOS: { put },
    IMAGES: {
      info: async (stream: ReadableStream) => {
        const { name, width, height } = await read(stream)
        return { format: name === 'jpeg' ? 'image/jpeg' : 'image/png', width, height }
      },
      input: (stream: ReadableStream) => ({
        transform: ({ width, height }: { width: number; height: number }) => ({
          output: async () => {
            const { name } = await read(stream)
            return { response: () => new Response(`${name} ${width}x${height}`) }
          },
        }),
      }),
    },
  }
})

const png = (content: string) => new File([content], 'logo.png', { type: 'image/png' })

const formData = (values: Record<string, string | File>) => {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) data.set(name, value)
  return data
}

const add = (values: Record<string, string | File>) =>
  callServerFn(() => addTeamLogo({ data: formData(values) }), asAdmin)

const edit = (values: Record<string, string | File>) =>
  callServerFn(() => editTeamLogo({ data: formData(values) }), asAdmin)

const createLogo = async (logoId: number, hasDark = false) => {
  const [{ teamlogoId }] = await db.insert(teamlogos).values({ logoId, hasDark }).returning()
  return teamlogoId
}

const savedLogos = () =>
  db
    .select({ logoId: teamlogos.logoId, hasDark: teamlogos.hasDark })
    .from(teamlogos)
    .orderBy(teamlogos.logoId)

beforeEach(async () => {
  await resetDb()
  bucket.clear()
  put.mockClear()
})

describe('addTeamLogo', () => {
  test('uses the next logo id and saves every size', async () => {
    await createLogo(7)

    const result = await add({ logo: png('new 256x256') })

    expect(result?.message).toContain('logoId 8')
    expect(await savedLogos()).toEqual([
      { logoId: 7, hasDark: false },
      { logoId: 8, hasDark: false },
    ])
    expect(Object.fromEntries(bucket)).toEqual({
      '32/8_32x32.png': 'new 32x32',
      '64/8_64x64.png': 'new 64x64',
      '128/8_128x128.png': 'new 128x128',
      '256/8_256x256.png': 'new 256x256',
    })
    expect(put.mock.lastCall).toContainEqual({ httpMetadata: { contentType: 'image/png' } })
  })

  test('saves a dark version with the same id', async () => {
    await add({ logo: png('new 256x256'), darkLogo: png('dark 512x512') })

    expect(await savedLogos()).toEqual([{ logoId: 1, hasDark: true }])
    expect(bucket.size).toBe(8)
    expect(bucket.get('32/1_32x32.png')).toBe('new 32x32')
    expect(bucket.get('32/1_dark_32x32.png')).toBe('dark 32x32')
    expect(bucket.get('256/1_dark_256x256.png')).toBe('dark 256x256')
  })

  test('leaves no row if the files cannot be saved', async () => {
    put.mockRejectedValueOnce(new Error('R2 is down'))

    await expect(add({ logo: png('new 256x256') })).rejects.toThrow('R2 is down')
    expect(await savedLogos()).toEqual([])
  })

  test.each([
    ['another format', png('jpeg 256x256'), 'PNG'],
    ['another file type', new File(['a 256x256'], 'a.jpg', { type: 'image/jpeg' }), 'PNG'],
    ['a file that is not an image', png('text'), 'kunde inte läsas'],
    ['an image that is not square', png('new 512x256'), 'kvadratisk'],
    ['a small image', png('new 128x128'), 'minst 256x256'],
  ])('refuses %s', async (_, file, message) => {
    await expect(add({ logo: file })).rejects.toThrow(message)
    await expect(add({ logo: png('new 256x256'), darkLogo: file })).rejects.toThrow(message)
    expect(await savedLogos()).toEqual([])
    expect(bucket.size).toBe(0)
  })

  test('requires a logo', async () => {
    await expect(add({ darkLogo: png('dark 256x256') })).rejects.toThrow('Välj en bild')
    expect(await savedLogos()).toEqual([])
  })
})

describe('editTeamLogo', () => {
  test('adds a dark version to an existing logo', async () => {
    const teamlogoId = await createLogo(5)
    await createLogo(6)

    const result = await edit({ teamlogoId, hasDark: 'false', darkLogo: png('dark 256x256') })

    expect(result?.message).not.toContain('sex timmar')
    expect(await savedLogos()).toEqual([
      { logoId: 5, hasDark: true },
      { logoId: 6, hasDark: false },
    ])
    expect([...bucket.keys()].toSorted()).toEqual([
      '128/5_dark_128x128.png',
      '256/5_dark_256x256.png',
      '32/5_dark_32x32.png',
      '64/5_dark_64x64.png',
    ])
  })

  test('replaces the regular logo and says that the old one can remain', async () => {
    const teamlogoId = await createLogo(5, true)

    const result = await edit({ teamlogoId, hasDark: 'true', logo: png('new 256x256') })

    expect(result?.message).toContain('sex timmar')
    expect(await savedLogos()).toEqual([{ logoId: 5, hasDark: true }])
    expect(bucket.size).toBe(4)
    expect(bucket.get('64/5_64x64.png')).toBe('new 64x64')
  })

  test('turns off the dark version without files', async () => {
    const teamlogoId = await createLogo(5, true)

    await edit({ teamlogoId, hasDark: 'false' })

    expect(await savedLogos()).toEqual([{ logoId: 5, hasDark: false }])
    expect(bucket.size).toBe(0)
  })

  test('refuses a logo that does not exist', async () => {
    await expect(
      edit({
        teamlogoId: '3f0c8f0e-7a5e-4c55-9d0b-0a4f3f1f7a11',
        hasDark: 'false',
        logo: png('new 256x256'),
      }),
    ).rejects.toThrow('Logo-id finns inte')
    expect(bucket.size).toBe(0)
  })
})

test('only an admin can save logos', async () => {
  const teamlogoId = await createLogo(5)

  for (const as of ['user', 'signedOut'] as const) {
    const failures = await Promise.all([
      callServerFn(() => addTeamLogo({ data: formData({ logo: png('new 256x256') }) }), {
        as,
      }).catch((error: unknown) => error),
      callServerFn(
        () =>
          editTeamLogo({
            data: formData({ teamlogoId, hasDark: 'true', logo: png('new 256x256') }),
          }),
        { as },
      ).catch((error: unknown) => error),
    ])
    expect(failures.every((failure) => isRedirect(failure))).toBe(true)
  }
  expect(await savedLogos()).toEqual([{ logoId: 5, hasDark: false }])
  expect(bucket.size).toBe(0)
})
