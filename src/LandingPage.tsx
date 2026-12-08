import React from 'react';
import { ArrowRight, Crown, ShieldCheck, Zap, Radio, Sparkles } from 'lucide-react';

interface LandingPageProps {
  isLoggedIn: boolean;
  username?: string;
  onEnterApp: () => void;
  onOpenLegal: () => void;
}

export default function LandingPage({
  isLoggedIn,
  username,
  onEnterApp,
  onOpenLegal,
}: LandingPageProps) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#000000',
        backgroundImage:
          'radial-gradient(circle at 50% 15%, rgba(29, 155, 240, 0.16) 0%, transparent 50%), radial-gradient(circle at 85% 80%, rgba(255, 212, 0, 0.08) 0%, transparent 45%)',
        color: '#f3f4f6',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px',
      }}
    >
      {/* Top Navbar */}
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
          onClick={onEnterApp}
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

      {/* Center Hero Section */}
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
          <Crown size={15} /> CREATED BY SHAHADAH_STUDIOS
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
          Say what's happening.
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
          Join live conversations with instant @mentions, #hashtags, custom profiles, and zero-storage PeerJS direct messages—built for speed on desktop and mobile.
        </p>

        {/* Main CTA Button */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '8px' }}>
          <button
            onClick={onEnterApp}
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
            {isLoggedIn ? `Continue as @${username}` : 'Open Xyz'}
            <ArrowRight size={20} />
          </button>
        </div>

        {/* Feature Highlights Grid */}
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
              Real-Time Feed & Tags
            </div>
            <div style={{ fontSize: '0.88rem', color: '#71767b', lineHeight: 1.45 }}>
              Post 280-character updates, embed image URLs, and explore trending #hashtags.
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

      {/* Footer */}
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
        <span>Xyz Social Network · Powered by Shahadah Studios Elite</span>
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
  );
}
