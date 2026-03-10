import React, { useState, useRef } from 'react'
import { Camera, Upload, RefreshCw, Sparkles, BookmarkPlus } from 'lucide-react'
import { extractColorsFromImage } from '../lib/gemini'
import { AppStore } from '../hooks/useAppStore'
import { ColorPalette } from '../types'

interface Props { store: AppStore }

export function ScannerPage({ store }: Props) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<{
    dominantColor: string
    palette: string[]
    suggestions: string[]
    fabricType: string
  } | null>(null)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    setImageUrl(URL.createObjectURL(f))
    setResult(null)
    setSaved(false)
  }

  const scanFabric = async () => {
    if (!file) return
    setScanning(true)
    try {
      const res = await extractColorsFromImage(file)
      setResult(res)
    } catch (e) {
      console.error(e)
    } finally {
      setScanning(false)
    }
  }

  const savePalette = () => {
    if (!result) return
    const palette: ColorPalette = {
      id: `scan-${Date.now()}`,
      name: result.fabricType || 'Scanned Fabric',
      colors: result.palette,
      saved: true,
      source: 'scan',
      fabricType: result.fabricType,
    }
    store.addPalette(palette)
    setSaved(true)
  }

  const reset = () => {
    setImageUrl(null)
    setFile(null)
    setResult(null)
    setSaved(false)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="orb" style={{ width: 180, height: 180, background: 'radial-gradient(circle, rgba(138,171,154,0.2), transparent)', top: -60, right: -40 }} />
        <span style={{ fontSize: 11, color: 'var(--sage)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
          ◎ Fabric Intelligence
        </span>
        <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
          Color Scanner
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          Photograph any fabric to extract its color DNA
        </p>
      </div>

      <div className="page-content scroll-area">
        {/* Upload zone or image preview */}
        {!imageUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              className="upload-zone"
              onClick={() => fileRef.current?.click()}
              style={{ padding: '48px 24px', textAlign: 'center' }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>📷</div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 6 }}>
                Upload Fabric Image
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                JPG, PNG, HEIC supported
              </p>
            </div>

            <button
              className="glass glass-hover"
              onClick={() => cameraRef.current?.click()}
              style={{
                padding: '18px', borderRadius: 'var(--radius-lg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer',
                border: '1px solid var(--border)',
              }}
            >
              <Camera size={18} /> Use Camera
            </button>

            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Image preview */}
            <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
              <img src={imageUrl} alt="Fabric" style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }} />
              {result && (
                <div style={{
                  position: 'absolute', bottom: 12, left: 12,
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(8,8,16,0.8)', backdropFilter: 'blur(10px)',
                  borderRadius: 100, padding: '6px 12px 6px 8px',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: result.dominantColor, border: '2px solid rgba(255,255,255,0.3)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{result.fabricType}</span>
                </div>
              )}
              <button
                onClick={reset}
                style={{
                  position: 'absolute', top: 10, right: 10,
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'rgba(8,8,16,0.7)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-secondary)', cursor: 'pointer',
                }}
              >
                <RefreshCw size={13} />
              </button>
            </div>

            {/* Scan button */}
            {!result && (
              <button
                className="btn-gold"
                onClick={scanFabric}
                disabled={scanning}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }}
              >
                {scanning ? (
                  <><Sparkles size={16} className="animate-spin" /> Analyzing Fabric...</>
                ) : (
                  <><Sparkles size={16} /> Scan Fabric Colors</>
                )}
              </button>
            )}

            {/* Results */}
            {result && (
              <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Dominant color */}
                <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 14,
                    background: result.dominantColor,
                    border: '2px solid rgba(255,255,255,0.15)',
                    flexShrink: 0,
                    boxShadow: `0 8px 24px ${result.dominantColor}44`,
                  }} />
                  <div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Dominant Color</p>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 }}>{result.dominantColor.toUpperCase()}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{result.fabricType}</p>
                  </div>
                </div>

                {/* Generated palette */}
                <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>Generated Palette</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {result.palette.map((color, i) => (
                      <div key={i} style={{ flex: 1 }}>
                        <div
                          className="swatch"
                          data-hex={color}
                          style={{ height: 52, background: color, borderRadius: 10 }}
                          onClick={() => navigator.clipboard.writeText(color).catch(() => {})}
                        />
                        <p style={{ fontSize: 8, color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>{color}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Styling suggestions */}
                <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Styling Suggestions</p>
                  {result.suggestions.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: i < result.suggestions.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ color: 'var(--gold)', fontSize: 12, marginTop: 1 }}>✦</span>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s}</p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className={saved ? 'btn-ghost' : 'btn-gold'}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    onClick={savePalette}
                    disabled={saved}
                  >
                    <BookmarkPlus size={15} /> {saved ? 'Saved!' : 'Save Palette'}
                  </button>
                  <button className="btn-ghost" onClick={reset} style={{ flex: 1 }}>
                    Scan Another
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
