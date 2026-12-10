import type {
  Category,
  DesignerSection,
  DeviceType,
  HomeData,
  InstallationAreaFilterOption,
  InstallationListItem,
  InstallationTypeOption,
  MapInstallation,
  ProductDetail,
  ProductListItem,
  SortOption,
} from './types'

import { isRokada } from '../constants'

const ROOT_ID = isRokada ? '2' : '1'

const SERVER_API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL
const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL

function requireUrl(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`${name} is not configured`)
  }

  return value.replace(/\/$/, '')
}

const API_URL = requireUrl(SERVER_API_URL, 'API_URL')
const NEXT_PUBLIC_API_URL = requireUrl(PUBLIC_API_URL, 'NEXT_PUBLIC_API_URL')

const noStore = { cache: 'no-store' } as const

export async function getCatalogTree(): Promise<Category | null> {
  try {
    const res = await fetch(
      `${API_URL}/api/catalog/tree/${ROOT_ID}`,
      noStore,
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getDesignerSections(): Promise<DesignerSection[] | null> {
  try {
    const res = await fetch(
      `${API_URL}/api/designer-sections?rootId=${ROOT_ID}`,
      { cache: 'no-store' },
    )
    if (!res.ok) return null
    const data = await res.json()
    return Array.isArray(data?.sections) ? data.sections : null
  } catch {
    return null
  }
}

export async function getDeviceTypes(): Promise<DeviceType[] | null> {
  try {
    const url = new URL(`${NEXT_PUBLIC_API_URL}/api/device-types`)
    if (ROOT_ID) url.searchParams.set('rootId', ROOT_ID)
    const res = await fetch(url, noStore)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getHomeData(): Promise<HomeData | null> {
  try {
    const res = await fetch(
      `${API_URL}/api/home?rootId=${ROOT_ID}`,
      { cache: 'no-store' },
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getInstallationAreaFilterOptions(): Promise<
  InstallationAreaFilterOption[] | null
> {
  try {
    const res = await fetch(
      `${NEXT_PUBLIC_API_URL}/api/installations/area-filter-options`,
      noStore,
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getInstallations(
  params: {
    areaFilters?: number[]
    folderId: string
    types?: number[]
  },
  signal?: AbortSignal,
): Promise<InstallationListItem[] | null> {
  try {
    const url = new URL(
      `${NEXT_PUBLIC_API_URL}/api/installations/folder/${params.folderId}`,
    )
    params.types?.forEach(t => url.searchParams.append('types', String(t)))
    params.areaFilters?.forEach(a =>
      url.searchParams.append('areaFilters', String(a)),
    )
    const res = await fetch(url, { ...noStore, signal })
    if (!res.ok) return null
    return await res.json()
  } catch (error) {
    if (signal?.aborted) throw error
    return null
  }
}

export async function getInstallationTypeOptions(): Promise<
  InstallationTypeOption[] | null
> {
  try {
    const res = await fetch(
      `${NEXT_PUBLIC_API_URL}/api/installations/type-options`,
      noStore,
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getMapInstallations(): Promise<MapInstallation[] | null> {
  try {
    const url = new URL(
      `${NEXT_PUBLIC_API_URL}/api/map-installations`,
    )
    url.searchParams.set('rootId', ROOT_ID)
    const res = await fetch(url, noStore)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// A missing/scoped-out product is distinct from an unavailable service.
export async function getProduct(id: string): Promise<null | ProductDetail> {
  const url = new URL(`${API_URL}/api/products/${id}`)
  url.searchParams.set('rootId', ROOT_ID)
  const res = await fetch(url, noStore)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Product service is unavailable')
  return await res.json()
}

export async function getProducts(
  params: {
    deviceTypeIds?: number[]
    folderId?: string
    rootId?: string
    search?: string
    sort?: number
    take?: number
  },
  signal?: AbortSignal,
): Promise<null | ProductListItem[]> {
  try {
    const url = new URL(`${NEXT_PUBLIC_API_URL}/api/products`)
    if (params.folderId) url.searchParams.set('folderId', params.folderId)
    url.searchParams.set('rootId', params.rootId ?? ROOT_ID)
    if (params.sort !== undefined)
      url.searchParams.set('sort', String(params.sort))
    if (params.search) url.searchParams.set('search', params.search)
    if (params.take !== undefined) url.searchParams.set('take', String(params.take))
    params.deviceTypeIds?.forEach(id =>
      url.searchParams.append('deviceTypeIds', String(id)),
    )
    const res = await fetch(url, { ...noStore, signal })
    if (!res.ok) return null
    return await res.json()
  } catch (error) {
    if (signal?.aborted) throw error
    return null
  }
}

export async function getSortOptions(): Promise<null | SortOption[]> {
  try {
    const res = await fetch(
      `${NEXT_PUBLIC_API_URL}/api/products/sort-options`,
      noStore,
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}
