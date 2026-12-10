import { notFound } from 'next/navigation'
import { cache } from 'react'

import { getProduct, getProducts } from '@/shared/api'
import { isRokada } from '@/shared/constants'

// Both storefronts use one API; getProduct passes this storefront's rootId.
export const canonicalProductUrl = (id: number) =>
  new URL(`/catalog/product/${id}`, process.env.NEXT_PUBLIC_SITE_URL ??
    (isRokada ? 'https://rokada-nn.ru' : 'https://signum-nn.ru')).href

// Detector models listed in the installation-base passports.
const compatibleDetectors: Record<string, readonly string[]> = {
  'ВКБ-01-4': ['ИДП-А-01', 'ИТП-А-01'],
  'ВКБ-02-9': ['ИДП-Н-01', 'ИТП-Н-01'],
  'НКБ-01-4': ['ИДП-А-01', 'ИТП-А-01'],
  'НКБ-02-9': ['ИДП-Н-01', 'ИТП-Н-01'],
  'НКБ-03-И': ['ИДП-А-01', 'ИТП-А-01'],
}

export const getCatalogProduct = cache(async (id: string) => {
  if (!/^[1-9][0-9]{0,9}$/.test(id)) notFound()
  const product = await getProduct(id)
  if (!product) notFound()
  const models = isRokada ? undefined : compatibleDetectors[product.code]
  if (!models) return product
  // Only installation bases need this curated compatibility mapping.
  const matches = await Promise.all(models.map(search => getProducts({ search })))
  const relatedProducts = matches.flatMap(entries => entries ?? [])
    .filter((entry, index, entries) => models.includes(entry.code) && entries.findIndex(item => item.id === entry.id) === index)
  return {
    ...product,
    relatedProducts,
  }
})
