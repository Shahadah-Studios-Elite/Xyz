import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Palette, Check, X } from 'lucide-react';

interface XyzTheme {
  id: string;
  name: string;
  bg: string;
  surface: string;
  border: string;
  accent: string;
  text: string;
}

const XYZ_THEMES: XyzTheme[] = [
  {
    id: 'pitch-black',
    name: 'Pitch Black (Default)',
    bg: '#000000',
    surface: '#0d0f13',
    border: '#202327',
    accent: '#1d9bf0',
    text: '#ffffff',
  },
  {
    id: 'midnight-navy',
    name: 'Midnight Navy',
    bg: '#060b19',
    surface: '#0d162c',
    border: '#1e2d4d',
    accent: '#38bdf8',
    text: '#f8fafc',
  },
  {
    id: 'emerald-matrix',
    name: 'Emerald Matrix',
    bg: '#020c07',
    surface: '#081a11',
    border: '#133825',
    accent: '#10b981',
    text: '#ecfdf5',
  },
  {
    id: 'royal-gold',
    name: 'Royal Crown Gold',
    bg: '#090702',
    surface: '#161106',
    border: '#36290c',
    accent: '#ffd400',
    text: '#fefce8',
  },
  {
    id: 'crimson-cyber',
    name: 'Crimson Cyber',
    bg: '#0d0306',
    surface: '#1b080e',
    border: '#3d1320',
    accent: '#f4212e',
    text: '#fff1f2',
  },
  {
    id: 'vapor-violet',
    name: 'Vapor Violet',
    bg: '#080412',
    surface: '#130b26',
    border: '#2b1b52',
    accent: '#a855f7',
    text: '#faf5ff',
  },
  {
    id: 'arctic-slate',
    name: 'Arctic Slate',
    bg: '#0b0f14',
    surface: '#151c24',
    border: '#283442',
    accent: '#60a5fa',
    text: '#f1f5f9',
  },
  {
    id: 'solar-amber',
    name: 'Solar Amber',
    bg: '#0c0602',
    surface: '#190e06',
    border: '#3b210e',
    accent: '#f97316',
    text: '#fff7ed',
  },
];

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<XyzTheme>(XYZ_THEMES[0]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--xyz-bg', activeTheme.bg);
    root.style.setProperty('--xyz-surface', activeTheme.surface);
    root.style.setProperty('--xyz-border', activeTheme.border);
    root.style.setProperty('--xyz-accent', activeTheme.accent);
    root.style.setProperty('--xyz-text', activeTheme.text);
    document.body.style.backgroundColor = activeTheme.bg;
    document.body.style.color = activeTheme.text;
  }, [activeTheme]);
  return (
    <>
      <button
        type="button"
        className="nav-btn"
        onClick={() => setOpen(true)}
        style={{ justifyContent: 'space-between' }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Palette size={22} color={activeTheme.accent} />
          <span>Theme</span>
        </span>
        <span
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: activeTheme.accent,
            border: '1px solid rgba(255,255,255,0.4)',
          }}
        />
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose Xyz Theme"
            onClick={() => setOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px',
              zIndex: 9998,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '420px',
                background: activeTheme.surface,
                border: `1px solid ${activeTheme.border}`,
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '0 24px 70px rgba(0, 0, 0, 0.95)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '1.1rem', color: activeTheme.text }}>
                    Xyz Themes
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                    Pick from 8 live palettes
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close theme picker"
                  onClick={() => setOpen(false)}
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: 'none',
                    color: '#fff',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {XYZ_THEMES.map((t) => {
                  const selected = activeTheme.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTheme(t)}
                      style={{
                        background: t.bg,
                        border: selected ? `2px solid ${t.accent}` : `1px solid ${t.border}`,
                        borderRadius: '14px',
                        padding: '12px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: t.accent }} />
                          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: t.surface, border: `1px solid ${t.border}` }} />
                        </div>
                        {selected && <Check size={15} color={t.accent} />}
                      </div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: t.text }}>
                        {t.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
