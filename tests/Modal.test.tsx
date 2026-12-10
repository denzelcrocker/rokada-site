import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Modal } from '@/shared/components/Modal'

function DialogHarness({ label }: { label?: string }) {
  const [open, setOpen] = useState(false)
  return <>
    <button onClick={() => setOpen(true)}>Открыть</button>
    <button>За пределами окна</button>
    <Modal label={label} onClose={() => setOpen(false)} open={open}>
      <button onClick={() => setOpen(false)}>Закрыть</button>
      <input aria-label='Поле в окне' />
      <button>Последняя кнопка</button>
    </Modal>
  </>
}

describe('Modal', () => {
  beforeEach(() => {
    // jsdom has no layout; visible controls need a nonempty client rect list.
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList)
  })

  it('traps and restores keyboard focus even when label is omitted', async () => {
    const user = userEvent.setup()
    render(<DialogHarness />)
    const trigger = screen.getByRole('button', { name: 'Открыть' })
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Диалог')
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Последняя кнопка' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('announces the supplied name and prevents programmatic focus escape', async () => {
    const user = userEvent.setup()
    render(<DialogHarness label='Информация о проекте' />)
    await user.click(screen.getByRole('button', { name: 'Открыть' }))
    expect(screen.getByRole('dialog', { name: 'Информация о проекте' })).toBeInTheDocument()
    screen.getByRole('button', { name: 'За пределами окна' }).focus()
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus()
  })
})
