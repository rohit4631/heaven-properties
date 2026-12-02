'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

interface WishlistContextType {
  wishlistIds: string[]
  isWishlisted: (propertyId: string) => boolean
  toggleWishlist: (propertyId: string) => Promise<void>
  wishlistCount: number
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, openAuthModal } = useAuth()
  const [wishlistIds, setWishlistIds] = useState<string[]>([])

  // Load wishlist from local storage initially
  useEffect(() => {
    const local = localStorage.getItem('hevan_guest_wishlist')
    if (local) {
      try {
        setWishlistIds(JSON.parse(local))
      } catch (e) {}
    }
  }, [])

  // When user is authenticated, sync with database
  useEffect(() => {
    if (user) {
      const syncWithDb = async () => {
        try {
          // Send guest items to server to merge
          const guestItems = JSON.parse(localStorage.getItem('hevan_guest_wishlist') || '[]')
          const res = await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ syncGuestIds: guestItems }),
          })
          if (res.ok) {
            const data = await res.json()
            setWishlistIds(data.wishlistIds || [])
            localStorage.removeItem('hevan_guest_wishlist')
          }
        } catch (e) {
          console.error('Wishlist sync error', e)
        }
      }
      syncWithDb()
    }
  }, [user])

  const isWishlisted = (propertyId: string) => wishlistIds.includes(propertyId)

  const toggleWishlist = async (propertyId: string) => {
    const exists = wishlistIds.includes(propertyId)
    const nextIds = exists
      ? wishlistIds.filter((id) => id !== propertyId)
      : [...wishlistIds, propertyId]

    setWishlistIds(nextIds)

    if (user) {
      try {
        await fetch('/api/wishlist', {
          method: exists ? 'DELETE' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId }),
        })
      } catch (e) {
        console.error('Failed to update wishlist in db', e)
      }
    } else {
      // Guest mode: save locally, then prompt gentle notice to login to synchronize
      localStorage.setItem('hevan_guest_wishlist', JSON.stringify(nextIds))
      if (!exists && nextIds.length >= 2) {
        // Gentle prompt after adding
        openAuthModal('Log in to permanently save your wishlist across devices')
      }
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        isWishlisted,
        toggleWishlist,
        wishlistCount: wishlistIds.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
