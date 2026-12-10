'use client'

import { Button } from '@/shared/ui/Button'

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className='container py-16'>
      <h1 className='mb-4 text-2xl'>Не удалось загрузить страницу</h1>
      <p className='mb-6' role='alert'>Попробуйте ещё раз через несколько секунд.</p>
      <Button onClick={retry}>Попробовать ещё раз</Button>
    </div>
  )
}
