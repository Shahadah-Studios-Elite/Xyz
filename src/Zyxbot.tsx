import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';

interface ZyxbotProps {
  username?: string;
  role?: string;
  totalPosts?: number;
  allUsers?: any[];
  onNavigate?: (view: any) => void;
  onPostAnnouncement?: (text: string) => Promise<void>;
}

interface BotMessage {
  id: string;
  sender: 'zyx' | 'user';
  text: string;
}

export default function Zyxbot({
  username,
  role,
  totalPosts = 0,
  allUsers = [],
  onNavigate,
  onPostAnnouncement,
}: ZyxbotProps) {
  const isOwner = role === 'owner';

  const quickPrompts = isOwner
    ? ['/stats', '/staff', 'How do DMs work?', 'Tell me a fun fact!']
    : ['How do DMs work?', 'Who owns Xyz?', 'How do Avatar Frames work?', 'Tell me a fun fact!'];

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: 'welcome',
      sender: 'zyx',
      text: isOwner
        ? `Welcome back, Owner @${username}! Owner commands unlocked: type /stats, /users, /staff, or /announce <message>.`
        : `Hey${username ? ` @${username}` : ''}! I'm Zyx, the official Xyz mascot bot. Ask me anything about Xyz features or tap a prompt below!`,
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const generateZyxReply = async (rawText: string): Promise<string> => {
    const trimmed = rawText.trim();
    const q = trimmed.toLowerCase();

    // Owner-only commands
    if (trimmed.startsWith('/')) {
      if (!isOwner) {
        return 'Access denied: Slash commands are restricted to the Xyz Owner (@Shahadah_Studios).';
      }

      if (q === '/stats') {
        const bannedCount = allUsers.filter((u) => u.is_banned).length;
        return `Xyz Live Stats: ${allUsers.length} registered users (${bannedCount} banned) and ${totalPosts} total posts on the network.`;
      }

      if (q === '/users') {
        const names = allUsers.slice(0, 15).map((u) => `@${u.username}`).join(', ');
        return `Recent Users (${allUsers.length} total): ${names || 'None yet'}`;
      }

      if (q === '/staff') {
        const staffMembers = allUsers
          .filter((u) => ['owner', 'admin', 'moderator'].includes(u.role))
          .map((u) => `@${u.username} (${u.role.toUpperCase()})`)
          .join(', ');
        return `Active Xyz Staff: ${staffMembers || 'Only Owner'}`;
      }

      if (q.startsWith('/announce ')) {
        const announcementText = trimmed.slice(10).trim();
        if (!announcementText) {
          return 'Usage: /announce Your official message here';
        }
        if (onPostAnnouncement) {
          await onPostAnnouncement(`[OFFICIAL ANNOUNCEMENT] ${announcementText}`);
          return 'Official announcement published to the main feed!';
        }
        return 'Announcement handler not connected.';
      }

      return 'Available Owner Commands: /stats, /users, /staff, /announce <text>';
    }

    if (q.includes('who are you') || q.includes('zyx')) {
      return "I'm Zyx, your pitch-black cyber mascot on Xyz! I help you explore feeds, connect with friends, and keep the vibes clean.";
    }
    if (q.includes('owner') || q.includes('creator') || q.includes('shahadah')) {
      return 'Xyz was created and is owned by @Shahadah_Studios, rocking the exclusive Gold Crown! Admins and Moderators help keep the community running smoothly.';
    }
    if (q.includes('dm') || q.includes('message') || q.includes('peer')) {
      return 'Direct Messages on Xyz run 100% peer-to-peer via PeerJS! You can send live messages and image files directly between browsers with zero database storage.';
    }
    if (q.includes('frame') || q.includes('profile') || q.includes('avatar') || q.includes('banner')) {
      return 'Open your Profile and click "Edit Profile" to pick an avatar, equip a glowing Avatar Frame (Gold, Neon Blue, Emerald, Cyber Purple, Crimson), and set your bio!';
    }
    if (q.includes('hashtag') || q.includes('#') || q.includes('explore')) {
      return 'Type any #hashtag in your posts to turn it into a clickable blue link, or visit Explore to search trending posts and people!';
    }
    if (q.includes('mention') || q.includes('@')) {
      return 'Type @ followed by a username while writing a post—my live autocomplete menu will pop up so you can tag friends in one tap.';
    }
    if (q.includes('fact') || q.includes('joke')) {
      const facts = [
        'Fun fact: Pure #000000 black pixels actually turn completely off on OLED screens, saving battery while looking sleek!',
        'Fun fact: Your Xyz DMs and DM image uploads travel straight from browser to browser over WebRTC without ever touching a database!',
        'Fun fact: Xyz is powered by React, TypeScript, Supabase, PeerJS, and pure pitch-black energy.',
      ];
      return facts[Math.floor(Math.random() * facts.length)];
    }

    return isOwner
      ? 'Owner mode active! Try /stats, /users, /staff, or /announce <message>.'
      : "Beep boop! Ask me about DMs, Avatar Frames, #hashtags, @mentions, or tap one of the quick buttons below!";
  };

  const handleSend = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content) return;

    const userMsg: BotMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: content,
    };

    if (!textToSend) setInput('');
    const replyText = await generateZyxReply(content);

    const botMsg: BotMessage = {
      id: crypto.randomUUID(),
      sender: 'zyx',
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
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
                <div style={{ fontSize: '0.74rem', color: '#10b981' }}>
                  {isOwner ? '● Owner Console Ready' : '● Xyz Official Mascot'}
                </div>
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
            {quickPrompts.map((prompt) => (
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
              placeholder={isOwner ? 'Ask Zyx or type /stats...' : 'Ask Zyx anything...'}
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
