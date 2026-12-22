import '@/shared/ui/skeleton/skeleton.scss'
import '../title-grid/title-grid.scss'
import './card-skeletons.scss'

type Variant = 'grid' | 'releases' | 'trailers' | 'watching' | 'collections' | 'detail'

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
  const count = { grid: 12, releases: 6, trailers: 3, watching: 2, collections: 3, detail: 1 }[variant]
  return <ul aria-busy="true" className={'card-skeletons card-skeletons_' + variant + (variant === 'grid' ? ' title-grid' : '')}>
    {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} variant={variant} />)}
  </ul>
}
