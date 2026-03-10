import React, { useState } from 'react'
import { UserProfile, SkinTone, SKIN_TONE_COLORS } from '../types'
import { AppStore } from '../hooks/useAppStore'

interface Props {
  store: AppStore
}

export function OnboardingPage({ store }: Props) {
  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 32px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Ambient orbs */}
      <div className="orb" style={{ width: 300, height: 300, background: 'radial-gradient(circle, rgba(201,169,110,0.3), transparent)', top: -80, right: -80 }} />
      <div className="orb" style={{ width: 250, height: 250, background: 'radial-gradient(circle, rgba(155,142,196,0.2), transparent)', bottom: 100, left: -60 }} />

      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
        {/* Logo mark */}
        <div className="animate-float" style={{
          width: 80, height: 80, margin: '0 auto 32px',
          background: 'linear-gradient(135deg, #c9a96e, #8b6340)',
          borderRadius: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 20px 60px rgba(201,169,110,0.4)',
          fontSize: 36,
        }}>
          ✦
        </div>

        <div className="badge" style={{ marginBottom: 20 }}>AI Fashion Intelligence</div>

        <h1 className="font-display" style={{ fontSize: 52, fontWeight: 300, lineHeight: 1.1, marginBottom: 12, letterSpacing: '-0.01em' }}>
          Fabr<span className="gradient-text" style={{ fontStyle: 'italic' }}>IQ</span>
        </h1>

        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 300, letterSpacing: '0.05em' }}>
          THE STYLE THAT FEELS LIKE YOU.
        </p>

        <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 260, margin: '0 auto 48px', lineHeight: 1.6 }}>
          Discover perfect fabric colors, visualize outfits, and build your personal style with AI.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 280, margin: '0 auto' }}>
          <button className="btn-gold" style={{ fontSize: 15 }} onClick={() => store.setPage('setup')}>
            Begin Your Style Journey
          </button>
          <button className="btn-ghost" onClick={() => store.setPage('setup')}>
            I already have an account
          </button>
        </div>

        <p style={{ marginTop: 32, fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
          POWERED BY GEMINI AI
        </p>
      </div>
    </div>
  )
}

// ---- Setup / Profile Page ----

export function SetupPage({ store }: Props) {
  const [step, setStep] = useState(0)
  const [nickname, setNickname] = useState('')
  const [gender, setGender] = useState<UserProfile['gender']>('prefer-not')
  const [skinTone, setSkinTone] = useState<SkinTone>('medium')

  const steps = [
    { title: 'What shall we call you?', subtitle: 'Your personal styling name' },
    { title: 'How do you identify?', subtitle: 'Helps us personalize your recommendations' },
    { title: 'Your skin tone', subtitle: 'We\'ll suggest the most flattering colors for you' },
  ]

  const handleComplete = () => {
    store.completeOnboarding({
      nickname: nickname || 'Stylist',
      gender,
      skinTone,
      darkMode: true,
    })
  }

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '48px 24px 32px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div className="orb" style={{ width: 200, height: 200, background: 'radial-gradient(circle, rgba(201,169,110,0.2), transparent)', top: -50, right: -50 }} />

      {/* Progress */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 40 }}>
        {steps.map((_, i) => (
          <div key={i} style={{
            height: 3, flex: 1,
            background: i <= step ? 'var(--gold)' : 'var(--border)',
            borderRadius: 2,
            transition: 'background 0.3s',
          }} />
        ))}
      </div>

      {/* Step indicator */}
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Step {step + 1} of {steps.length}
        </span>
      </div>

      <h2 className="font-display" style={{ fontSize: 34, fontWeight: 400, marginBottom: 8 }}>
        {steps[step].title}
      </h2>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 36, lineHeight: 1.5 }}>
        {steps[step].subtitle}
      </p>

      {/* Step 0: Nickname */}
      {step === 0 && (
        <div className="animate-fade-up">
          <input
            type="text"
            placeholder="Your nickname..."
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            style={{ width: '100%', padding: '16px 20px', fontSize: 18, borderRadius: 'var(--radius-md)' }}
            autoFocus
          />
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
            This is how FabrIQ will address you
          </p>
        </div>
      )}

      {/* Step 1: Gender */}
      {step === 1 && (
        <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(['female', 'male', 'non-binary', 'prefer-not'] as const).map(g => (
            <button
              key={g}
              onClick={() => setGender(g)}
              style={{
                padding: '16px 20px',
                borderRadius: 'var(--radius-md)',
                background: gender === g ? 'var(--gold-dim)' : 'var(--bg-card)',
                border: `1px solid ${gender === g ? 'rgba(201,169,110,0.4)' : 'var(--border)'}`,
                color: gender === g ? 'var(--gold)' : 'var(--text-primary)',
                fontSize: 15,
                fontFamily: 'var(--font-body)',
                textAlign: 'left',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 12,
              }}
            >
              <span style={{ fontSize: 20 }}>
                {g === 'female' ? '♀' : g === 'male' ? '♂' : g === 'non-binary' ? '⚧' : '·'}
              </span>
              <span>{{ female: 'Female', male: 'Male', 'non-binary': 'Non-binary', 'prefer-not': 'Prefer not to say' }[g]}</span>
              {gender === g && <span style={{ marginLeft: 'auto', color: 'var(--gold)' }}>✓</span>}
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Skin Tone */}
      {step === 2 && (
        <div className="animate-fade-up">
          {/* Avatar preview */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
            <div style={{
              width: 90, height: 90,
              borderRadius: '50%',
              background: SKIN_TONE_COLORS[skinTone].hex,
              border: '3px solid var(--gold)',
              boxShadow: `0 0 40px ${SKIN_TONE_COLORS[skinTone].hex}55`,
              transition: 'all 0.3s',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36,
            }}>
              {gender === 'female' ? '👩' : gender === 'male' ? '👨' : '🧑'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {(Object.entries(SKIN_TONE_COLORS) as [SkinTone, typeof SKIN_TONE_COLORS[SkinTone]][]).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setSkinTone(key)}
                style={{
                  padding: '14px 10px',
                  borderRadius: 'var(--radius-md)',
                  background: skinTone === key ? 'var(--gold-dim)' : 'var(--bg-card)',
                  border: `2px solid ${skinTone === key ? 'var(--gold)' : 'var(--border)'}`,
                  transition: 'all 0.2s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: val.hex,
                  border: `2px solid ${skinTone === key ? 'var(--gold)' : 'rgba(255,255,255,0.15)'}`,
                }} />
                <span style={{ fontSize: 11, color: skinTone === key ? 'var(--gold)' : 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                  {val.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div style={{ marginTop: 'auto', paddingTop: 24, display: 'flex', gap: 12 }}>
        {step > 0 && (
          <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setStep(s => s - 1)}>
            Back
          </button>
        )}
        <button
          className="btn-gold"
          style={{ flex: 2 }}
          onClick={() => step < 2 ? setStep(s => s + 1) : handleComplete()}
        >
          {step < 2 ? 'Continue' : 'Enter FabrIQ'}
        </button>
      </div>
    </div>
  )
}
