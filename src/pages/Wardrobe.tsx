import React, { useState, useRef } from 'react'
import { Plus, Trash2, Sparkles } from 'lucide-react'
import { WardrobeItem, WardrobeCategory, WARDROBE_CATEGORIES } from '../types'
import { AppStore } from '../hooks/useAppStore'
import { extractColorsFromImage, generateOutfitSuggestions } from '../lib/gemini'

interface Props { store: AppStore }

export function WardrobePage({ store }: Props) {
  const [activeCategory, setActiveCategory] = useState<WardrobeCategory | 'all'>('all')
  const [uploading, setUploading] = useState(false)
  const [suggestions, setSuggestions] = useState<Array<{ name: string; description: string; items: string[] }> | null>(null)
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [selectedForUpload, setSelectedForUpload] = useState<WardrobeCategory>('tops')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (file: File) => {
    setUploading(true)
    try {
      const imageUrl = URL.createObjectURL(file)
      let colors = ['#c9a96e', '#f0e8d8', '#8b7355']
      try {
        const res = await extractColorsFromImage(file)
        colors = res.palette.slice(0, 3)
      } catch (e) {}

      const item: WardrobeItem = {
        id: `ward-${Date.now()}`,
        imageUrl,
        category: selectedForUpload,
        dominantColors: colors,
        createdAt: new Date().toISOString(),
      }
      store.addWardrobeItem(item)
    } finally {
      setUploading(false)
    }
  }

  const generateSuggestions = async () => {
    setLoadingSuggestions(true)
    try {
      const items = store.wardrobe.map(w => ({
        category: w.category,
        colors: w.dominantColors,
      }))
      const res = await generateOutfitSuggestions(items)
      setSuggestions(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  const shown = activeCategory === 'all'
    ? store.wardrobe
    : store.wardrobe.filter(w => w.category === activeCategory)

  return (
    <div className="page">
      <div className="page-header">
        <div className="orb" style={{ width: 180, height: 180, background: 'radial-gradient(circle, rgba(212,120,122,0.15), transparent)', top: -60, left: -40 }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 11, color: 'var(--rose)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              ♥ Your Collection
            </span>
            <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
              Wardrobe
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {store.wardrobe.length} item{store.wardrobe.length !== 1 ? 's' : ''} in your collection
            </p>
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              width: 42, height: 42, borderRadius: '50%',
              background: 'var(--gold-dim)', border: '1px solid rgba(201,169,110,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--gold)', cursor: 'pointer',
            }}
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', gap: 6, marginTop: 14, overflowX: 'auto', paddingBottom: 4 }}>
          <button
            onClick={() => setActiveCategory('all')}
            className={`chip ${activeCategory === 'all' ? 'active' : ''}`}
            style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            All ({store.wardrobe.length})
          </button>
          {WARDROBE_CATEGORIES.map(cat => {
            const count = store.wardrobe.filter(w => w.category === cat.key).length
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`chip ${activeCategory === cat.key ? 'active' : ''}`}
                style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {cat.emoji} {cat.label} {count > 0 && `(${count})`}
              </button>
            )
          })}
        </div>
      </div>

      <div className="page-content scroll-area">
        {/* Upload area */}
        <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: 14 }}>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            Add to Wardrobe
          </p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              value={selectedForUpload}
              onChange={e => setSelectedForUpload(e.target.value as WardrobeCategory)}
              style={{ flex: 1, padding: '10px 12px', fontSize: 13, borderRadius: 'var(--radius-sm)' }}
            >
              {WARDROBE_CATEGORIES.map(c => (
                <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>
              ))}
            </select>
            <button
              className="btn-gold"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              style={{ padding: '10px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {uploading ? '...' : <><Plus size={14} /> Upload</>}
            </button>
          </div>
        </div>

        {/* Wardrobe grid */}
        {shown.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👗</div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 8 }}>
              {activeCategory === 'all' ? 'Your wardrobe is empty' : `No ${activeCategory} yet`}
            </p>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>
              Upload photos of your clothing to build your digital wardrobe
            </p>
            <button className="btn-gold" onClick={() => fileRef.current?.click()}>
              Upload First Item
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {shown.map(item => (
              <div
                key={item.id}
                className="glass"
                style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', position: 'relative' }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.category}
                  style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '10px' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.03em', textTransform: 'capitalize' }}>
                    {WARDROBE_CATEGORIES.find(c => c.key === item.category)?.emoji} {item.category}
                  </p>
                  <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                    {item.dominantColors.map((c, i) => (
                      <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: '1px solid rgba(255,255,255,0.15)' }} />
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => store.removeWardrobeItem(item.id)}
                  style={{
                    position: 'absolute', top: 8, right: 8,
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'rgba(8,8,16,0.7)', border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--text-muted)', cursor: 'pointer',
                  }}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* AI Outfit Suggestions */}
        {store.wardrobe.length >= 2 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400 }}>AI Outfit Ideas</p>
              <button
                onClick={generateSuggestions}
                disabled={loadingSuggestions}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'var(--gold-dim)', border: '1px solid rgba(201,169,110,0.3)',
                  color: 'var(--gold)', borderRadius: 100, padding: '7px 14px', fontSize: 12,
                  cursor: 'pointer', fontFamily: 'var(--font-body)',
                }}
              >
                <Sparkles size={13} className={loadingSuggestions ? 'animate-spin' : ''} />
                {loadingSuggestions ? 'Thinking...' : 'Generate'}
              </button>
            </div>

            {suggestions && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {suggestions.map((s, i) => (
                  <div key={i} className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '14px' }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 400, marginBottom: 4 }}>{s.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.description}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {s.items.map((item, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ color: 'var(--gold)', fontSize: 10 }}>✦</span>
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} />

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
