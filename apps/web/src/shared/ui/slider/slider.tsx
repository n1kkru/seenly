'use client'

import { useTranslations } from 'next-intl'

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'

import { ButtonIcon } from '../button-icon/button-icon'
import { Title } from '../title/title'

import './slider.scss'

type Props = {
  title: string
  className?: string
  autoPlay?: boolean
  children: ReactNode
}

function slideWidth(rail: HTMLUListElement) {
  return rail.querySelector('li')!.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap)
}

function move(rail: HTMLUListElement, direction: number) {
  const end = rail.scrollWidth - rail.clientWidth
  const step = slideWidth(rail)
  const wrap = direction > 0 ? rail.scrollLeft >= end - 1 : rail.scrollLeft < 1
  rail.scrollTo({ left: wrap ? (direction > 0 ? 0 : end) : rail.scrollLeft + step * direction })
}

export function Slider({ title, className = '', autoPlay = false, children }: Props) {
  const t = useTranslations('slider')
  const rail = useRef<HTMLUListElement>(null)
  const [overflow, setOverflow] = useState(false)
  const drag = useRef<{ x: number; left: number; id: number } | null>(null)
  const dragged = useRef(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const el = rail.current!
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1)
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReduced(motion.matches)
    updateMotion()
    motion.addEventListener('change', updateMotion)
    return () => {
      resize.disconnect()
      motion.removeEventListener('change', updateMotion)
    }
  }, [children])

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    dragged.current = false
    if (!overflow || event.pointerType !== 'mouse' || event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('button:not([data-slider-drag])')) return
    // Keep a mouse drag from focusing the link and suspending autoplay.
    event.preventDefault()
    target.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, id: event.pointerId }
  }

  function scrollDrag(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    const distance = start.x - event.clientX
    if (!dragged.current && Math.abs(distance) < 6) return
    const el = event.currentTarget
    dragged.current = true
    el.dataset.dragging = 'true'
    el.scrollLeft = start.left + distance
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    drag.current = null
    if (!dragged.current) return
    const el = event.currentTarget
    const distance = el.scrollLeft - start.left
    const step = slideWidth(el)
    const steps = Math.round(distance / step) || (Math.abs(distance) > 40 ? Math.sign(distance) : 0)
    delete el.dataset.dragging
    el.scrollTo({ left: start.left + steps * step })
  }

  const automatic = autoPlay && overflow && !reduced
  useEffect(() => {
    if (!automatic) return
    const el = rail.current!
    let timer: number
    function schedule() {
      window.clearTimeout(timer)
      if (
        document.hidden ||
        el.matches(':focus-within, :active') ||
        (matchMedia('(hover: hover)').matches && el.matches(':hover'))
      )
        return
      timer = window.setTimeout(() => move(el, 1), 5000)
    }
    const events = ['scroll', 'pointerenter', 'pointerleave', 'focusin', 'focusout', 'pointerup', 'pointercancel']
    events.forEach(event => el.addEventListener(event, schedule))
    document.addEventListener('visibilitychange', schedule)
    schedule()
    return () => {
      window.clearTimeout(timer)
      events.forEach(event => el.removeEventListener(event, schedule))
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [automatic])

  return (
    <section
      className={'slider ' + className}
      aria-label={title}
    >
      <header>
        <Title>{title}</Title>
        {overflow && (
          <div className='slider__controls'>
            <ButtonIcon
              icon='chevronLeft'
              aria-label={t('previous')}
              onClick={() => move(rail.current!, -1)}
            />
            <ButtonIcon
              icon='chevronRight'
              aria-label={t('next')}
              onClick={() => move(rail.current!, 1)}
            />
          </div>
        )}
      </header>
      <ul
        className='slider__rail'
        ref={rail}
        data-scrollable={overflow || undefined}
        onDragStart={event => event.preventDefault()}
        onPointerDown={startDrag}
        onPointerMove={scrollDrag}
        onLostPointerCapture={endDrag}
        onClickCapture={event => {
          if (dragged.current && event.detail > 0) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        {children}
      </ul>
    </section>
  )
}
