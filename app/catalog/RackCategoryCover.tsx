import Image from 'next/image'

// Positions in the original 873 × 1801 cabinet composition.
const railLeft = 275.64
const panelWidth = 321.73
const firstUnitTop = 684.267
const unitHeight = 29.6
const powerScale = panelWidth / 2054
const blankPanels = [
  { start: 7.5, units: 0.5 },
  ...[12, 14, 16, 18, 20].map(start => ({ start, units: 2 })),
]

export function RackCategoryCover() {
  return (
    <>
      <Image
        alt=''
        className='absolute max-w-none'
        height={480}
        sizes='(min-width: 1232px) 1100px, (min-width: 768px) 90vw, 100vw'
        src='/images/category-covers/rack-cabinet-original.jpg'
        style={{
          height: 'auto',
          left: `${(-209.96 / 873) * 100}%`,
          top: `${(548.99 / 1801) * 100}%`,
          width: `${(1292.93 / 873) * 100}%`,
        }}
        width={640}
      />
      <div
        className='absolute bg-[#111213]'
        style={{
          height: `${((22 * unitHeight) / 1801) * 100}%`,
          left: `${(railLeft / 873) * 100}%`,
          top: `${(firstUnitTop / 1801) * 100}%`,
          width: `${(panelWidth / 873) * 100}%`,
        }}
      />
      {blankPanels.map(({ start, units }) => (
        <div
          className='absolute border-y border-t-[#414244] border-b-[#08090a]'
          key={start}
          style={{
            background:
              'linear-gradient(180deg, #292a2c, #1a1b1d 18%, #202123 88%, #151618)',
            height: `${((units * unitHeight - 0.8) / 1801) * 100}%`,
            left: `${(railLeft / 873) * 100}%`,
            top: `${((firstUnitTop + start * unitHeight) / 1801) * 100}%`,
            width: `${(panelWidth / 873) * 100}%`,
          }}>
          {units === 2 &&
            [false, true].map(right => (
              <span
                className='absolute top-[39%] h-[22%] w-[1.7%] rounded-full border border-[#08090a] bg-[#424447]'
                key={String(right)}
                style={right ? { right: '2.5%' } : { left: '2.5%' }}
              />
            ))}
        </div>
      ))}
      {[2, 4, 8, 10].map(start => (
        <Image
          alt=''
          className='absolute max-w-none'
          height={418}
          key={start}
          sizes='(min-width: 1232px) 280px, (min-width: 768px) 25vw, 35vw'
          src='/images/category-covers/rack-expander-original.webp'
          style={{
            height: 'auto',
            left: `${(railLeft / 873) * 100}%`,
            top: `${((firstUnitTop + start * unitHeight) / 1801) * 100}%`,
            width: `${(panelWidth / 873) * 100}%`,
          }}
          width={2290}
        />
      ))}
      <Image
        alt=''
        className='absolute max-w-none'
        height={1920}
        sizes='(min-width: 1232px) 320px, (min-width: 768px) 28vw, 40vw'
        src='/images/category-covers/rack-power-original.png'
        style={{
          height: 'auto',
          left: `${((railLeft - 260 * powerScale) / 873) * 100}%`,
          top: `${((firstUnitTop + 6 * unitHeight - 761 * powerScale) / 1801) * 100}%`,
          width: `${((2560 * powerScale) / 873) * 100}%`,
        }}
        width={2560}
      />
      <Image
        alt=''
        className='absolute max-w-none'
        height={2279}
        sizes='(min-width: 1232px) 320px, (min-width: 768px) 28vw, 40vw'
        src='/images/category-covers/rack-controller-original.webp'
        style={{
          height: 'auto',
          left: `${(254.27 / 873) * 100}%`,
          top: `${(566 / 1801) * 100}%`,
          width: `${(364.99 / 873) * 100}%`,
        }}
        width={2560}
      />
    </>
  )
}
