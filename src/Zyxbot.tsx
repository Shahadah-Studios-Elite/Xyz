import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';

interface ZyxbotProps {
  username?: string;
  role?: string;
  onNavigate?: (view: any) => void;
}

interface BotMessage {
  id: string;
  sender: 'zyx' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  'How do DMs work?',
  'Who owns Xyz?',
  'How do I customize my profile?',
  'Tell me a fun fact!',
];

export default function Zyxbot({ username, role, onNavigate }: ZyxbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: 'welcome',
      sender: 'zyx',
      text: `Hey${username ? ` @${username}` : ''}! I'm Zyx, the official Xyz mascot bot. Ask me anything about Xyz features or tap a prompt below!`,
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const generateZyxReply = (rawText: string): string => {
    const q = rawText.toLowerCase().trim();

    if (q.includes('who are you') || q.includes('zyx')) {
      return "I'm Zyx, your pitch-black cyber mascot on Xyz! I'm here to help you explore feeds, connect with friends, and keep the vibes clean.";
    }
    if (q.includes('owner') || q.includes('creator') || q.includes('shahadah')) {
      return 'Xyz was created and is owned by @Shahadah_Studios, rocking the exclusive Gold Crown! Admins and Moderators help keep the community running smoothly.';
    }
    if (q.includes('dm') || q.includes('message') || q.includes('peer')) {
      return 'Direct Messages on Xyz run 100% peer-to-peer via PeerJS! Open the Messages tab in the menu, pick anyone online, and chat live with zero server storage.';
    }
    if (q.includes('profile') || q.includes('avatar') || q.includes('banner')) {
      return 'Head to your Profile page and click "Edit Profile" to pick a custom avatar, set your display name, write a bio, and choose a banner accent color!';
    }
    if (q.includes('hashtag') || q.includes('#') || q.includes('explore')) {
      return 'Type any #hashtag in your posts to turn it into a clickable blue link, or visit Explore to search trending posts and people!';
    }
    if (q.includes('mention') || q.includes('@')) {
      return 'Type @ followed by a username while writing a post—my live autocomplete menu will pop up so you can tag friends in one tap.';
    }
    if (q.includes('swear') || q.includes('rule') || q.includes('ban')) {
      return 'Xyz keeps things friendly with an automatic profanity filter across posts, replies, and DMs. Staff can also moderate posts and manage accounts.';
    }
    if (q.includes('fact') || q.includes('joke')) {
      const facts = [
        'Fun fact: Pure #000000 black pixels actually turn completely off on OLED screens, saving battery while looking sleek!',
        'Fun fact: Your Xyz DMs travel straight from browser to browser over WebRTC without ever touching a database!',
        'Fun fact: Xyz is powered by React, TypeScript, Supabase, PeerJS, and pure pitch-black energy.',
      ];
      return facts[Math.floor(Math.random() * facts.length)];
    }
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return `Hey there${username ? ` @${username}` : ''}! Ready to post something awesome on Xyz today?`;
    }

    return "Beep boop! Try asking me about DMs, profiles, #hashtags, @mentions, or who owns Xyz—or click one of the quick buttons below!";
  };

  const handleSend = (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content) return;

    const userMsg: BotMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: content,
    };

    const botMsg: BotMessage = {
      id: crypto.randomUUID(),
      sender: 'zyx',
      text: generateZyxReply(content),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with Zyx Mascot"
        style={{
          position: 'fixed',
          bottom: '22px',
          right: '22px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #1d9bf0 0%, #6366f1 100%)',
          border: '2px solid rgba(255, 255, 255, 0.2)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 28px rgba(29, 155, 240, 0.5)',
          zIndex: 60,
          transition: 'transform 0.2s ease',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {isOpen ? <X size={24} /> : <Bot size={26} />}
      </button>

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '22px',
            width: 'min(360px, calc(100vw - 36px))',
            height: '460px',
            background: '#0a0b0d',
            border: '1px solid #2f3336',
            borderRadius: '20px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.9), 0 0 30px rgba(29, 155, 240, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 60,
          }}
        >
          <div
            style={{
              padding: '14px 16px',
              background: 'linear-gradient(90deg, rgba(29,155,240,0.18), rgba(99,102,241,0.12))',
              borderBottom: '1px solid #202327',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: '#1d9bf0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <Bot size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  Zyx <Sparkles size={13} color="#ffd400" />
                </div>
                <div style={{ fontSize: '0.74rem', color: '#10b981' }}>● Xyz Official Mascot</div>
              </div>
            </div>

            {onNavigate && (
              <button
                type="button"
                onClick={() => {
                  onNavigate('explore');
                  setIsOpen(false);
                }}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid #2f3336',
                  color: '#e5e7eb',
                  fontSize: '0.74rem',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                }}
              >
                Explore
              </button>
            )}
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  background: m.sender === 'user' ? '#1d9bf0' : '#16181c',
                  color: '#fff',
                  padding: '9px 13px',
                  borderRadius: '14px',
                  fontSize: '0.88rem',
                  lineHeight: 1.4,
                  border: m.sender === 'user' ? 'none' : '1px solid #262a30',
                }}
              >
                {m.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div
            style={{
              padding: '8px 12px',
              borderTop: '1px solid #181a1f',
              display: 'flex',
              gap: '6px',
              overflowX: 'auto',
            }}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                style={{
                  background: '#121418',
                  border: '1px solid #2a2e35',
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                  padding: '5px 10px',
                  borderRadius: '9999px',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            style={{
              padding: '10px 12px',
              borderTop: '1px solid #202327',
              display: 'flex',
              gap: '8px',
              background: '#050608',
            }}
          >
            <input
              type="text"
              placeholder="Ask Zyx anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '9999px',
                fontSize: '0.88rem',
              }}
            />
            <button
              type="submit"
              className="btn-primary"
              style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
