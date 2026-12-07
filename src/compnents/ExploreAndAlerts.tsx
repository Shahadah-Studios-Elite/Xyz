import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Search, Flame, Users, Heart, MessageCircle, UserPlus, Crown } from 'lucide-react';
import PostCard from './PostCard';

interface ExploreProps {
  currentUserId: string;
  isStaff: boolean;
  onOpenProfile: (userId: string) => void;
}

export function ExploreView({ currentUserId, isStaff, onOpenProfile }: ExploreProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'trending' | 'people'>('trending');
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    loadExploreData();
  }, []);

  const loadExploreData = async () => {
    const { data: postData } = await supabase
      .from('posts')
      .select('*, profiles(username, role), likes(user_id), replies(id, content, user_id, created_at, profiles(username))')
      .order('created_at', { ascending: false });

    if (postData) {
      // Sort trending posts by most likes first
      const sorted = [...postData].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
      setPosts(sorted);
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (userData) setUsers(userData);
  };

  const q = query.toLowerCase().trim();
  const filteredPosts = q
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.profiles?.username?.toLowerCase().includes(q)
      )
    : posts;

  const filteredUsers = q
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          (u.display_name && u.display_name.toLowerCase().includes(q)) ||
          (u.bio && u.bio.toLowerCase().includes(q))
      )
    : users;

  return (
    <div>
      <div className="header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}>
        <div className="search-bar-wrap">
          <Search size={18} color="#71767b" />
          <input
            type="text"
            placeholder="Search Xyz posts or @people..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ border: 'none', background: 'transparent', width: '100%', padding: '4px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className={`tab-pill ${tab === 'trending' ? 'active' : ''}`}
            onClick={() => setTab('trending')}
          >
            <Flame size={15} /> Trending Posts
          </button>
          <button
            className={`tab-pill ${tab === 'people' ? 'active' : ''}`}
            onClick={() => setTab('people')}
          >
            <Users size={15} /> People ({filteredUsers.length})
          </button>
        </div>
      </div>

      {tab === 'trending' ? (
        filteredPosts.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
            No matching posts found.
          </div>
        ) : (
          filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId}
              isStaff={isStaff}
              onOpenProfile={onOpenProfile}
              onRefresh={loadExploreData}
            />
          ))
        )
      ) : (
        <div className="admin-panel">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className="user-row"
              onClick={() => onOpenProfile(u.id)}
              style={{ cursor: 'pointer' }}
            >
              <div>
                <div className="username">
                  @{u.username}
                  {u.role === 'owner' && <Crown size={15} color="#ffd400" />}
                  {u.role !== 'user' && <span className={`badge badge-${u.role}`}>{u.role}</span>}
                </div>
                {u.bio && (
                  <div style={{ fontSize: '0.85rem', color: '#71767b', marginTop: '4px', paddingLeft: '38px' }}>
                    {u.bio}
                  </div>
                )}
              </div>
              <span style={{ color: '#1d9bf0', fontSize: '0.85rem', fontWeight: 700 }}>View →</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface NotificationsProps {
  currentUserId: string;
  onOpenProfile: (userId: string) => void;
  onNotificationsRead: () => void;
}

export function NotificationsView({
  currentUserId,
  onOpenProfile,
  onNotificationsRead,
}: NotificationsProps) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAndMarkRead();
  }, []);

  const fetchAndMarkRead = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('notifications')
      .select('*, actor:profiles!notifications_actor_id_fkey(username, role), posts(content)')
      .eq('recipient_id', currentUserId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (data) setAlerts(data);
    setLoading(false);

    // Mark unread notifications as read
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', currentUserId)
      .eq('is_read', false);

    onNotificationsRead();
  };

  return (
    <div>
      <div className="header">Notifications</div>
      {loading ? (
        <div style={{ padding: '30px', textAlign: 'center', color: '#71767b' }}>Loading alerts...</div>
      ) : alerts.length === 0 ? (
        <div style={{ padding: '50px 20px', textAlign: 'center', color: '#71767b' }}>
          No notifications yet! When someone likes, replies, or follows you, it will appear here.
        </div>
      ) : (
        alerts.map((n) => (
          <div
            key={n.id}
            className="post-card"
            style={{
              background: !n.is_read ? 'rgba(29, 155, 240, 0.06)' : 'transparent',
              cursor: 'pointer',
            }}
            onClick={() => onOpenProfile(n.actor_id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {n.type === 'like' && <Heart size={20} color="#f91880" fill="#f91880" />}
              {n.type === 'reply' && <MessageCircle size={20} color="#1d9bf0" />}
              {n.type === 'follow' && <UserPlus size={20} color="#10b981" />}

              <div>
                <span style={{ fontWeight: 700, color: '#fff' }}>
                  @{n.actor?.username || 'Someone'}
                </span>{' '}
                <span style={{ color: '#d1d5db' }}>
                  {n.type === 'like' && 'liked your post'}
                  {n.type === 'reply' && 'replied to your post'}
                  {n.type === 'follow' && 'followed you'}
                </span>
                {n.posts?.content && (
                  <div style={{ color: '#71767b', fontSize: '0.88rem', marginTop: '4px' }}>
                    "{n.posts.content}"
                  </div>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
