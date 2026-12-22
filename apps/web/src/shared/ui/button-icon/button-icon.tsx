import clsx from 'clsx'

import type { ComponentProps } from 'react'

import './button-icon.scss'

const icons = {
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
}

type ButtonIconVariant = 'outline' | 'glasses'

type Props = {
  variant?: ButtonIconVariant
  icon: keyof typeof icons
  'aria-label': string
} & (
  (Omit<ComponentProps<'button'>, 'children'> & { href?: never }) |
  (Omit<ComponentProps<'a'>, 'children'> & { href: string })
)

export function ButtonIcon({ icon, className, variant = 'outline', ...props }: Props) {
  const classes = clsx('button-icon', `button-icon_variant_${variant}`, className)

  if (props.href !== undefined)
    return (
      <a
        className={classes}
        {...props}
      >
        <svg
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2.5'
          aria-hidden='true'
        >
          <path
            d={icons[icon]}
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      </a>
    )
  return (
    <button
      type='button'
      className={classes}
      {...props}
    >
      <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2.5'
        aria-hidden='true'
      >
        <path
          d={icons[icon]}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </button>
  )
}
