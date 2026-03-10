import React, { useState } from 'react'
import { ChevronRight, Trash2, Moon, Sun, Info } from 'lucide-react'
import { AppStore } from '../hooks/useAppStore'
import { SkinTone, SKIN_TONE_COLORS } from '../types'

interface Props { store: AppStore }

export function SettingsPage({ store }: Props) {
  const [editingNickname, setEditingNickname] = useState(false)
  const [nickname, setNickname] = useState(store.profile.nickname)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const saveNickname = () => {
    store.setProfile({ ...store.profile, nickname: nickname || store.profile.nickname })
    setEditingNickname(false)
  }

  const setSkinTone = (tone: SkinTone) => {
    store.setProfile({ ...store.profile, skinTone: tone })
  }

  return (
    <div className="page">
      <div className="page-header" style={{ paddingBottom: 20 }}>
        <div className="orb" style={{ width: 150, height: 150, background: 'radial-gradient(circle, rgba(201,169,110,0.1), transparent)', top: -40, right: -20 }} />
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          ⚙ Preferences
        </span>
        <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
          Settings
        </h1>
      </div>

      <div className="page-content scroll-area">
        {/* Profile section */}
        <div style={{ marginBottom: 8 }}>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4 }}>
            Profile
          </p>
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            {/* Avatar / name */}
            <div style={{ padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid var(--border)' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: SKIN_TONE_COLORS[store.profile.skinTone].hex,
                border: '2px solid var(--gold)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>
                {store.profile.gender === 'female' ? '👩' : store.profile.gender === 'male' ? '👨' : '🧑'}
              </div>
              <div style={{ flex: 1 }}>
                {editingNickname ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={nickname}
                      onChange={e => setNickname(e.target.value)}
                      style={{ flex: 1, padding: '8px 12px', fontSize: 15, borderRadius: 'var(--radius-sm)' }}
                      autoFocus
                    />
                    <button className="btn-gold" style={{ padding: '8px 14px', fontSize: 13 }} onClick={saveNickname}>Save</button>
                  </div>
                ) : (
                  <>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400 }}>{store.profile.nickname}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {store.profile.gender === 'prefer-not' ? 'Fashion Enthusiast' : store.profile.gender} · {SKIN_TONE_COLORS[store.profile.skinTone].label} Skin Tone
                    </p>
                  </>
                )}
              </div>
              {!editingNickname && (
                <button
                  onClick={() => setEditingNickname(true)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </div>

            {/* Skin tone */}
            <div style={{ padding: '16px' }}>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>Change Skin Tone</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {(Object.entries(SKIN_TONE_COLORS) as [SkinTone, typeof SKIN_TONE_COLORS[SkinTone]][]).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => setSkinTone(key)}
                    title={val.label}
                    style={{
                      flex: 1, height: 32, borderRadius: 6,
                      background: val.hex,
                      border: store.profile.skinTone === key ? '2px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                      cursor: 'pointer',
                      transition: 'border 0.2s',
                      boxShadow: store.profile.skinTone === key ? '0 0 12px rgba(201,169,110,0.4)' : 'none',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* App section */}
        <div style={{ marginTop: 20, marginBottom: 8 }}>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4 }}>
            App
          </p>
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {store.profile.darkMode ? <Moon size={16} color="var(--lavender)" /> : <Sun size={16} color="var(--gold)" />}
                <p style={{ fontSize: 14 }}>Dark Mode</p>
              </div>
              <button
                onClick={() => store.setProfile({ ...store.profile, darkMode: !store.profile.darkMode })}
                style={{
                  width: 44, height: 24, borderRadius: 100,
                  background: store.profile.darkMode ? 'var(--gold)' : 'var(--border)',
                  border: 'none', cursor: 'pointer', position: 'relative',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{
                  position: 'absolute', top: 3, left: store.profile.darkMode ? 22 : 3,
                  width: 18, height: 18, borderRadius: '50%',
                  background: store.profile.darkMode ? '#0a0a0f' : 'white',
                  transition: 'left 0.2s',
                }} />
              </button>
            </div>

            <div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: 14, marginBottom: 2 }}>Wardrobe Items</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{store.wardrobe.length} clothing items stored</p>
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{store.wardrobe.length}</span>
            </div>
          </div>
        </div>

        {/* Data section */}
        <div style={{ marginTop: 20, marginBottom: 8 }}>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4 }}>
            Data
          </p>
          <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <button
              onClick={() => setShowClearConfirm(true)}
              style={{
                width: '100%', padding: '16px', background: 'none', border: 'none',
                display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <Trash2 size={16} color="var(--rose)" />
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: 14, color: 'var(--rose)', fontFamily: 'var(--font-body)' }}>Clear All Palettes</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{store.palettes.length} palettes saved</p>
              </div>
            </button>

            {showClearConfirm && (
              <div style={{ padding: '14px 16px', display: 'flex', gap: 10 }}>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>This will delete all saved palettes. Continue?</p>
                <button
                  onClick={() => { store.clearPalettes(); setShowClearConfirm(false) }}
                  style={{ background: 'rgba(212,120,122,0.15)', border: '1px solid rgba(212,120,122,0.3)', color: 'var(--rose)', borderRadius: 8, padding: '6px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)', whiteSpace: 'nowrap' }}
                >
                  Yes, Clear
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="btn-ghost"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* API info */}
        <div style={{ marginTop: 20 }}>
          <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Info size={15} color="var(--text-muted)" style={{ marginTop: 1, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Configure API Keys</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  Add <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>VITE_GOOGLE_API_KEY</code> and <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>VITE_SUPABASE_URL</code> to your <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>.env</code> file to enable full AI features. See <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>.env.example</code> for reference.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* App info */}
        <div style={{ marginTop: 32, textAlign: 'center', paddingBottom: 8 }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 300 }}>
            Fabr<span className="gradient-text" style={{ fontStyle: 'italic' }}>IQ</span>
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, letterSpacing: '0.05em' }}>
            Version 1.0.0 · The Style That Feels Like You
          </p>
        </div>

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
