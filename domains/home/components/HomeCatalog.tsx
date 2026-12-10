import Link from 'next/link'

import { ProductCard } from '@/domains/product/components/ProductCard'
import { getProducts } from '@/shared/api'
import { isRokada } from '@/shared/constants'
import { Button } from '@/shared/ui/Button'
import { Typography } from '@/shared/ui/Typography'

export const HomeCatalog = async () => {
  const products = await getProducts({ take: 4 })

  return (
    <div className='container'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <Typography className='text-primary-grey' tag='p' variant='h2'>
          {isRokada ? 'Оборудование ROKADA' : 'Выберите оптимальное решение'}
        </Typography>
        <Link className='shrink-0' href='/catalog'>
          <Button>{isRokada ? 'Каталог продукции' : 'Перейти в каталог'}</Button>
        </Link>
      </div>
      <div className='mt-[32px] grid grid-cols-2 gap-[16px] lg:grid-cols-4'>
        {products === null && <p className='col-span-full' role='alert'>Не удалось загрузить товары. Попробуйте позже.</p>}
        {products?.map(product => (
          <ProductCard
            hoverImageUrl={
              product.hoverImageUrl
                ? `${process.env.API_URL}${product.hoverImageUrl}`
                : null
            }
            id={product.id}
            key={product.id}
            mainImageUrl={
              product.mainImageUrl
                ? `${process.env.API_URL}${product.mainImageUrl}`
                : null
            }
            name={product.name}
            price={product.price}
          />
        ))}
      </div>
    </div>
  )
}
