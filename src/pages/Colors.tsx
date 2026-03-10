import React, { useEffect, useState } from 'react'
import { Heart, Copy, Trash2, Plus, Sparkles } from 'lucide-react'
import { ColorPalette } from '../types'
import { AppStore } from '../hooks/useAppStore'
import { generatePaletteForSkinTone, isGeminiConfigured } from '../lib/gemini'

interface Props { store: AppStore }

function PaletteCard({ palette, onToggleSave, onRemove }: {
  palette: ColorPalette
  onToggleSave: () => void
  onRemove: () => void
}) {
  const [copied, setCopied] = useState<string | null>(null)

  const copyColor = (hex: string) => {
    navigator.clipboard.writeText(hex).catch(() => {})
    setCopied(hex)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="glass glass-hover" style={{
      borderRadius: 'var(--radius-lg)',
      padding: '18px',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 400, letterSpacing: '0.01em' }}>
            {palette.name}
          </p>
          {palette.source && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {palette.source === 'ai' ? '✦ AI Generated' : palette.source === 'scan' ? '◎ Scanned' : '⊕ Bluetooth'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onToggleSave}
            style={{
              width: 34, height: 34, borderRadius: '50%',
              background: palette.saved ? 'rgba(212,120,122,0.15)' : 'var(--bg-card)',
              border: `1px solid ${palette.saved ? 'rgba(212,120,122,0.3)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              color: palette.saved ? '#d4787a' : 'var(--text-muted)',
            }}
          >
            <Heart size={14} fill={palette.saved ? '#d4787a' : 'none'} />
          </button>
          <button
            onClick={onRemove}
            style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s', color: 'var(--text-muted)',
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Color blocks */}
      <div style={{ display: 'flex', gap: 6, borderRadius: 12, overflow: 'hidden' }}>
        {palette.colors.map((color, i) => (
          <button
            key={i}
            className="swatch"
            data-hex={color}
            onClick={() => copyColor(color)}
            title={copied === color ? 'Copied!' : `Click to copy ${color}`}
            style={{
              flex: 1, height: 64,
              background: color,
              borderRadius: 10,
              border: copied === color ? '2px solid white' : '1px solid rgba(255,255,255,0.1)',
              cursor: 'pointer',
              transition: 'transform 0.15s',
              position: 'relative',
            }}
          >
            {copied === color && (
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,0,0,0.4)', borderRadius: 8,
                fontSize: 10, color: 'white', fontFamily: 'var(--font-body)',
              }}>✓</div>
            )}
          </button>
        ))}
      </div>

      {/* Hex codes */}
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        {palette.colors.map((color, i) => (
          <span key={i} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.02em' }}>
            {color.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  )
}

export function ColorsPage({ store }: Props) {
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<'all' | 'saved'>('all')

  const loadAIPalettes = async () => {
    if (loading) return
    setLoading(true)
    try {
      const newPalettes = await generatePaletteForSkinTone(store.profile.skinTone)
      newPalettes.forEach(p => store.addPalette(p as ColorPalette))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (store.palettes.length === 0) {
      loadAIPalettes()
    }
  }, [])

  const shown = filter === 'saved'
    ? store.palettes.filter(p => p.saved)
    : store.palettes

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header" style={{ paddingBottom: 16 }}>
        <div className="orb" style={{ width: 200, height: 200, background: 'radial-gradient(circle, rgba(201,169,110,0.15), transparent)', top: -80, right: -40, opacity: 0.6 }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              ✦ Personalized
            </span>
            <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
              My Colors
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Curated for your {store.profile.skinTone} skin tone
            </p>
          </div>
          <button
            onClick={loadAIPalettes}
            disabled={loading}
            style={{
              width: 42, height: 42, borderRadius: '50%',
              background: 'var(--gold-dim)',
              border: '1px solid rgba(201,169,110,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--gold)', transition: 'all 0.2s',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            <Sparkles size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          {(['all', 'saved'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`chip ${filter === f ? 'active' : ''}`}
              style={{ cursor: 'pointer' }}
            >
              {f === 'all' ? `All (${store.palettes.length})` : `♥ Saved (${store.palettes.filter(p => p.saved).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="page-content scroll-area">
        {loading && shown.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton" style={{ height: 130, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        )}

        {!loading && shown.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🎨</div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 8 }}>
              {filter === 'saved' ? 'No saved palettes yet' : 'No palettes yet'}
            </p>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>
              {filter === 'saved' ? 'Heart palettes you love to save them here' : 'Generate AI palettes tailored for you'}
            </p>
            {filter === 'all' && (
              <button className="btn-gold" onClick={loadAIPalettes}>
                Generate Palettes
              </button>
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {shown.map(palette => (
            <PaletteCard
              key={palette.id}
              palette={palette}
              onToggleSave={() => store.toggleSavePalette(palette.id)}
              onRemove={() => store.removePalette(palette.id)}
            />
          ))}
        </div>

        {shown.length > 0 && !loading && (
          <button
            className="glass glass-hover"
            onClick={loadAIPalettes}
            style={{
              width: '100%', marginTop: 14, padding: '16px',
              borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)',
              color: 'var(--text-secondary)', fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              cursor: 'pointer', background: 'transparent',
            }}
          >
            <Plus size={16} /> Generate More Palettes
          </button>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
