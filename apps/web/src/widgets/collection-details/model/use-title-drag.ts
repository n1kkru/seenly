import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'

export function useTitleDrag(move: (from: number, to: number) => void) {
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])

  return (index: number) => ({
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      move(index, index + (event.key === 'ArrowUp' ? -1 : 1))
    },
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (event.button !== 0 || !event.isPrimary || cleanup.current) return
      const handle = event.currentTarget
      const row = handle.closest('li')!
      const dialog = handle.closest('dialog')!
      const rows = Array.from(row.parentElement!.children) as HTMLElement[]
      const tops = rows.map(item => item.getBoundingClientRect().top + dialog.scrollTop)
      const bottom = tops.at(-1)! + rows.at(-1)!.offsetHeight
      const start = tops[index]
      const offset = event.clientY + dialog.scrollTop - start
      const height = row.offsetHeight
      let y = event.clientY
      let target = index
      let frame = 0
      handle.setPointerCapture(event.pointerId)
      row.dataset.dragging = 'true'

      function update() {
        const bounds = dialog.getBoundingClientRect()
        const speed = y < bounds.top + 40 && target > 0 ? -9 : y > bounds.bottom - 40 && target < rows.length - 1 ? 9 : 0
        if (speed) dialog.scrollTop += speed
        const position = y + dialog.scrollTop
        const delta = Math.max(tops[0], Math.min(position - offset, bottom - height)) - start
        const next = Math.max(0, tops.findLastIndex(top => top <= position))
        row.style.transform = 'translateY(' + delta + 'px)'
        if (next !== target) {
          delete rows[target].dataset.drop
          target = next
          if (target !== index) rows[target].dataset.drop = target > index ? 'after' : 'before'
        }
      }
      function tick() {
        update()
        frame = requestAnimationFrame(tick)
      }
      function track(e: globalThis.PointerEvent) { y = e.clientY }
      function finish(e: globalThis.PointerEvent) {
        if (e.type === 'pointerup') { track(e); update() }
        cleanup.current?.()
        if (e.type === 'pointerup') move(index, target)
      }
      cleanup.current = () => {
        cancelAnimationFrame(frame)
        row.style.transform = ''
        delete row.dataset.dragging
        delete rows[target].dataset.drop
        handle.removeEventListener('pointermove', track)
        handle.removeEventListener('pointerup', finish)
        handle.removeEventListener('lostpointercapture', finish)
        cleanup.current = null
      }
      handle.addEventListener('pointermove', track)
      handle.addEventListener('pointerup', finish)
      handle.addEventListener('lostpointercapture', finish)
      tick()
    },
  })
}
