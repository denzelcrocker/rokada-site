export default function Loading() {
  return (
    <div aria-busy='true' className='container py-16' role='status'>
      <p className='text-primary-grey'>Загрузка страницы...</p>
      <div aria-hidden='true' className='mt-6 h-48 animate-pulse rounded-lg bg-gray-100' />
    </div>
  )
}
