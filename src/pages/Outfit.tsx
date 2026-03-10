import React, { useState, useRef } from 'react'
import { Upload, Sparkles, Heart, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import { generateOutfitPreview } from '../lib/gemini'
import { AppStore } from '../hooks/useAppStore'
import { OutfitPreview } from '../types'

interface Props { store: AppStore }

export function OutfitPage({ store }: Props) {
  const [bodyUrl, setBodyUrl] = useState<string | null>(null)
  const [bodyFile, setBodyFile] = useState<File | null>(null)
  const [clothingUrl, setClothingUrl] = useState<string | null>(null)
  const [clothingFile, setClothingFile] = useState<File | null>(null)
  const [generating, setGenerating] = useState(false)
  const [aiDescription, setAiDescription] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [comparing, setComparing] = useState(false)
  const [savedView, setSavedView] = useState(false)
  const bodyRef = useRef<HTMLInputElement>(null)
  const clothingRef = useRef<HTMLInputElement>(null)

  const generatePreview = async () => {
    if (!bodyFile || !clothingFile) return
    setGenerating(true)
    try {
      const desc = await generateOutfitPreview(bodyFile, clothingFile)
      setAiDescription(desc)
    } catch (e) {
      setAiDescription('Unable to generate preview. Please check your API key.')
    } finally {
      setGenerating(false)
    }
  }

  const saveOutfit = () => {
    if (!bodyUrl || !clothingUrl) return
    const outfit: OutfitPreview = {
      id: `outfit-${Date.now()}`,
      bodyImageUrl: bodyUrl,
      clothingImageUrl: clothingUrl,
      saved: true,
      createdAt: new Date().toISOString(),
    }
    store.addOutfit(outfit)
    setSavedId(outfit.id)
  }

  const reset = () => {
    setBodyUrl(null); setBodyFile(null)
    setClothingUrl(null); setClothingFile(null)
    setAiDescription(null); setSavedId(null)
  }

  if (savedView) {
    return (
      <div className="page">
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setSavedView(false)} style={{ background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', padding: 0 }}>
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400 }}>Saved Outfits</h1>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{store.outfits.length} previews saved</p>
            </div>
          </div>
        </div>
        <div className="page-content scroll-area">
          {store.outfits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🪞</div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 8 }}>No saved outfits yet</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Create and save outfit previews to see them here</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {store.outfits.map(o => (
                <div key={o.id} className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', height: 160 }}>
                    <img src={o.bodyImageUrl} alt="Body" style={{ width: '50%', objectFit: 'cover' }} />
                    <img src={o.clothingImageUrl} alt="Clothing" style={{ width: '50%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                    <button
                      onClick={() => store.toggleSaveOutfit(o.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: o.saved ? '#d4787a' : 'var(--text-muted)' }}
                    >
                      <Heart size={16} fill={o.saved ? '#d4787a' : 'none'} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="orb" style={{ width: 200, height: 200, background: 'radial-gradient(circle, rgba(201,169,110,0.15), transparent)', top: -80, left: -40 }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              ✦ Virtual Fitting Room
            </span>
            <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
              Outfit Preview
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              AI-powered style visualization
            </p>
          </div>
          <button
            onClick={() => setSavedView(true)}
            style={{
              fontSize: 11, color: 'var(--text-secondary)',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 100, padding: '7px 12px', cursor: 'pointer',
              fontFamily: 'var(--font-body)',
            }}
          >
            Saved ({store.outfits.length})
          </button>
        </div>
      </div>

      <div className="page-content scroll-area">
        {/* Upload row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          {/* Body image */}
          <div>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Body Photo</p>
            <div
              onClick={() => bodyRef.current?.click()}
              style={{
                height: 200, borderRadius: 'var(--radius-md)',
                overflow: 'hidden', cursor: 'pointer',
                border: bodyUrl ? '1px solid var(--border)' : '2px dashed var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg-card)', position: 'relative', transition: 'border-color 0.2s',
              }}
            >
              {bodyUrl ? (
                <>
                  <img src={bodyUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)',
                  }} />
                  <p style={{ position: 'absolute', bottom: 8, left: 8, fontSize: 10, color: 'rgba(255,255,255,0.7)' }}>Tap to change</p>
                </>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <Upload size={24} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upload Photo</p>
                </div>
              )}
            </div>
            <input ref={bodyRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => { if (e.target.files?.[0]) { setBodyFile(e.target.files[0]); setBodyUrl(URL.createObjectURL(e.target.files[0])); setAiDescription(null) }}} />
          </div>

          {/* Clothing image */}
          <div>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Clothing / Fabric</p>
            <div
              onClick={() => clothingRef.current?.click()}
              style={{
                height: 200, borderRadius: 'var(--radius-md)',
                overflow: 'hidden', cursor: 'pointer',
                border: clothingUrl ? '1px solid var(--border)' : '2px dashed var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg-card)', position: 'relative', transition: 'border-color 0.2s',
              }}
            >
              {clothingUrl ? (
                <>
                  <img src={clothingUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)' }} />
                  <p style={{ position: 'absolute', bottom: 8, left: 8, fontSize: 10, color: 'rgba(255,255,255,0.7)' }}>Tap to change</p>
                </>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <Upload size={24} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upload Fabric</p>
                </div>
              )}
            </div>
            <input ref={clothingRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => { if (e.target.files?.[0]) { setClothingFile(e.target.files[0]); setClothingUrl(URL.createObjectURL(e.target.files[0])); setAiDescription(null) }}} />
          </div>
        </div>

        {/* Action buttons */}
        {bodyUrl && clothingUrl && !aiDescription && (
          <button
            className="btn-gold"
            onClick={generatePreview}
            disabled={generating}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 }}
          >
            {generating ? (
              <><Sparkles size={16} className="animate-spin" /> Visualizing Outfit...</>
            ) : (
              <><Sparkles size={16} /> Generate AI Outfit Preview</>
            )}
          </button>
        )}

        {/* AI Description */}
        {aiDescription && (
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span style={{ color: 'var(--gold)' }}>✦</span>
                <p style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  AI Style Analysis
                </p>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 16 }}>
                {aiDescription}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className={savedId ? 'btn-ghost' : 'btn-gold'}
                onClick={saveOutfit}
                disabled={!!savedId}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Heart size={14} fill={savedId ? '#d4787a' : 'none'} />
                {savedId ? 'Saved!' : 'Save Outfit'}
              </button>
              <button
                className="btn-ghost"
                onClick={reset}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <RotateCcw size={14} /> Try Another
              </button>
            </div>
          </div>
        )}

        {/* Wardrobe quick-add section */}
        {store.wardrobe.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
              From Your Wardrobe
            </p>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {store.wardrobe.slice(0, 8).map(item => (
                <div
                  key={item.id}
                  onClick={() => {
                    setClothingUrl(item.imageUrl)
                    setClothingFile(null)
                    setAiDescription(null)
                  }}
                  style={{
                    width: 72, height: 72, borderRadius: 12,
                    overflow: 'hidden', flexShrink: 0, cursor: 'pointer',
                    border: clothingUrl === item.imageUrl ? '2px solid var(--gold)' : '1px solid var(--border)',
                    transition: 'border-color 0.2s',
                  }}
                >
                  <img src={item.imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
