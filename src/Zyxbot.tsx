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

const TRIVIA_QUESTIONS = [
  {
    q: 'What protocol powers Xyz Direct Messages with zero server storage?',
    a: ['webrtc', 'peerjs', 'p2p'],
    answerLabel: 'WebRTC / PeerJS',
  },
  {
    q: 'What hex color code is pure OLED pitch-black used across Xyz?',
    a: ['#000000', '000000', '#000', '000'],
    answerLabel: '#000000',
  },
  {
    q: 'What is the maximum character length of a post on Xyz?',
    a: ['280'],
    answerLabel: '280 characters',
  },
  {
    q: 'How many options can you put inside an Xyz [poll: ...] tag (max)?',
    a: ['4', 'four'],
    answerLabel: '4 options',
  },
];

const EIGHT_BALL_ANSWERS = [
  'It is certain.',
  'Without a doubt.',
  'Yes, definitely.',
  'Signs point to yes.',
  'Ask again later.',
  'Concentrate and ask again.',
  'My sources say no.',
  'Outlook not so good.',
  'Very doubtful.',
];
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
    ? ['/stats', '/rps rock', '/8ball Will 2027 be huge?', 'Markdown guide']
    : ['/rps rock', '/8ball Will I win today?', '/trivia', 'Markdown guide'];

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [triviaIndex, setTriviaIndex] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState<number>(0);

  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: 'welcome',
      sender: 'zyx',
      text: isOwner
        ? `Welcome back, Owner @${username}! Commands: /stats, /users, /staff, /announce <msg>, /trivia, /rps <rock|paper|scissors>, /8ball <question>.`
        : `Hey${username ? ` @${username}` : ''}! I'm Zyx. Try /rps rock, /8ball <question>, /trivia, or ask for the Markdown guide!`,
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

    if (triviaIndex !== null && !trimmed.startsWith('/')) {
      const currentQ = TRIVIA_QUESTIONS[triviaIndex];
      const isCorrect = currentQ.a.some((ans) => q.includes(ans));
      const nextScore = isCorrect ? triviaScore + 1 : triviaScore;
      setTriviaScore(nextScore);

      const nextIdx = triviaIndex + 1;
      if (nextIdx < TRIVIA_QUESTIONS.length) {
        setTriviaIndex(nextIdx);
        return `${isCorrect ? 'Correct!' : `Not quite — it was ${currentQ.answerLabel}.`} Score: ${nextScore}/${TRIVIA_QUESTIONS.length}. Next: ${TRIVIA_QUESTIONS[nextIdx].q}`;
      } else {
        setTriviaIndex(null);
        return `${isCorrect ? 'Spot on!' : `Close — it was ${currentQ.answerLabel}.`} Trivia complete! Final Score: ${nextScore}/${TRIVIA_QUESTIONS.length}. Type /trivia to play again!`;
      }
    }

    if (q === '/trivia') {
      setTriviaIndex(0);
      setTriviaScore(0);
      return `Xyz Trivia Started! Question 1 of ${TRIVIA_QUESTIONS.length}: ${TRIVIA_QUESTIONS[0].q}`;
    }

    if (q.startsWith('/rps')) {
      const choice = q.replace('/rps', '').trim();
      const valid = ['rock', 'paper', 'scissors'] as const;
      if (!valid.includes(choice as any)) {
        return 'Usage: /rps rock, /rps paper, or /rps scissors';
      }
      const botPick = valid[Math.floor(Math.random() * valid.length)];
      if (choice === botPick) {
        return `You picked ${choice}, Zyx picked ${botPick} — It's a tie!`;
      }
      const userWins =
        (choice === 'rock' && botPick === 'scissors') ||
        (choice === 'paper' && botPick === 'rock') ||
        (choice === 'scissors' && botPick === 'paper');
      return `You picked ${choice}, Zyx picked ${botPick} — ${userWins ? 'You win!' : 'Zyx wins!'}`;
    }

    if (q.startsWith('/8ball')) {
      const question = trimmed.slice(6).trim();
      if (!question) {
        return 'Ask a yes/no question! Example: /8ball Will Xyz hit 100 users?';
      }
      const answer = EIGHT_BALL_ANSWERS[Math.floor(Math.random() * EIGHT_BALL_ANSWERS.length)];
      return `Magic 8-Ball says: ${answer}`;
    }
    if (trimmed.startsWith('/')) {
      if (!isOwner) {
        return 'Public commands: /rps <rock|paper|scissors>, /8ball <question>, /trivia. Admin commands are restricted to @Shahadah_Studios.';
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

      return 'Commands: /stats, /users, /staff, /announce <text>, /rps <choice>, /8ball <question>, /trivia';
    }

    if (q.includes('markdown') || q.includes('format') || q.includes('bold') || q.includes('code')) {
      return 'Xyz Markdown: **bold**, *italic*, ~~strike~~, ||spoiler||, `inline code`, and ```code blocks``` with a Copy button!';
    }
    if (q.includes('poll') || q.includes('vote')) {
      return 'To create a poll, add [poll: Option 1 | Option 2 | Option 3] anywhere in your post (up to 4 options).';
    }
    if (q.includes('quote') || q.includes('embed')) {
      return 'Click "View Post" on any post, copy its #/posts/<id> link from the address bar, and paste it into your new post!';
    }
    if (q.includes('dm') || q.includes('message') || q.includes('peer')) {
      return 'Direct Messages on Xyz run 100% peer-to-peer via PeerJS with zero database storage!';
    }
    if (q.includes('owner') || q.includes('shahadah')) {
      return 'Xyz was created and is owned by @Shahadah_Studios, rocking the exclusive Gold Crown!';
    }

    return 'Try /rps rock, /8ball <question>, /trivia, or ask for the Markdown guide!';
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
              placeholder={triviaIndex !== null ? 'Type your trivia answer...' : 'Ask Zyx or try /rps rock...'}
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
