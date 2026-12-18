import clsx from 'clsx'

import type { ComponentProps } from 'react'

import { Button } from '../button/button'

import './button-icon.scss'

const icons = {
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
}

type Props = Omit<ComponentProps<'button'>, 'children'> & {
  icon: keyof typeof icons
  'aria-label': string
}

export function ButtonIcon({ icon, className, ...props }: Props) {
  return (
    <Button
      {...props}
      variant='custom'
      className={clsx('button-icon', className)}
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
    </Button>
  )
}
