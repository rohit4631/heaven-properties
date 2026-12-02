import React from 'react'
import Link from 'next/link'

interface LogoProps {
  variant?: 'dark' | 'light'
  className?: string
  showText?: boolean
}

export function Logo({ variant = 'dark', className = '', showText = true }: LogoProps) {
  const isLight = variant === 'light'
  const primaryColor = isLight ? '#FFFFFF' : '#111111'
  const secondaryColor = isLight ? '#CCCCCC' : '#444444'
  const crossbarBg = isLight ? '#111111' : '#FFFFFF'

  return (
    <Link href="/" className={`inline-flex items-center gap-3 group select-none ${className}`}>
      <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 transition-transform duration-200 group-hover:scale-[1.02]">
        <svg viewBox="0 0 60 60" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Hexagonal Geometric Crest */}
          <path
            d="M 30 3 L 55 17 L 55 43 L 30 57 L 5 43 L 5 17 Z"
            fill="none"
            stroke={primaryColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Left Tower */}
          <path
            d="M 18 42 L 18 24 L 25 19 L 25 42"
            fill={secondaryColor}
            stroke={primaryColor}
            strokeWidth="1"
          />

          {/* Central Penthouse Tower */}
          <path
            d="M 26 42 L 26 14 L 30 10 L 34 14 L 34 42"
            fill={primaryColor}
          />

          {/* Right Tower */}
          <path
            d="M 35 42 L 35 19 L 42 24 L 42 42"
            fill={secondaryColor}
            stroke={primaryColor}
            strokeWidth="1"
          />

          {/* Horizon Bar forming 'H' */}
          <rect x="18" y="27" width="24" height="2.5" fill={crossbarBg} rx="0.5" />
          <line x1="18" y1="28.5" x2="42" y2="28.5" stroke={primaryColor} strokeWidth="0.8" />

          {/* Crown Apex Gem */}
          <polygon
            points="30,4 31.5,6.5 34,6.5 32,8 32.8,10.5 30,9 27.2,10.5 28,8 26,6.5 28.5,6.5"
            fill={primaryColor}
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col justify-center">
          <span
            className={`text-[19px] sm:text-[21px] font-extrabold tracking-[0.18em] font-sans leading-none ${
              isLight ? 'text-white' : 'text-primary'
            }`}
          >
            HEVAN
          </span>
          <span
            className={`text-[9px] sm:text-[9.5px] font-semibold tracking-[0.35em] uppercase mt-1 leading-none ${
              isLight ? 'text-gray-300' : 'text-muted'
            }`}
          >
            PROPERTY
          </span>
        </div>
      )}
    </Link>
  )
}
