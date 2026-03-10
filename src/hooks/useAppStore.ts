import { useState, useEffect, useCallback } from 'react'
import { UserProfile, ColorPalette, WardrobeItem, OutfitPreview, Page, SkinTone } from '../types'

const STORAGE_KEYS = {
  profile: 'fabriq_profile',
  palettes: 'fabriq_palettes',
  wardrobe: 'fabriq_wardrobe',
  outfits: 'fabriq_outfits',
  onboarded: 'fabriq_onboarded',
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

export function useAppStore() {
  const [page, setPage] = useState<Page>(() =>
    localStorage.getItem(STORAGE_KEYS.onboarded) ? 'colors' : 'onboarding'
  )

  const [profile, setProfileState] = useState<UserProfile>(() =>
    load(STORAGE_KEYS.profile, {
      nickname: '',
      gender: 'prefer-not' as const,
      skinTone: 'medium' as SkinTone,
      darkMode: true,
    })
  )

  const [palettes, setPalettesState] = useState<ColorPalette[]>(() =>
    load(STORAGE_KEYS.palettes, [])
  )

  const [wardrobe, setWardrobeState] = useState<WardrobeItem[]>(() =>
    load(STORAGE_KEYS.wardrobe, [])
  )

  const [outfits, setOutfitsState] = useState<OutfitPreview[]>(() =>
    load(STORAGE_KEYS.outfits, [])
  )

  const setProfile = useCallback((p: UserProfile) => {
    setProfileState(p)
    save(STORAGE_KEYS.profile, p)
  }, [])

  const completeOnboarding = useCallback((p: UserProfile) => {
    setProfileState(p)
    save(STORAGE_KEYS.profile, p)
    localStorage.setItem(STORAGE_KEYS.onboarded, 'true')
    setPage('colors')
  }, [])

  const addPalette = useCallback((palette: ColorPalette) => {
    setPalettesState(prev => {
      const next = [palette, ...prev]
      save(STORAGE_KEYS.palettes, next)
      return next
    })
  }, [])

  const toggleSavePalette = useCallback((id: string) => {
    setPalettesState(prev => {
      const next = prev.map(p => p.id === id ? { ...p, saved: !p.saved } : p)
      save(STORAGE_KEYS.palettes, next)
      return next
    })
  }, [])

  const removePalette = useCallback((id: string) => {
    setPalettesState(prev => {
      const next = prev.filter(p => p.id !== id)
      save(STORAGE_KEYS.palettes, next)
      return next
    })
  }, [])

  const clearPalettes = useCallback(() => {
    setPalettesState([])
    save(STORAGE_KEYS.palettes, [])
  }, [])

  const addWardrobeItem = useCallback((item: WardrobeItem) => {
    setWardrobeState(prev => {
      const next = [item, ...prev]
      save(STORAGE_KEYS.wardrobe, next)
      return next
    })
  }, [])

  const removeWardrobeItem = useCallback((id: string) => {
    setWardrobeState(prev => {
      const next = prev.filter(w => w.id !== id)
      save(STORAGE_KEYS.wardrobe, next)
      return next
    })
  }, [])

  const addOutfit = useCallback((outfit: OutfitPreview) => {
    setOutfitsState(prev => {
      const next = [outfit, ...prev]
      save(STORAGE_KEYS.outfits, next)
      return next
    })
  }, [])

  const toggleSaveOutfit = useCallback((id: string) => {
    setOutfitsState(prev => {
      const next = prev.map(o => o.id === id ? { ...o, saved: !o.saved } : o)
      save(STORAGE_KEYS.outfits, next)
      return next
    })
  }, [])

  return {
    page, setPage,
    profile, setProfile, completeOnboarding,
    palettes, addPalette, toggleSavePalette, removePalette, clearPalettes,
    wardrobe, addWardrobeItem, removeWardrobeItem,
    outfits, addOutfit, toggleSaveOutfit,
  }
}

export type AppStore = ReturnType<typeof useAppStore>
