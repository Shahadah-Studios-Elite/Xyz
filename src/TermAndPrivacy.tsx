import React, { useState } from 'react';
import { ArrowLeft, Shield, FileText } from 'lucide-react';

interface TermAndPrivacyProps {
  onBack: () => void;
}

export default function TermAndPrivacy({ onBack }: TermAndPrivacyProps) {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#000000',
        color: '#e5e7eb',
        padding: '24px 16px 60px 16px',
      }}
    >
      <div
        style={{
          maxWidth: '780px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Top Navigation Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #202327',
            paddingBottom: '16px',
          }}
        >
          <button
            type="button"
            onClick={onBack}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid #2f3336',
              color: '#ffffff',
              padding: '8px 16px',
              borderRadius: '9999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} /> Return to Xyz
          </button>

          <div className="logo" style={{ margin: 0, padding: 0, fontSize: '1.7rem' }}>
            Xyz
          </div>
        </div>

        {/* Section Switcher */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`tab-pill ${activeTab === 'terms' ? 'active' : ''}`}
            onClick={() => setActiveTab('terms')}
          >
            <FileText size={16} /> Terms of Service
          </button>
          <button
            type="button"
            className={`tab-pill ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            <Shield size={16} /> Privacy & Policy
          </button>
        </div>

        {/* Legal Content Card */}
        <div
          style={{
            background: '#0a0b0d',
            border: '1px solid #202327',
            borderRadius: '18px',
            padding: '28px 24px',
            lineHeight: 1.65,
            fontSize: '0.96rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {activeTab === 'terms' ? (
            <>
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px' }}>
                  Terms of Service
                </h1>
                <p style={{ fontSize: '0.84rem', color: '#71767b' }}>
                  Effective Date: December 8, 2026 | Operated by Shahadah Studios Elite
                </p>
              </div>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  1. Acceptance of Terms
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  By creating an account, accessing, or using Xyz (xyzzx.shahadahstudios.com), you agree to be legally bound by these Terms of Service. If you do not agree to these terms, you must immediately discontinue use of the platform.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  2. User Accounts and Security
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  You are responsible for maintaining the confidentiality of your login credentials and for all activity conducted under your account. Usernames must not impersonate platform staff, contain profanity, or infringe upon third-party rights.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  3. Acceptable Use and Prohibited Conduct
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  Users are strictly prohibited from posting, transmitting, or linking to content that involves harassment, hate speech, profanity, explicit material, malware, spam, or illegal activity. Automated profanity filters are enforced across posts, replies, and direct messages.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  4. Moderation and Account Enforcement
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  The platform Owner (Shahadah_Studios), Administrators, and Moderators reserve the sole right to remove any post or reply, revoke roles, or permanently suspend any account that violates these Terms of Service, with or without prior notice.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  5. User-Generated Content and External Links
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  You retain ownership of the text you publish on Xyz, while granting Xyz a non-exclusive license to display that content on the platform. External image URLs embedded in posts are hosted by third-party servers, and Xyz assumes no liability for external media availability or content.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  6. Disclaimer of Warranties
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  Xyz is provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied, including uninterrupted uptime or data preservation.
                </p>
              </section>
            </>
          ) : (
            <>
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', marginBottom: '4px' }}>
                  Privacy Policy
                </h1>
                <p style={{ fontSize: '0.84rem', color: '#71767b' }}>
                  Effective Date: December 8, 2026 | Operated by Shahadah_Studios
                </p>
              </div>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  1. Information We Collect
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  When you register for Xyz, we collect your email address, chosen username, and encrypted authentication credentials. We also store the public profile details, posts, replies, likes, and follow relationships you voluntarily create on the service.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  2. Peer-to-Peer Direct Messages
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  Direct Messages on Xyz are transmitted directly between participating browsers using WebRTC via PeerJS. Xyz does not log, store, or archive private direct message conversations on its database servers.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  3. How We Use Information
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  Collected data is used exclusively to authenticate your session, display public feeds and profiles, deliver activity notifications, and enforce community moderation policies. We do not sell or rent user data to third parties.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  4. Data Storage and Infrastructure
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  Account authentication and persistent platform records are hosted securely through Supabase with Row-Level Security (RLS) controls. All traffic to xyz.shahadahstudios.com is encrypted in transit via HTTPS.
                </p>
              </section>

              <section>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                  5. Your Rights and Data Deletion
                </h2>
                <p style={{ color: '#cbd5e1' }}>
                  You may edit your public profile information or delete your own posts and replies at any time within the application. To request complete account deletion, contact the platform administration directly through Xyz DMs when the owner is avaliable.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
