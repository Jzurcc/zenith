import { useId } from 'react'

export type LogoPaletteVariant =
  | 'lagoon-coral'
  | 'clinical-teal'
  | 'zenith-blue'
  | 'navy-coral'

interface ZenithLogoProps {
  variant?: LogoPaletteVariant
  className?: string
  title?: string
}

const CUTOUT_PATH =
  'M0 384 C118 378, 212 302, 280 158 L358 266 L388 242 L472 358 L386 274 L355 300 L280 202 C268 232, 266 266, 278 294 L248 326 L272 382 Q276 392, 268 402 C226 452, 186 502, 176 560 L0 560 Z'

const MOUNTAIN_CORE_PATH =
  'M280 202 L355 300 L386 274 L472 358 L560 440 L560 560 L176 560 C186 502, 226 452, 268 402 Q276 392, 272 382 L248 326 L278 294 C266 266, 268 232, 280 202 Z'

export const ZenithLogo = ({
  variant = 'lagoon-coral',
  className = 'h-7 w-7',
  title = 'Zenith',
}: ZenithLogoProps) => {
  const uid = useId().replace(/:/g, '')
  const maskId = `zenith-mask-${uid}`
  const clipId = `zenith-clip-${uid}`
  const gradId = `zenith-grad-${uid}`

  if (variant === 'lagoon-coral') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 560 560"
        fill="none"
        role="img"
        aria-label={title}
        className={className}
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2="560"
            y2="560"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0891B2" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x="176" y="0" width="208" height="560" rx="14" />
            <rect x="0" y="176" width="560" height="208" rx="14" />
          </clipPath>
          <mask id={maskId}>
            <rect width="560" height="560" fill="white" />
            <path d={CUTOUT_PATH} fill="black" />
          </mask>
        </defs>
        <g mask={`url(#${maskId})`} clipPath={`url(#${clipId})`}>
          <rect width="560" height="560" fill={`url(#${gradId})`} />
          <path d={MOUNTAIN_CORE_PATH} fill="#F97316" />
        </g>
      </svg>
    )
  }

  const palette = {
    'clinical-teal': { cross: '#0F766E', peak: '#0F766E', duotone: false },
    'zenith-blue': { cross: '#005EFB', peak: '#005EFB', duotone: false },
    'navy-coral': { cross: '#102A3F', peak: '#F97316', duotone: true },
  }[variant]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 560 560"
      fill="none"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="176" y="0" width="208" height="560" rx="14" />
          <rect x="0" y="176" width="560" height="208" rx="14" />
        </clipPath>
        <mask id={maskId}>
          <rect width="560" height="560" fill="white" />
          <path d={CUTOUT_PATH} fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} clipPath={`url(#${clipId})`}>
        <rect width="560" height="560" fill={palette.cross} />
        {palette.duotone && <path d={MOUNTAIN_CORE_PATH} fill={palette.peak} />}
      </g>
    </svg>
  )
}
