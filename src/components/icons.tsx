import { ComponentChildren } from 'preact'

const Icon = ({ children }: { children: ComponentChildren }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    {children}
  </svg>
)

export const BackIcon = () => (
  <Icon>
    <path d="M12.4 3.6 6.8 10l5.6 6.4" />
  </Icon>
)

export const UndoIcon = () => (
  <Icon>
    <path d="M4 11.6a6 6 0 0 1 12 0" />
    <path d="M1.8 11h4.4L4 15z" fill="currentColor" stroke="none" />
  </Icon>
)

export const EraseIcon = () => (
  <Icon>
    <rect
      x="4"
      y="6.8"
      width="12"
      height="6"
      rx="1.4"
      transform="rotate(-40 10 9.6)"
    />
    <path d="M2.8 18h14.4" />
  </Icon>
)

export const FinishIcon = () => (
  <Icon>
    <path d="m2 10.8 3.8 3.8 7.4-8.6M10 14l.6.6L18 6" />
  </Icon>
)

export const HintIcon = () => (
  <Icon>
    <circle cx="10" cy="7.2" r="4.8" />
    <path d="M7.6 14.4h4.8M8.6 17.4h2.8" />
  </Icon>
)
