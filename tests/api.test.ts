import { describe, expect, it, vi } from 'vitest'

import { getDesignerSections, getProduct, getProducts } from '@/shared/api'

describe('API failure handling', () => {
  it('returns a failure for malformed JSON instead of rejecting unexpectedly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{invalid', { status: 200 })))
    await expect(getProducts({})).resolves.toBeNull()
  })

  it('distinguishes support service failure from a valid empty section list', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(Response.json({ sections: [] })))
    await expect(getDesignerSections()).resolves.toBeNull()
    await expect(getDesignerSections()).resolves.toEqual([])
  })

  it('preserves cancellation instead of reporting an empty search', async () => {
    const controller = new AbortController()
    controller.abort()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(controller.signal.reason))
    await expect(getProducts({ search: 'query' }, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('scopes product lookup and distinguishes 404 from an unavailable service', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 404 }))
      .mockResolvedValueOnce(new Response('', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(getProduct('123')).resolves.toBeNull()
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('rootId')).toBe(process.env.ROOT_ID)
    await expect(getProduct('123')).rejects.toThrow('Product service is unavailable')
  })

  it('passes a bounded home request to the API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([]))
    vi.stubGlobal('fetch', fetchMock)
    await getProducts({ take: 4 })
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('take')).toBe('4')
  })
})
