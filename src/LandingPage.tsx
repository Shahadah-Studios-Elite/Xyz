import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Crown, ShieldCheck, Zap, Radio, Sparkles, ChevronDown, X } from 'lucide-react';

interface LandingPageProps {
  isLoggedIn: boolean;
  username?: string;
  onEnterApp: () => void;
  onOpenLegal: () => void;
}

const STARS = [
  { top: '12%', left: '14%', size: 2, opacity: 0.7 },
  { top: '18%', left: '78%', size: 2.5, opacity: 0.85 },
  { top: '26%', left: '34%', size: 1.5, opacity: 0.5 },
  { top: '31%', left: '88%', size: 2, opacity: 0.65 },
  { top: '42%', left: '19%', size: 1.5, opacity: 0.45 },
  { top: '48%', left: '68%', size: 2, opacity: 0.6 },
  { top: '57%', left: '11%', size: 2.5, opacity: 0.75 },
  { top: '63%', left: '84%', size: 1.5, opacity: 0.5 },
  { top: '72%', left: '28%', size: 2, opacity: 0.55 },
  { top: '77%', left: '62%', size: 1.5, opacity: 0.45 },
  { top: '15%', left: '54%', size: 1.5, opacity: 0.55 },
  { top: '84%', left: '44%', size: 2, opacity: 0.6 },
];

const V1_CHANGELOG = [
  'Nighttime crescent moon scroll intro for Xyz.',
  'Bug fixes on the whole site. Made for your experience',
  'New XyzPics part with Scroll-style images and uploading',
  'Profanity filter, Smarter Zyxbot, Terms & Privacy page and Polls.',
];

export default function LandingPage({
  isLoggedIn,
  username,
  onEnterApp,
  onOpenLegal,
}: LandingPageProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showChangelog, setShowChangelog] = useState(false);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!showChangelog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowChangelog(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showChangelog]);

  const handleContainerScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    const progress = Math.min(1, top / 320);
    setScrollProgress(progress);
  };

  const scrollToReveal = () => {
    scrollerRef.current?.scrollTo({ top: 420, behavior: 'smooth' });
  };

  const handleEnterXyz = () => {
    window.scrollTo(0, 0);
    onEnterApp();
  };
  return (
    <div
      ref={scrollerRef}
      onScroll={handleContainerScroll}
      className="xyz-landing-scroller"
      style={{
        position: 'fixed',
        inset: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        backgroundColor: '#000000',
        backgroundImage:
          'radial-gradient(circle at 50% 18%, rgba(30, 58, 138, 0.22) 0%, transparent 45%), radial-gradient(circle at 50% 72%, rgba(29, 155, 240, 0.14) 0%, transparent 50%)',
        color: '#f3f4f6',
        zIndex: 50,
      }}
    >
      <div style={{ minHeight: '195vh' }}>
        <section
          style={{
            height: '100vh',
            position: 'sticky',
            top: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            pointerEvents: scrollProgress > 0.75 ? 'none' : 'auto',
            opacity: Math.max(0, 1 - scrollProgress * 1.35),
            transform: `translateY(${-scrollProgress * 36}px) scale(${1 - scrollProgress * 0.06})`,
            transition: 'opacity 0.08s linear, transform 0.08s linear',
          }}
        >
          {STARS.map((s, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                top: s.top,
                left: s.left,
                width: `${s.size}px`,
                height: `${s.size}px`,
                borderRadius: '50%',
                background: '#e2e8f0',
                opacity: s.opacity,
                boxShadow: '0 0 6px rgba(226, 232, 240, 0.75)',
              }}
            />
          ))}

          <div
            className="logo"
            style={{
              position: 'absolute',
              top: '26px',
              fontSize: '1.25rem',
              fontWeight: 900,
              letterSpacing: '-0.5px',
              color: '#e5e7eb',
              opacity: 0.9,
            }}
          >
            Xyz
          </div>

          <svg
            width="240"
            height="240"
            viewBox="0 0 240 240"
            role="img"
            aria-label="Nighttime crescent moon"
            style={{
              filter: 'drop-shadow(0 0 38px rgba(186, 230, 253, 0.28))',
            }}
          >
            <defs>
              <radialGradient id="xyzMoonLit" cx="32%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="48%" stopColor="#cbd5e1" />
                <stop offset="82%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </radialGradient>
              <radialGradient id="xyzEarthshine" cx="55%" cy="52%" r="55%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>
              <mask id="xyzCrescentMask">
                <rect width="240" height="240" fill="black" />
                <circle cx="120" cy="120" r="82" fill="white" />
                <circle cx="152" cy="108" r="74" fill="black" />
              </mask>
            </defs>

            <circle cx="120" cy="120" r="82" fill="url(#xyzEarthshine)" opacity="0.72" />

            <g mask="url(#xyzCrescentMask)">
              <circle cx="120" cy="120" r="82" fill="url(#xyzMoonLit)" />
              <ellipse cx="78" cy="96" rx="18" ry="26" fill="#64748b" opacity="0.34" transform="rotate(-14 78 96)" />
              <ellipse cx="68" cy="142" rx="14" ry="20" fill="#475569" opacity="0.3" transform="rotate(12 68 142)" />
              <circle cx="88" cy="68" r="7" fill="#64748b" opacity="0.28" />
              <circle cx="60" cy="118" r="5" fill="#475569" opacity="0.32" />
              <circle cx="84" cy="166" r="8" fill="#64748b" opacity="0.26" />
                  <circle cx="96" cy="186" r="4.5" fill="#475569" opacity="0.25" />
          </g>
        </svg>

        <div
          style={{
            marginTop: '18px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '9999px',
            background: 'rgba(255, 212, 0, 0.1)',
            border: '1px solid rgba(255, 212, 0, 0.35)',
            color: '#ffd400',
            fontSize: '0.8rem',
            fontWeight: 800,
            letterSpacing: '0.8px',
            textTransform: 'uppercase',
          }}
        >
          <Sparkles size={14} /> Happy 2027 on Xyz
        </div>

        <button
          type="button"
          onClick={scrollToReveal}

            style={{
              marginTop: '34px',
              background: 'transparent',
              border: 'none',
              color: '#cbd5e1',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '0.88rem',
              fontWeight: 700,
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
            }}
          >
            <span>Scroll</span>
            <ChevronDown size={18} />
          </button>
        </section>
        <div
          style={{
            position: 'relative',
            zIndex: 5,
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '24px',
            opacity: Math.min(1, Math.max(0, (scrollProgress - 0.18) / 0.62)),
            transform: `translateY(${Math.max(0, (1 - scrollProgress) * 32)}px)`,
            pointerEvents: scrollProgress > 0.35 ? 'auto' : 'none',
            transition: 'opacity 0.12s linear, transform 0.12s linear',
          }}
        >
          <header
            style={{
              maxWidth: '1080px',
              width: '100%',
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '8px 0',
            }}
          >
            <div
              className="logo"
              style={{ margin: 0, padding: 0, fontSize: '2.1rem', letterSpacing: '-1.5px' }}
            >
              Xyz
            </div>

            <button
              onClick={handleEnterXyz}
              className="btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 22px',
              }}
            >
              {isLoggedIn ? `Open Xyz (@${username})` : 'Open Xyz'}
              <ArrowRight size={17} />
            </button>
          </header>

          <main
            style={{
              maxWidth: '820px',
              margin: '48px auto',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '22px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 212, 0, 0.1)',
                border: '1px solid rgba(255, 212, 0, 0.35)',
                color: '#ffd400',
                padding: '6px 16px',
                borderRadius: '9999px',
                fontSize: '0.82rem',
                fontWeight: 800,
                letterSpacing: '0.4px',
              }}
            >
              <Crown size={15} /> SHAHADAH STUDIOS ELITE
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 6vw, 4.3rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: '-1.8px',
                background: 'linear-gradient(180deg, #ffffff 40%, #94a3b8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Say what's happening on Xyz.
              <br />
              <span
                style={{
                  background: 'linear-gradient(90deg, #1d9bf0 0%, #6366f1 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Zero noise. Pure pitch-black.
              </span>
            </h1>

            <p
              style={{
                maxWidth: '580px',
                fontSize: '1.12rem',
                lineHeight: 1.6,
                color: '#9ca3af',
              }}
            >
              Join live conversations on Xyz with instant @mentions, #hashtags, custom profiles, and zero-storage PeerJS direct messages—built for speed on desktop and mobile.
            </p>

            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '8px' }}>
              <button
                onClick={handleEnterXyz}
                className="btn-primary"
                style={{
                  fontSize: '1.1rem',
                  padding: '15px 34px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 8px 30px rgba(29, 155, 240, 0.45)',
                }}
              >
                <Sparkles size={20} />
                {isLoggedIn ? `Continue on Xyz as @${username}` : 'Open Xyz'}
                <ArrowRight size={20} />
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
                width: '100%',
                marginTop: '36px',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  background: '#0d0f13',
                  border: '1px solid #202327',
                  borderRadius: '18px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <Zap size={22} color="#1d9bf0" />
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
                  Real-Time Xyz Feed
                </div>
                <div style={{ fontSize: '0.88rem', color: '#71767b', lineHeight: 1.45 }}>
                  Post 280-character updates, embed image URLs, and share direct #/posts links.
                </div>
              </div>

              <div
                style={{
                  background: '#0d0f13',
                  border: '1px solid #202327',
                  borderRadius: '18px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <Radio size={22} color="#10b981" />
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
                  P2P Direct Messages
                </div>
                <div style={{ fontSize: '0.88rem', color: '#71767b', lineHeight: 1.45 }}>
                  Chat live peer-to-peer via WebRTC with zero database bloat.
                </div>
              </div>

              <div
                style={{
                  background: '#0d0f13',
                  border: '1px solid #202327',
                  borderRadius: '18px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <ShieldCheck size={22} color="#ffd400" />
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
                  Community & Staff Roles
                </div>
                <div style={{ fontSize: '0.88rem', color: '#71767b', lineHeight: 1.45 }}>
                  Custom avatars, follower networks, and live moderation led by Shahadah_Studios.
                </div>
              </div>
            </div>
          </main>

          <footer
            style={{
              textAlign: 'center',
              color: '#53585d',
              fontSize: '0.82rem',
              paddingTop: '20px',
              borderTop: '1px solid #14161a',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <span>Xyz Social Network · Powered by Shahadah_Studios</span>
            <button
              type="button"
              onClick={() => setShowChangelog(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#cbd5e1',
                cursor: 'pointer',
                fontSize: '0.82rem',
                textDecoration: 'underline',
              }}
            >
              Xyz v1.0.1 Changelog
            </button>
            <button
              type="button"
              onClick={onOpenLegal}
              style={{
                background: 'none',
                border: 'none',
                color: '#1d9bf0',
                cursor: 'pointer',
                fontSize: '0.82rem',
                textDecoration: 'underline',
              }}
            >
              Terms of Service & Privacy Policy
            </button>
          </footer>
        </div>
      </div>

      {showChangelog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xyz v1.0.1 Changelog"
          onClick={() => setShowChangelog(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 90,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              background: '#0d0f13',
              border: '1px solid #2f3336',
              borderRadius: '20px',
              padding: '22px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#fff' }}>Xyz v1.0.1</div>
                <div style={{ fontSize: '0.8rem', color: '#71767b' }}>What shipped in this haul</div>
              </div>
              <button
                type="button"
                aria-label="Close changelog"
                onClick={() => setShowChangelog(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid #2f3336',
                  color: '#fff',
                  width: '34px',
                  height: '34px',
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

            <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px', color: '#d1d5db', fontSize: '0.92rem', lineHeight: 1.45 }}>
              {V1_CHANGELOG.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
