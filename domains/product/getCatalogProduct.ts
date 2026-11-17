import { cache } from 'react'
import { notFound } from 'next/navigation'

import { getProduct, getProducts } from '@/shared/api'
import { isRokada } from '@/shared/constants'

// Both storefronts use one API. The product-by-ID endpoint is unscoped;
// only IDs in this storefront's root are valid product pages.
export const canonicalProductUrl = (id: number) =>
  new URL(`/catalog/product/${id}`, process.env.NEXT_PUBLIC_SITE_URL ??
    (isRokada ? 'https://rokada-nn.ru' : 'https://signum-nn.ru')).href

// Detector models listed in the installation-base passports.
const compatibleDetectors: Record<string, readonly string[]> = {
  'ВКБ-01-4': ['ИДП-А-01', 'ИТП-А-01'],
  'НКБ-01-4': ['ИДП-А-01', 'ИТП-А-01'],
  'НКБ-03-И': ['ИДП-А-01', 'ИТП-А-01'],
  'ВКБ-02-9': ['ИДП-Н-01', 'ИТП-Н-01'],
  'НКБ-02-9': ['ИДП-Н-01', 'ИТП-Н-01'],
}

export const getCatalogProduct = cache(async (id: string) => {
  if (!/^[1-9][0-9]{0,9}$/.test(id)) notFound()
  const [product, catalog] = await Promise.all([getProduct(id), getProducts({})])
  if (!catalog) throw new Error('Catalog service is unavailable')
  const allowed = new Set(catalog.map(entry => entry.id))
  if (!allowed.has(Number(id))) notFound()
  if (!product) throw new Error('Product service is unavailable')
  const models = isRokada ? undefined : compatibleDetectors[product.code]
  return {
    ...product,
    relatedProducts: models
      ? catalog.filter(entry => models.includes(entry.code))
      : product.relatedProducts.filter(entry => allowed.has(entry.id)),
  }
})
