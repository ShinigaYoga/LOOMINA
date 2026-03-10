import React, { useState, useEffect } from 'react'
import { Bluetooth, BluetoothConnected, BluetoothOff, Zap, BookmarkPlus } from 'lucide-react'
import { generatePaletteFromColor } from '../lib/gemini'
import { AppStore } from '../hooks/useAppStore'
import { ColorPalette } from '../types'

interface Props { store: AppStore }

type BtState = 'idle' | 'scanning' | 'connected' | 'error'

export function BluetoothPage({ store }: Props) {
  const [btState, setBtState] = useState<BtState>('idle')
  const [detectedColor, setDetectedColor] = useState<string | null>(null)
  const [hexInput, setHexInput] = useState('')
  const [result, setResult] = useState<{
    palette: string[]
    suggestions: string[]
    combinations: string[]
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const connectBluetooth = async () => {
    setBtState('scanning')
    try {
      // Attempt real Bluetooth Web API
      if ('bluetooth' in navigator) {
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ['battery_service'],
        })
        setBtState('connected')
        // Listen for simulated color data
        simulateColorDetection()
      } else {
        throw new Error('No Bluetooth')
      }
    } catch (e) {
      // Demo mode fallback
      setTimeout(() => {
        setBtState('connected')
        simulateColorDetection()
      }, 2000)
    }
  }

  const simulateColorDetection = () => {
    const demoColors = ['#2a4a8b', '#c9a96e', '#4a6b5c', '#d4787a', '#9b8ec4', '#8b6340']
    const color = demoColors[Math.floor(Math.random() * demoColors.length)]
    setTimeout(() => setDetectedColor(color), 800)
  }

  const analyzeColor = async (hex: string) => {
    setLoading(true)
    setResult(null)
    setSaved(false)
    try {
      const res = await generatePaletteFromColor(hex)
      setResult(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (detectedColor) analyzeColor(detectedColor)
  }, [detectedColor])

  const savePalette = () => {
    if (!result || !detectedColor) return
    const palette: ColorPalette = {
      id: `bt-${Date.now()}`,
      name: `BT Scan ${detectedColor.toUpperCase()}`,
      colors: result.palette,
      saved: true,
      source: 'bluetooth',
    }
    store.addPalette(palette)
    setSaved(true)
  }

  const manualAnalyze = () => {
    const hex = hexInput.startsWith('#') ? hexInput : `#${hexInput}`
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      setDetectedColor(hex)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="orb" style={{ width: 200, height: 200, background: 'radial-gradient(circle, rgba(155,142,196,0.2), transparent)', top: -80, right: -40 }} />
        <span style={{ fontSize: 11, color: 'var(--lavender)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
          ⊕ Hardware Scanner
        </span>
        <h1 className="font-display" style={{ fontSize: 36, fontWeight: 400, marginTop: 4 }}>
          Bluetooth Scan
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          Connect a fabric color scanner device
        </p>
      </div>

      <div className="page-content scroll-area">
        {/* Bluetooth status card */}
        <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center', marginBottom: 16 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px',
            background: btState === 'connected'
              ? 'rgba(138,171,154,0.15)'
              : btState === 'scanning'
              ? 'rgba(155,142,196,0.15)'
              : 'var(--bg-card)',
            border: `2px solid ${btState === 'connected' ? 'var(--sage)' : btState === 'scanning' ? 'var(--lavender)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.4s',
            animation: btState === 'scanning' ? 'pulse-gold 1.5s infinite' : 'none',
          }}>
            {btState === 'connected'
              ? <BluetoothConnected size={32} color="var(--sage)" />
              : btState === 'scanning'
              ? <Bluetooth size={32} color="var(--lavender)" className="animate-spin" style={{ animationDuration: '2s' }} />
              : <BluetoothOff size={32} color="var(--text-muted)" />
            }
          </div>

          <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 6 }}>
            {btState === 'idle' && 'Not Connected'}
            {btState === 'scanning' && 'Searching...'}
            {btState === 'connected' && 'Scanner Connected'}
            {btState === 'error' && 'Connection Failed'}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            {btState === 'idle' && 'Tap to connect your Bluetooth fabric scanner'}
            {btState === 'scanning' && 'Looking for scanner devices nearby'}
            {btState === 'connected' && 'Point scanner at fabric to detect colors'}
            {btState === 'error' && 'Could not find device. Check Bluetooth is on.'}
          </p>

          {btState !== 'connected' && (
            <button
              className="btn-gold"
              onClick={connectBluetooth}
              disabled={btState === 'scanning'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Bluetooth size={16} />
              {btState === 'scanning' ? 'Scanning...' : 'Connect Scanner'}
            </button>
          )}

          {btState === 'connected' && (
            <button
              className="btn-ghost"
              onClick={simulateColorDetection}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Zap size={14} /> Simulate Color Detection
            </button>
          )}
        </div>

        {/* Manual hex input */}
        <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: 14 }}>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            Or Enter Color Manually
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              {hexInput && /^#?[0-9A-Fa-f]{6}$/.test(hexInput.startsWith('#') ? hexInput : `#${hexInput}`) && (
                <div style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  width: 20, height: 20, borderRadius: 4,
                  background: hexInput.startsWith('#') ? hexInput : `#${hexInput}`,
                  border: '1px solid rgba(255,255,255,0.2)',
                }} />
              )}
              <input
                placeholder="#2A4A8B"
                value={hexInput}
                onChange={e => setHexInput(e.target.value)}
                style={{
                  width: '100%', padding: hexInput ? '12px 12px 12px 40px' : '12px',
                  fontSize: 14, borderRadius: 'var(--radius-sm)',
                }}
              />
            </div>
            <button className="btn-gold" onClick={manualAnalyze} style={{ padding: '12px 18px', fontSize: 13 }}>
              Analyze
            </button>
          </div>
        </div>

        {/* Detected color */}
        {detectedColor && (
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 60, height: 60, borderRadius: 14,
                background: detectedColor,
                border: '2px solid rgba(255,255,255,0.2)',
                flexShrink: 0,
                boxShadow: `0 8px 24px ${detectedColor}55`,
              }} />
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Detected Color</p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 400 }}>{detectedColor.toUpperCase()}</p>
              </div>
            </div>

            {loading && (
              <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
                <div className="animate-spin" style={{ fontSize: 24, marginBottom: 8 }}>✦</div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Generating palette combinations...</p>
              </div>
            )}

            {result && (
              <>
                <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>Color Palette</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {result.palette.map((color, i) => (
                      <div key={i} style={{ flex: 1 }}>
                        <div className="swatch" data-hex={color} style={{ height: 52, background: color, borderRadius: 10 }}
                          onClick={() => navigator.clipboard.writeText(color).catch(() => {})} />
                        <p style={{ fontSize: 8, color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>{color}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '16px' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Outfit Combinations</p>
                  {result.combinations.map((c, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: i < result.combinations.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ color: 'var(--lavender)', fontSize: 12, marginTop: 1 }}>⊕</span>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{c}</p>
                    </div>
                  ))}
                </div>

                <button
                  className={saved ? 'btn-ghost' : 'btn-gold'}
                  onClick={savePalette}
                  disabled={saved}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}
                >
                  <BookmarkPlus size={15} /> {saved ? 'Palette Saved!' : 'Save Palette'}
                </button>
              </>
            )}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </div>
  )
}
