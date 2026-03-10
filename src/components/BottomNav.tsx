import React from 'react'
import { Page } from '../types'

interface NavItem {
  page: Page
  label: string
  icon: string
  activeColor: string
}

const NAV_ITEMS: NavItem[] = [
  { page: 'colors',    label: 'Colors',    icon: '◈', activeColor: 'var(--gold)' },
  { page: 'outfit',   label: 'Preview',   icon: '◉', activeColor: 'var(--gold)' },
  { page: 'scanner',  label: 'Scanner',   icon: '◎', activeColor: 'var(--sage)' },
  { page: 'bluetooth',label: 'Bluetooth', icon: '⊕', activeColor: 'var(--lavender)' },
  { page: 'wardrobe', label: 'Wardrobe',  icon: '♦', activeColor: 'var(--rose)' },
]

interface Props {
  current: Page
  onChange: (p: Page) => void
}

export function BottomNav({ current, onChange }: Props) {
  return (
    <nav className="nav-bar">
      <div style={{
        height: 'var(--nav-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 8px',
      }}>
        {NAV_ITEMS.map(item => {
          const active = current === item.page
          return (
            <button
              key={item.page}
              onClick={() => onChange(item.page)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                minWidth: 56, transition: 'all 0.2s',
                opacity: active ? 1 : 0.5,
              }}
            >
              <div style={{ position: 'relative' }}>
                <span style={{
                  fontSize: 20,
                  color: active ? item.activeColor : 'var(--text-muted)',
                  display: 'block', lineHeight: 1,
                  transition: 'color 0.2s',
                  filter: active ? `drop-shadow(0 0 6px ${item.activeColor}99)` : 'none',
                }}>
                  {item.icon}
                </span>
                {active && (
                  <div style={{
                    position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
                    width: 4, height: 4, borderRadius: '50%',
                    background: item.activeColor,
                    boxShadow: `0 0 8px ${item.activeColor}`,
                  }} />
                )}
              </div>
              <span style={{
                fontSize: 10, letterSpacing: '0.04em',
                color: active ? item.activeColor : 'var(--text-muted)',
                fontWeight: active ? 500 : 400, transition: 'color 0.2s',
                marginTop: 4,
              }}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
