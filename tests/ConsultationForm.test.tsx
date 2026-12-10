import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ConsultationForm } from '@/domains/consultation/components/ConsultationForm'

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: 'Ваше имя' }), 'Тестовый пользователь')
  await user.type(screen.getByRole('textbox', { name: 'Телефон' }), '+70000000000')
  await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'test@example.test')
  await user.type(screen.getByRole('textbox', { name: 'Опишите задачу' }), 'Тестовый вопрос')
}

describe('ConsultationForm', () => {
  it.each(['http', 'network'])('shows %s failures, keeps the input and permits retry', async failure => {
    const fetchMock = vi.fn()
    if (failure === 'http') fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }))
    else fetchMock.mockRejectedValueOnce(new TypeError('Network unavailable'))
    fetchMock.mockResolvedValueOnce(new Response('', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const onSuccess = vi.fn()
    const user = userEvent.setup()
    render(<ConsultationForm onSuccess={onSuccess} />)
    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Отправить заявку' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось отправить заявку')
    expect(screen.getByRole('textbox', { name: 'Ваше имя' })).toHaveValue('Тестовый пользователь')
    expect(screen.getByRole('textbox', { name: 'Телефон' })).toHaveValue('+70000000000')
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('test@example.test')
    expect(screen.getByRole('textbox', { name: 'Опишите задачу' })).toHaveValue('Тестовый вопрос')
    expect(onSuccess).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Отправить заявку' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Заявка отправлена')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(onSuccess).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('prevents a second submission while the first request is pending', async () => {
    let finish!: (response: Response) => void
    const fetchMock = vi.fn(() => new Promise<Response>(resolve => { finish = resolve }))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<ConsultationForm />)
    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Отправить заявку' }))
    const pending = screen.getByRole('button', { name: 'Отправка...' })
    expect(pending).toBeDisabled()
    await user.click(pending)
    expect(fetchMock).toHaveBeenCalledOnce()
    await act(async () => finish(new Response('', { status: 200 })))
    expect(screen.getByRole('status')).toHaveTextContent('Заявка отправлена')
  })
})
