import '@/shared/ui/skeleton/skeleton.scss'
import '@/shared/styles/title-grid.scss'
import './card-skeletons.scss'

import { counts, type Variant } from '../model/variants'

export function CardSkeleton({ variant }: { variant: Variant }) {
  return <li className={'card-skeleton card-skeleton_' + variant} aria-hidden="true">
    <div className="card-skeleton__art skeleton" />
    {variant !== 'watching' && <>
      <div className="card-skeleton__title skeleton" />
      <div className="card-skeleton__meta skeleton" />
    </>}
  </li>
}

export function CardSkeletons({ variant = 'grid' }: { variant?: Variant }) {
  const count = counts[variant]
  return <ul aria-busy="true" className={'card-skeletons card-skeletons_' + variant + (variant === 'grid' ? ' title-grid' : '')}>
    {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} variant={variant} />)}
  </ul>
}
