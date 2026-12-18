import { Button } from '@/shared/ui/button/button'
import { Text } from '@/shared/ui/text/text'

import { signIn, yandexConfigured } from './server'

export function SignInButton({ label, locale }: { label: string; locale: string }) {
  return (
    <form
      action={async () => {
        'use server'
        await signIn('yandex', { redirectTo: locale === 'en' ? '/en/me' : '/me' })
      }}
    >
      <Button
        type='submit'
        variant='outline'
        disabled={!yandexConfigured}
      >
        <span
          aria-hidden='true'
          className='password-auth__yandex'
        >
          Я
        </span>
        <Text tag='span'>{label}</Text>
      </Button>
    </form>
  )
}
