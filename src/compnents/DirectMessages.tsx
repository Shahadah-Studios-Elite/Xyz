import React, { useEffect, useRef, useState } from 'react';
import Peer, { DataConnection } from 'peerjs';
import { containsProfanity } from '../profanity';
import { Send, Wifi, WifiOff, UserCheck, Crown, Image as ImageIcon, Trash2 } from 'lucide-react';

interface DirectMessagesProps {
  currentUsername: string;
  allUsers: any[];
}

interface ChatMessage {
  id: string;
  sender: string;
  text?: string;
  imageData?: string;
  time: string;
  isMine: boolean;
}

const DB_NAME = 'xyz_dm_storage';
const STORE_NAME = 'conversations';

function openDmDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadSavedChats(ownerKey: string): Promise<Record<string, ChatMessage[]>> {
  try {
    const db = await openDmDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(ownerKey);
      getReq.onsuccess = () => resolve(getReq.result || {});
      getReq.onerror = () => resolve({});
    });
  } catch {
    return {};
  }
}

async function persistChats(ownerKey: string, data: Record<string, ChatMessage[]>): Promise<void> {
  try {
    const db = await openDmDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(data, ownerKey);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
export default function DirectMessages({ currentUsername, allUsers }: DirectMessagesProps) {
  const [peerReady, setPeerReady] = useState(false);
  const [statusText, setStatusText] = useState('Connecting to PeerJS network...');
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [messagesByUser, setMessagesByUser] = useState<Record<string, ChatMessage[]>>({});
  const [dbLoaded, setDbLoaded] = useState(false);
  const [draft, setDraft] = useState('');

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<Record<string, DataConnection>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const storageKey = currentUsername ? `dm_${currentUsername.toLowerCase()}` : '';

  const sanitizeId = (name: string) =>
    'xyz-' + name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');

  // Load saved IndexedDB chats on mount
  useEffect(() => {
    if (!storageKey) return;
    let active = true;
    loadSavedChats(storageKey).then((saved) => {
      if (active) {
        setMessagesByUser(saved);
        setDbLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, [storageKey]);

  // Auto-save to IndexedDB whenever messages update
  useEffect(() => {
    if (!storageKey || !dbLoaded) return;
    persistChats(storageKey, messagesByUser);
  }, [messagesByUser, storageKey, dbLoaded]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesByUser, selectedUser]);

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
      if (payload?.text || payload?.imageData) {
        const incoming: ChatMessage = {
          id: crypto.randomUUID(),
          sender: payload.sender || remoteName,
          text: payload.text,
          imageData: payload.imageData,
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

  const transmitMessage = (text?: string, imageData?: string) => {
    if (!selectedUser || !peerRef.current) return;
    const key = selectedUser.toLowerCase();

    const msgObj: ChatMessage = {
      id: crypto.randomUUID(),
      sender: currentUsername,
      text,
      imageData,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
    };

    const sendPayload = (conn: DataConnection) => {
      conn.send({ sender: currentUsername, text, imageData });
      setMessagesByUser((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), msgObj],
      }));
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
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;

    if (containsProfanity(draft)) {
      alert('Message blocked by Xyz profanity filter.');
      return;
    }

    transmitMessage(draft.trim(), undefined);
    setDraft('');
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Please pick an image under 2 MB for fast peer-to-peer transfer.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Image = reader.result as string;
      transmitMessage(undefined, base64Image);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleClearChat = () => {
    if (!selectedUser) return;
    const key = selectedUser.toLowerCase();
    setMessagesByUser((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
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
          PeerJS P2P chat saved locally in your browser via IndexedDB — zero server database bloat.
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
            const savedCount = (messagesByUser[u.username.toLowerCase()] || []).length;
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
                {savedCount > 0 && (
                  <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>({savedCount})</span>
                )}
              </button>
            );
          })
        )}
      </div>

      {!selectedUser ? (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: '#71767b' }}>
          Select a user above to view saved messages or start a live peer-to-peer chat!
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
              justifyContent: 'space-between',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <UserCheck size={16} color="#1d9bf0" /> Chatting with @{selectedUser}
            </span>

            {activeMessages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear local IndexedDB chat history"
                style={{
                  background: 'none',
                  border: '1px solid #2f3336',
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={12} /> Clear Chat
              </button>
            )}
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
                No messages yet with @{selectedUser}. Send a message or image!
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
                  {m.imageData && (
                    <img
                      src={m.imageData}
                      alt="P2P attachment"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '260px',
                        borderRadius: '10px',
                        marginBottom: m.text ? '6px' : '0',
                        display: 'block',
                      }}
                    />
                  )}
                  {m.text && (
                    <div style={{ fontSize: '0.95rem', wordBreak: 'break-word' }}>{m.text}</div>
                  )}
                  <div style={{ fontSize: '0.7rem', opacity: 0.75, marginTop: '4px', textAlign: 'right' }}>
                    {m.time}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #202327',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              background: '#000',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileUpload}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Send Image File (P2P)"
              style={{
                background: 'rgba(29, 155, 240, 0.14)',
                border: '1px solid rgba(29, 155, 240, 0.35)',
                color: '#1d9bf0',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <ImageIcon size={18} />
            </button>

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
