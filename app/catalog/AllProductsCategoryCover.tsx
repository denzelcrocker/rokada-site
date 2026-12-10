import Image from 'next/image'

const sceneWidth = 873
const sceneHeight = 1801
const aitScale = 320 / 2125
const speakerScale = 424 / 492

export function AllProductsCategoryCover() {
  return (
    <div className='absolute top-[-35cqh] left-[-11cqh] aspect-[873/1801] w-[85cqh] md:right-[-2.125cqh] md:left-auto'>
      <Image
        alt=''
        className='object-cover'
        fill
        sizes='(min-width: 1232px) 410px, (min-width: 768px) 35vw, 55vw'
        src='/images/category-covers/all-products-plinths-v2.png'
      />
      {/* Original source proportions; the white studio image blends with the plinth. */}
      <Image
        alt=''
        className='absolute h-auto max-w-none mix-blend-multiply md:translate-x-[6.816cqh]'
        height={565}
        sizes='(min-width: 1232px) 210px, (min-width: 768px) 18vw, 29vw'
        src='/images/category-covers/all-ds120-original.png'
        style={{
          aspectRatio: '520 / 565',
          left: `${((525 - 103 * speakerScale) / sceneWidth) * 100}%`,
          top: `${((650 - 43 * speakerScale) / sceneHeight) * 100}%`,
          width: `${((520 * speakerScale) / sceneWidth) * 100}%`,
        }}
        width={520}
      />
      <Image
        alt=''
        className='absolute h-auto max-w-none drop-shadow-[0_1px_1px_#00000018] md:translate-x-[6.816cqh]'
        height={2280}
        sizes='(min-width: 1232px) 161px, (min-width: 768px) 14vw, 22vw'
        src='/images/category-covers/all-ait-original.png'
        style={{
          aspectRatio: '1',
          left: `${((310 - 523 * aitScale) / sceneWidth) * 100}%`,
          top: `${((767 - 90 * aitScale) / sceneHeight) * 100}%`,
          width: `${((2280 * aitScale) / sceneWidth) * 100}%`,
        }}
        width={2280}
      />
      <Image
        alt=''
        className='absolute inset-0 h-auto w-full max-w-none'
        height={1801}
        sizes='(min-width: 1232px) 410px, (min-width: 768px) 35vw, 55vw'
        src='/images/category-covers/all-products-white-v1.webp'
        style={{
          aspectRatio: '873 / 1801',
          // Keep only the reference chassis top and right side; its generated face is excluded.
          clipPath: `polygon(${[
            [74, 1213],
            [156, 1169],
            [847, 1169],
            [847, 1312],
            [832, 1342],
            [832, 1213],
          ]
            .map(
              ([x, y]) =>
                `${(x / sceneWidth) * 100}% ${(y / sceneHeight) * 100}%`,
            )
            .join(', ')})`,
        }}
        width={873}
      />
      <Image
        alt=''
        className='absolute h-auto max-w-none drop-shadow-[0_1px_1px_#00000024]'
        height={418}
        sizes='(min-width: 1232px) 376px, (min-width: 768px) 32vw, 50vw'
        src='/images/category-covers/rack-expander-original.webp'
        style={{
          aspectRatio: '2290 / 418',
          left: `${(28 / sceneWidth) * 100}%`,
          top: `${(1212 / sceneHeight) * 100}%`,
          width: `${(804 / sceneWidth) * 100}%`,
        }}
        width={2290}
      />
    </div>
  )
}
