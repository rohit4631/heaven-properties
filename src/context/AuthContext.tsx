'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export interface User {
  id: string
  phone: string
  fullName?: string | null
  email?: string | null
  role: string
  city?: string | null
  preferredLocation?: string | null
  avatar?: string | null
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isModalOpen: boolean
  modalReason: string
  openAuthModal: (reason?: string, onSuccess?: () => void) => void
  closeAuthModal: () => void
  onSuccessCallback?: () => void
  loginWithOtp: (userData: User) => void
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalReason, setModalReason] = useState('Log in or sign up with mobile OTP')
  const [onSuccessCallback, setOnSuccessCallback] = useState<(() => void) | undefined>(undefined)

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          setUser(data.user)
          localStorage.setItem('hevan_user', JSON.stringify(data.user))
        } else {
          setUser(null)
          localStorage.removeItem('hevan_user')
        }
      } else {
        setUser(null)
      }
    } catch (e) {
      console.error('Failed to fetch current user', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Check cached user first for instant UI response
    const cached = localStorage.getItem('hevan_user')
    if (cached) {
      try {
        setUser(JSON.parse(cached))
      } catch (e) {}
    }
    fetchCurrentUser()
  }, [])

  const openAuthModal = (reason = 'Log in or sign up with mobile OTP', onSuccess?: () => void) => {
    setModalReason(reason)
    if (onSuccess) {
      setOnSuccessCallback(() => onSuccess)
    } else {
      setOnSuccessCallback(undefined)
    }
    setIsModalOpen(true)
  }

  const closeAuthModal = () => {
    setIsModalOpen(false)
    setOnSuccessCallback(undefined)
  }

  const loginWithOtp = (userData: User) => {
    setUser(userData)
    localStorage.setItem('hevan_user', JSON.stringify(userData))
    setIsModalOpen(false)
    if (onSuccessCallback) {
      onSuccessCallback()
      setOnSuccessCallback(undefined)
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      localStorage.removeItem('hevan_user')
      window.location.reload()
    } catch (e) {
      console.error('Logout error', e)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isModalOpen,
        modalReason,
        openAuthModal,
        closeAuthModal,
        onSuccessCallback,
        loginWithOtp,
        logout,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
