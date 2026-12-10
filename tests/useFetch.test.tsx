import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useFetch } from '@/shared/lib/useFetch'

describe('useFetch', () => {
  it('finishes loading on rejected requests and recovers on a subsequent request', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new SyntaxError('Invalid JSON')).mockResolvedValueOnce(['recovered'])
    const { rerender, result } = renderHook(({ version }) => useFetch<string[]>(fetcher, [version]), { initialProps: { version: 1 } })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe(true)
    expect(result.current.data).toBeNull()
    rerender({ version: 2 })
    await waitFor(() => expect(result.current.data).toEqual(['recovered']))
    expect(result.current.error).toBe(false)
    expect(result.current.loading).toBe(false)
  })

  it('aborts obsolete requests and ignores their late responses', async () => {
    let resolveOld!: (value: string[]) => void
    const fetcher = vi.fn<(signal: AbortSignal) => Promise<string[]>>()
      .mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve }))
      .mockResolvedValueOnce(['new'])
    const { rerender, result } = renderHook(({ version }) => useFetch(fetcher, [version]), { initialProps: { version: 1 } })
    await waitFor(() => expect(fetcher).toHaveBeenCalledOnce())
    const signal = fetcher.mock.calls[0][0]
    rerender({ version: 2 })
    await waitFor(() => expect(result.current.data).toEqual(['new']))
    expect(signal.aborted).toBe(true)
    await act(async () => resolveOld(['old']))
    expect(result.current.data).toEqual(['new'])
  })
})
