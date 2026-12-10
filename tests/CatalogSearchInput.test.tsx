import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ProductListItem } from '@/shared/api/types'

import { getProducts } from '@/shared/api'
import { CatalogSearchInput } from '@/shared/ui/CatalogSearchInput'

vi.mock('@/shared/api', () => ({ getProducts: vi.fn() }))

function change(value: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Поиск по каталогу' }), { target: { value } })
}

async function debounce() {
  await act(async () => { await vi.advanceTimersByTimeAsync(350) })
}

function deferred() {
  let resolve!: (value: null | ProductListItem[]) => void
  const promise = new Promise<null | ProductListItem[]>(done => { resolve = done })
  return { promise, resolve }
}

function product(id: number, name: string): ProductListItem {
  return { code: name, folderName: 'Категория', hoverImageUrl: null, id, mainImageUrl: null, manufacturer: 'Тест', name, price: 100 }
}

describe('CatalogSearchInput', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.mocked(getProducts).mockReset() })

  it('keeps the latest results when an old request ignores cancellation', async () => {
    const latest = deferred(), older = deferred()
    vi.mocked(getProducts).mockReturnValueOnce(older.promise).mockReturnValueOnce(latest.promise)
    render(<CatalogSearchInput />)
    change('first')
    await debounce()
    const firstSignal = vi.mocked(getProducts).mock.calls[0][1]
    change('second')
    await debounce()
    expect(firstSignal?.aborted).toBe(true)
    await act(async () => latest.resolve([product(2, 'Последний результат')]))
    expect(screen.getByText('Последний результат')).toBeInTheDocument()
    await act(async () => older.resolve([product(1, 'Устаревший результат')]))
    expect(screen.queryByText('Устаревший результат')).not.toBeInTheDocument()
    expect(screen.getByText('Последний результат')).toBeInTheDocument()
  })

  it.each([null, [product(1, 'Старый товар')]])('keeps cleared search closed after a pending result: %j', async result => {
    const request = deferred()
    vi.mocked(getProducts).mockReturnValue(request.promise)
    render(<CatalogSearchInput />)
    change('query')
    await debounce()
    change('')
    await act(async () => request.resolve(result))
    expect(screen.queryByText('Старый товар')).not.toBeInTheDocument()
    expect(screen.queryByText('Ничего не найдено')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('distinguishes an unavailable service from an empty result', async () => {
    vi.mocked(getProducts).mockResolvedValue(null)
    render(<CatalogSearchInput />)
    change('query')
    await debounce()
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось выполнить поиск')
    expect(screen.queryByText('Ничего не найдено')).not.toBeInTheDocument()
  })
})
