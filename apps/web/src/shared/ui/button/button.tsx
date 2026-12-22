import clsx from 'clsx'

import type { ComponentProps } from 'react'

import { Link } from '@/shared/i18n/navigation'

import './button.scss'

type Props = { variant?: 'primary' | 'outline' | 'text' | 'custom' } & (
  (ComponentProps<'button'> & { href?: never }) | (ComponentProps<typeof Link> & { href: string })
)

export function Button({ variant = 'primary', className, ...props }: Props) {
  const classes = clsx('button', `button_variant_${variant}`, className)
  if (props.href !== undefined)
    return (
      <Link
        {...props}
        className={classes}
      />
    )
  return (
    <button
      type='button'
      {...props}
      className={classes}
    />
  )
}
