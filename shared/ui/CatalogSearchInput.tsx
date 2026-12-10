'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { ProductListItem } from '@/shared/api/types'

import { getProducts } from '@/shared/api'
import { IconSearch } from '@/shared/icons/IconSearch'
import { cn } from '@/shared/lib/cn'
import { useDebounce } from '@/shared/lib/useDebounce'
import { Input } from '@/shared/ui/Input'
import { Typography } from '@/shared/ui/Typography'

import { isRokada } from '../constants'

interface CatalogSearchInputProps {
  className?: string
}

export function CatalogSearchInput({ className }: CatalogSearchInputProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ProductListItem[]>([])
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'error' | 'loading' | 'ready'>('ready')
  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query)

  useEffect(() => {
    if (!debouncedQuery.trim() || query !== debouncedQuery) return

    const controller = new AbortController()

    void Promise.resolve().then(async () => {
      if (controller.signal.aborted) return
      setStatus('loading')
      setOpen(true)
      try {
        const data = await getProducts({ search: debouncedQuery }, controller.signal)
        if (controller.signal.aborted) return
        setResults(data ?? [])
        setStatus(data === null ? 'error' : 'ready')
      } catch {
        if (controller.signal.aborted) return
        setResults([])
        setStatus('error')
      }
    })

    return () => controller.abort()
  }, [debouncedQuery, query])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    if (!value.trim()) {
      setOpen(false)
      setResults([])
    }
  }

  return (
    <div
      className={cn('relative', className ?? 'w-full flex-1 lg:max-w-[486px]')}
      ref={containerRef}>
      <Input
        aria-label='Поиск по каталогу'
        onChange={handleChange}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}
        placeholder={isRokada ? 'Громкоговоритель...' : 'Извещатель дымовой...'}
        rightIcon={<IconSearch />}
        value={query}
        variant='bordered'
      />
      {open && query === debouncedQuery && query.trim() && (
        <div className='bg-background border-primary-blue absolute top-full left-0 z-50 mt-1 w-full rounded-[4px] border-[0.5px] shadow-lg'>
          {status !== 'ready' ? (
            <p className='text-primary-grey p-3 text-sm' role={status === 'error' ? 'alert' : 'status'}>
              {status === 'loading' ? 'Поиск...' : 'Не удалось выполнить поиск. Попробуйте ещё раз.'}
            </p>
          ) : results.length === 0 ? (
            <div className='p-3'>
              <Typography className='text-primary-grey' variant='p2'>
                Ничего не найдено
              </Typography>
            </div>
          ) : (
            <ul>
              {results.map(product => (
                <li key={product.id}>
                  <Link
                    className='hover:bg-secondary-card block px-3 py-2 transition-colors'
                    href={`/catalog/product/${product.id}`}
                    onClick={() => setOpen(false)}>
                    <Typography className='text-primary-blue' variant='p2'>
                      {product.name}
                    </Typography>
                    <Typography className='text-primary-grey' variant='p2'>
                      {product.price.toLocaleString('ru-RU')} ₽
                    </Typography>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
