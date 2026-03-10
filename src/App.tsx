import React, { useEffect } from 'react'
import { useAppStore } from './hooks/useAppStore'
import { OnboardingPage, SetupPage } from './pages/Onboarding'
import { ColorsPage } from './pages/Colors'
import { ScannerPage } from './pages/Scanner'
import { BluetoothPage } from './pages/Bluetooth'
import { WardrobePage } from './pages/Wardrobe'
import { OutfitPage } from './pages/Outfit'
import { SettingsPage } from './pages/Settings'
import { BottomNav } from './components/BottomNav'
import { Page } from './types'

const MAIN_PAGES: Page[] = ['colors', 'outfit', 'scanner', 'bluetooth', 'wardrobe', 'settings']

export default function App() {
  const store = useAppStore()

  // Background mesh gradient
  const bgStyle: React.CSSProperties = {
    position: 'fixed', inset: 0, zIndex: -1,
    background: `
      radial-gradient(ellipse 80% 60% at 20% 20%, rgba(201,169,110,0.06) 0%, transparent 50%),
      radial-gradient(ellipse 60% 80% at 80% 80%, rgba(155,142,196,0.05) 0%, transparent 50%),
      radial-gradient(ellipse 100% 100% at 50% 50%, #0e0e1a 0%, #080810 100%)
    `,
  }

  const isMainPage = MAIN_PAGES.includes(store.page)
  const showNav = isMainPage

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      <div style={bgStyle} />

      {/* Page content */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* Noise texture overlay */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.025,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }} />

        {/* Pages */}
        <div style={{ height: '100%', position: 'relative', zIndex: 1 }}>
          {store.page === 'onboarding' && <OnboardingPage store={store} />}
          {store.page === 'setup' && <SetupPage store={store} />}
          {store.page === 'colors' && <ColorsPage store={store} />}
          {store.page === 'outfit' && <OutfitPage store={store} />}
          {store.page === 'scanner' && <ScannerPage store={store} />}
          {store.page === 'bluetooth' && <BluetoothPage store={store} />}
          {store.page === 'wardrobe' && <WardrobePage store={store} />}
          {store.page === 'settings' && <SettingsPage store={store} />}
        </div>
      </div>

      {/* Bottom Nav */}
      {showNav && (
        <BottomNav
          current={store.page}
          onChange={store.setPage}
        />
      )}

      {/* Settings gear - shown on main pages */}
      {isMainPage && store.page !== 'settings' && (
        <button
          onClick={() => store.setPage('settings')}
          style={{
            position: 'fixed', top: 16, right: 16, zIndex: 50,
            width: 38, height: 38, borderRadius: '50%',
            background: 'rgba(8,8,16,0.7)',
            border: '1px solid var(--border)',
            backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16,
            transition: 'all 0.2s',
          }}
        >
          ⚙
        </button>
      )}
    </div>
  )
}
