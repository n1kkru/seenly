'use client'

import Image, { type ImageProps } from 'next/image'
import './skeleton.scss'

export function CardImage(props: ImageProps) {
  return <Image {...props} alt={props.alt} key={String(props.src)} data-loading=""
    onLoad={event => { delete event.currentTarget.dataset.loading }}
    onError={event => {
      delete event.currentTarget.dataset.loading
      event.currentTarget.style.visibility = 'hidden'
    }} />
}
