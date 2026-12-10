import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { HomeMap } from '@/domains/home/components/HomeMap'

it('renders a geography and interactive marker with the real map dependencies', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({
    features: [{
      geometry: { coordinates: [[[40, 50], [50, 50], [50, 60], [40, 60], [40, 50]]], type: 'Polygon' },
      properties: { name: 'Тестовый регион' },
      type: 'Feature',
    }],
    type: 'FeatureCollection',
  })))
  const { container } = render(<HomeMap installations={[{ coordinates: [44, 56], name: 'Тестовый проект' }]} />)
  await waitFor(() => expect(container.querySelector('.rsm-geography')).toHaveAttribute('d'))
  const marker = container.querySelector('.rsm-marker')
  expect(marker?.getAttribute('transform')).not.toContain('NaN')
  const circle = container.querySelector('.rsm-marker circle')
  expect(circle).not.toBeNull()
  fireEvent.mouseEnter(circle!)
  expect(screen.getByText('Тестовый проект')).toBeInTheDocument()
  fireEvent.mouseLeave(circle!)
  expect(screen.queryByText('Тестовый проект')).not.toBeInTheDocument()
})
