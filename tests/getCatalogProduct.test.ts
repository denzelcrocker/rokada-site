import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ProductDetail } from '@/shared/api/types'

import { getCatalogProduct } from '@/domains/product/getCatalogProduct'
import { getProduct, getProducts } from '@/shared/api'

vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND') } }))
vi.mock('react', async importOriginal => ({
  ...await importOriginal<typeof import('react')>(),
  // React's cache is request-scoped on the server, outside this unit test renderer.
  cache: (fn: unknown) => fn,
}))
vi.mock('@/shared/api', () => ({ getProduct: vi.fn(), getProducts: vi.fn() }))

const product: ProductDetail = {
  catalogFolderId: 10, code: 'ПРИБОР', content: [], description: 'Товар',
  deviceType: 'Прибор', documents: [], features: [], folderName: 'Категория',
  id: 123, images: [], manufacturer: 'Тест', name: 'Товар', price: 100,
  properties: [], relatedProducts: [],
}

describe('getCatalogProduct', () => {
  beforeEach(() => { vi.mocked(getProduct).mockReset(); vi.mocked(getProducts).mockReset() })

  it('does not download the full catalog for a normal product page', async () => {
    vi.mocked(getProduct).mockResolvedValue(product)
    await expect(getCatalogProduct('123')).resolves.toEqual(product)
    expect(getProduct).toHaveBeenCalledWith('123')
    expect(getProducts).not.toHaveBeenCalled()
  })

  it('turns an API 404 into a page 404', async () => {
    vi.mocked(getProduct).mockResolvedValue(null)
    await expect(getCatalogProduct('123')).rejects.toThrow('NOT_FOUND')
  })

  it('rejects malformed IDs before calling the API', async () => {
    await expect(getCatalogProduct('../other')).rejects.toThrow('NOT_FOUND')
    expect(getProduct).not.toHaveBeenCalled()
  })
})
