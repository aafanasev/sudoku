import { ComponentChildren, TargetedPointerEvent } from 'preact'
import { useEffect, useRef } from 'preact/hooks'

type Props = {
  labelledBy: string
  onDismiss: () => void
  children: ComponentChildren
}

type Drag = {
  startY: number
  startTime: number
  /** How far down the sheet is pulled, in pixels. */
  offset: number
  hasMoved: boolean
}

// A finger is never quite still, so a shorter move is still a tap.
const TAP_SLOP = 8
// Letting go closes the sheet if it is pulled this far, or thrown this fast.
const CLOSING_SHARE_OF_HEIGHT = 0.3
const CLOSING_SPEED = 0.5 // Pixels per millisecond

const isInside = (
  element: HTMLElement,
  { clientX, clientY }: { clientX: number; clientY: number },
) => {
  const box = element.getBoundingClientRect()
  return (
    clientX >= box.left &&
    clientX <= box.right &&
    clientY >= box.top &&
    clientY <= box.bottom
  )
}

/** A modal sheet, closed by dragging it down, a tap outside it or Escape. */
export const BottomSheet = ({ labelledBy, onDismiss, children }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const drag = useRef<Drag | null>(null)
  const ignoresClick = useRef(false)

  useEffect(() => {
    dialog.current?.showModal()
    // Otherwise the first button gets the focus, and its ring looks like a choice.
    dialog.current?.focus()
  }, [])

  const close = async () => {
    const sheet = dialog.current
    if (!sheet || sheet.classList.contains('closing')) return
    // Leaves from where it is now, which may be halfway through opening.
    sheet.style.transform = getComputedStyle(sheet).transform
    sheet.classList.add('closing')
    // There is nothing to wait for if the player prefers reduced motion.
    await Promise.allSettled(sheet.getAnimations().map((a) => a.finished))
    onDismiss()
  }

  const startDrag = (event: TargetedPointerEvent<HTMLDialogElement>) => {
    if (!event.isPrimary) return
    ignoresClick.current = false
    drag.current = null
    if (event.pointerType === 'mouse') return
    // A touch on the backdrop also targets the dialog, but outside its box.
    if (!isInside(event.currentTarget, event)) return
    drag.current = {
      startY: event.clientY,
      startTime: event.timeStamp,
      offset: 0,
      hasMoved: false,
    }
  }

  const moveDrag = (event: TargetedPointerEvent<HTMLDialogElement>) => {
    const current = drag.current
    if (!current || !event.isPrimary) return
    if (!current.hasMoved) {
      if (Math.abs(event.clientY - current.startY) < TAP_SLOP) return
      current.hasMoved = true
      current.startY = event.clientY
      ignoresClick.current = true
      event.currentTarget.classList.add('dragging')
    }
    current.offset = Math.max(0, event.clientY - current.startY)
    event.currentTarget.style.transform = `translateY(${current.offset}px)`
  }

  const endDrag = (event: TargetedPointerEvent<HTMLDialogElement>) => {
    const current = drag.current
    if (!current || !event.isPrimary) return
    drag.current = null
    if (!current.hasMoved) return

    const sheet = event.currentTarget
    sheet.classList.remove('dragging')
    const { offset } = current
    const speed = offset / (event.timeStamp - current.startTime)
    const isFarEnough = offset > sheet.offsetHeight * CLOSING_SHARE_OF_HEIGHT
    if (event.type === 'pointerup' && (isFarEnough || speed > CLOSING_SPEED)) {
      close()
      return
    }
    sheet.style.transform = ''
    sheet.animate(
      { transform: [`translateY(${offset}px)`, 'none'] },
      { duration: 200, easing: 'ease-out' },
    )
  }

  return (
    <dialog
      ref={dialog}
      className="sheet"
      tabIndex={-1}
      aria-labelledby={labelledBy}
      onClose={onDismiss}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        // The end of a drag must not press the button under the finger.
        if (ignoresClick.current) event.stopPropagation()
        else if (
          event.target === event.currentTarget &&
          !isInside(event.currentTarget, event)
        ) {
          close()
        }
      }}
    >
      {children}
    </dialog>
  )
}
