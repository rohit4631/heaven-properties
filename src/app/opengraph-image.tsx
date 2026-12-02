import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Hevan Property | Luxury Real Estate & Management Platform'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#111111',
          color: '#FFFFFF',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: '#FFFFFF',
              color: '#111111',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 900,
            }}
          >
            H
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '3px' }}>
              HEVAN PROPERTY
            </span>
            <span style={{ fontSize: '14px', color: '#A3A3A3', letterSpacing: '2px', marginTop: '2px' }}>
              CURATED ARCHITECTURAL LIVING
            </span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '920px' }}>
          <div style={{ fontSize: '60px', fontWeight: 800, lineHeight: 1.12 }}>
            Find a Place You&apos;ll Love to Call Home.
          </div>
          <div style={{ fontSize: '24px', color: '#CCCCCC', lineHeight: 1.4 }}>
            Curated luxury apartments, penthouses, bespoke villas, and Grade-A commercial spaces across India.
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #333333',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#AAAAAA',
          }}
        >
          <span>Verified Listings • Private Advisory • Instant Site Visits</span>
          <span style={{ color: '#FFFFFF', fontWeight: 700 }}>heaven-propertiy.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
