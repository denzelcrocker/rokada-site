import Image from 'next/image'

import { AllProductsCategoryCover } from './AllProductsCategoryCover'
import { RackCategoryCover } from './RackCategoryCover'

export function CategoryCover({ id, src }: { id: number; src: string }) {
  return (
    <div
      aria-hidden
      className='pointer-events-none absolute inset-0 overflow-hidden bg-white'
      style={{ containerType: 'size' }}>
      {id === 8 ? (
        <div className='absolute top-[-27cqh] left-[-18.5cqh] aspect-[873/1801] w-[90cqh] origin-[50%_57.36%] rotate-[14deg] md:top-[-35.75cqh] md:left-[-26.25cqh]'>
          <RackCategoryCover />
        </div>
      ) : id === 0 ? (
        <AllProductsCategoryCover />
      ) : (
        <Image
          alt=''
          className='absolute -bottom-[34.22cqh] -left-[11.4cqh] h-auto w-[91.635cqh] max-w-none md:right-[-8.3333cqh] md:-bottom-[29.1667cqh] md:left-auto md:w-[103.125cqh]'
          height={900}
          sizes='(min-width: 1232px) 500px, (min-width: 768px) 45vw, 65vw'
          src={src}
          width={750}
        />
      )}
    </div>
  )
}
