'use client'

import { useLocale, useTranslations } from 'next-intl'

import { type ReactNode, useActionState, useState } from 'react'

import { Button } from '@/shared/ui/button/button'
import { Title } from '@/shared/ui/title/title'

import { passwordAction } from './password-action'

import './password-form.scss'

export function PasswordForm({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const t = useTranslations('passwordAuth')
  const [register, setRegister] = useState(false)
  return (
    <section className='password-auth'>
      <Title tag='h1'>{t(register ? 'registration' : 'title')}</Title>
      {enabled && (
        <Credentials
          key={String(register)}
          register={register}
        />
      )}
      {!register && children}
      {enabled && (
        <Button
          variant='text'
          onClick={() => setRegister(!register)}
        >
          {t(register ? 'back' : 'create')}
        </Button>
      )}
    </section>
  )
}

function Credentials({ register }: { register: boolean }) {
  const t = useTranslations('passwordAuth')
  const locale = useLocale()
  const [error, action, pending] = useActionState(passwordAction, '')
  const [login, setLogin] = useState('')
  return (
    <form
      action={action}
      aria-busy={pending}
    >
      <input
        type='hidden'
        name='mode'
        value={register ? 'register' : 'login'}
      />
      <input
        type='hidden'
        name='locale'
        value={locale}
      />
      <label>
        {t('username')}
        <input
          required
          name='username'
          autoComplete='username'
          autoCapitalize='none'
          minLength={3}
          maxLength={32}
          pattern='[a-zA-Z0-9_\-]{3,32}'
          aria-describedby={register ? 'rules' : undefined}
          value={login}
          onChange={event => setLogin(event.target.value)}
        />
      </label>
      <label>
        {t('password')}
        <input
          required
          type='password'
          name='password'
          minLength={12}
          maxLength={128}
          autoComplete={register ? 'new-password' : 'current-password'}
          aria-describedby={register ? 'rules' : undefined}
        />
      </label>
      {register && <p id='rules'>{t('rules')}</p>}
      {error && error !== 'rules' && <p role='alert'>{t(error)}</p>}
      <Button
        type='submit'
        disabled={pending}
      >
        {t(register ? 'register' : 'login')}
      </Button>
    </form>
  )
}
