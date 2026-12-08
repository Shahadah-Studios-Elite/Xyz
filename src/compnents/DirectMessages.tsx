import React, { useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { containsProfanity } from '../profanity';
import { Send, Wifi, WifiOff, UserCheck, Crown } from 'lucide-react';

interface DirectMessagesProps {
  currentUsername: string;
  allUsers: any[];
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isMine: boolean;
}

export default function DirectMessages({ currentUsername, allUsers }: DirectMessagesProps) {
  const [peerReady, setPeerReady] = useState(false);
  const [statusText, setStatusText] = useState('Connecting to PeerJS network...');
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [messagesByUser, setMessagesByUser] = useState<Record<string, ChatMessage[]>>({});
  const [draft, setDraft] = useState('');

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<Record<string, DataConnection>>({});

  const sanitizeId = (name: string) =>
    'xyz-' + name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');

  useEffect(() => {
    if (!currentUsername) return;

    const myPeerId = sanitizeId(currentUsername);
    const peer = new Peer(myPeerId);
    peerRef.current = peer;

    peer.on('open', () => {
      setPeerReady(true);
      setStatusText(`Online as @${currentUsername}`);
    });

    peer.on('connection', (conn) => {
      setupConnection(conn);
    });

    peer.on('error', (err) => {
      setStatusText(`Peer notice: ${err.type}`);
    });

    return () => {
      peer.destroy();
    };
  }, [currentUsername]);

  const setupConnection = (conn: DataConnection) => {
    const remoteName = conn.metadata?.username || conn.peer.replace(/^xyz-/, '');
    connectionsRef.current[remoteName.toLowerCase()] = conn;

    conn.on('data', (payload: any) => {
      if (payload?.text) {
        const incoming: ChatMessage = {
          id: crypto.randomUUID(),
          sender: payload.sender || remoteName,
          text: payload.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isMine: false,
        };
        const key = (payload.sender || remoteName).toLowerCase();
        setMessagesByUser((prev) => ({
          ...prev,
          [key]: [...(prev[key] || []), incoming],
        }));
      }
    });
  };

  const handleSelectRecipient = (targetUsername: string) => {
    setSelectedUser(targetUsername);
    const key = targetUsername.toLowerCase();

    if (!connectionsRef.current[key] && peerRef.current) {
      const conn = peerRef.current.connect(sanitizeId(targetUsername), {
        metadata: { username: currentUsername },
      });
      conn.on('open', () => {
        setupConnection(conn);
      });
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedUser || !peerRef.current) return;

    if (containsProfanity(draft)) {
      alert('Message blocked by Xyz profanity filter.');
      return;
    }

    const key = selectedUser.toLowerCase();
    const text = draft.trim();
    const msgObj: ChatMessage = {
      id: crypto.randomUUID(),
      sender: currentUsername,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
    };

    const sendPayload = (conn: DataConnection) => {
      conn.send({ sender: currentUsername, text });
      setMessagesByUser((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), msgObj],
      }));
      setDraft('');
    };

    const existingConn = connectionsRef.current[key];
    if (existingConn && existingConn.open) {
      sendPayload(existingConn);
    } else {
      const newConn = peerRef.current.connect(sanitizeId(selectedUser), {
        metadata: { username: currentUsername },
      });
      newConn.on('open', () => {
        setupConnection(newConn);
        sendPayload(newConn);
      });
    }
  };

  const otherUsers = allUsers.filter(
    (u) => u.username.toLowerCase() !== currentUsername.toLowerCase()
  );

  const activeMessages = selectedUser
    ? messagesByUser[selectedUser.toLowerCase()] || []
    : [];

  return (
    <div>
      <div className="header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Direct Messages (P2P)</span>
          <span
            style={{
              fontSize: '0.78rem',
              color: peerReady ? '#10b981' : '#71767b',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            {peerReady ? <Wifi size={14} /> : <WifiOff size={14} />}
            {statusText}
          </span>
        </div>
        <div style={{ fontSize: '0.78rem', color: '#71767b', fontWeight: 400 }}>
          Zero-storage PeerJS chat — both users must have Xyz open to exchange live messages.
        </div>
      </div>

      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid #202327',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
        }}
      >
        {otherUsers.length === 0 ? (
          <span style={{ color: '#71767b', fontSize: '0.88rem' }}>No other users registered yet.</span>
        ) : (
          otherUsers.map((u) => {
            const isSelected = selectedUser.toLowerCase() === u.username.toLowerCase();
            const isOwner = u.role === 'owner';
            return (
              <button
                key={u.id}
                onClick={() => handleSelectRecipient(u.username)}
                className={`tab-pill ${isSelected ? 'active' : ''}`}
                style={{ flexShrink: 0 }}
              >
                <span>{isOwner ? '♛' : u.avatar || '🚀'}</span>
                <span>@{u.username}</span>
                {isOwner && <Crown size={13} color="#ffd400" />}
              </button>
            );
          })
        )}
      </div>

      {!selectedUser ? (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: '#71767b' }}>
          Select a user above to start a live peer-to-peer chat!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 190px)' }}>
          <div
            style={{
              padding: '10px 16px',
              background: '#0a0b0d',
              borderBottom: '1px solid #202327',
              fontSize: '0.9rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <UserCheck size={16} color="#1d9bf0" /> Chatting with @{selectedUser}
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            {activeMessages.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#71767b', marginTop: '40px', fontSize: '0.9rem' }}>
                No messages yet with @{selectedUser}. Say hello!
              </div>
            ) : (
              activeMessages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.isMine ? 'flex-end' : 'flex-start',
                    maxWidth: '75%',
                    background: m.isMine ? '#1d9bf0' : '#16181c',
                    color: '#fff',
                    padding: '10px 14px',
                    borderRadius: '16px',
                    border: m.isMine ? 'none' : '1px solid #2f3336',
                  }}
                >
                  <div style={{ fontSize: '0.95rem', wordBreak: 'break-word' }}>{m.text}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.75, marginTop: '4px', textAlign: 'right' }}>
                    {m.time}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #202327',
              display: 'flex',
              gap: '10px',
              background: '#000',
            }}
          >
            <input
              type="text"
              placeholder={`Message @${selectedUser}...`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={{ flex: 1, borderRadius: '9999px' }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '10px 18px' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
