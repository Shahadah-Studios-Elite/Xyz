import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Search, Flame, Users, Heart, MessageCircle, UserPlus, Crown } from 'lucide-react';
import PostCard from './PostCard';

interface ExploreProps {
  currentUserId: string;
  isStaff: boolean;
  initialQuery?: string;
  onOpenProfile: (userId: string) => void;
}

export function ExploreView({
  currentUserId,
  isStaff,
  initialQuery = '',
  onOpenProfile,
}: ExploreProps) {
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<'trending' | 'people'>('trending');
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(5);

  useEffect(() => {
    setQuery(initialQuery);
    setVisibleCount(5);
    if (initialQuery) setTab('trending');
  }, [initialQuery]);

  useEffect(() => {
    loadExploreData();
  }, []);

  const loadExploreData = async () => {
    const { data: rawPosts } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: allProfs } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: allLikes } = await supabase.from('likes').select('user_id, post_id');
    const { data: allReplies } = await supabase
      .from('replies')
      .select('*')
      .order('created_at', { ascending: true });

    const profMap = new Map((allProfs || []).map((p: any) => [p.id, p]));

    const enrichedPosts = (rawPosts || []).map((post: any) => ({
      ...post,
      profiles: profMap.get(post.user_id) || { username: 'user', role: 'user', avatar: '🚀' },
      likes: (allLikes || []).filter((l: any) => l.post_id === post.id),
      replies: (allReplies || [])
        .filter((r: any) => r.post_id === post.id)
        .map((r: any) => ({
          ...r,
          profiles: profMap.get(r.user_id) || { username: 'user' },
        })),
    }));

    const sorted = [...enrichedPosts].sort(
      (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)
    );

    setPosts(sorted);
    if (allProfs) setUsers(allProfs);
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

  const shownPosts = filteredPosts.slice(0, visibleCount);

  return (
    <div>
      <div className="header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}>
        <div className="search-bar-wrap">
          <Search size={18} color="#71767b" />
          <input
            type="text"
            placeholder="Search Xyz posts, #hashtags or @people..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(5);
            }}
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
          <>
            {shownPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={currentUserId}
                isStaff={isStaff}
                onOpenProfile={onOpenProfile}
                onSearchTag={(tag) => {
                  setQuery(tag);
                  setVisibleCount(5);
                }}
                onRefresh={loadExploreData}
              />
            ))}

            {visibleCount < filteredPosts.length && (
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <button
                  className="btn-primary"
                  onClick={() => setVisibleCount((prev) => prev + 5)}
                >
                  Load More ({filteredPosts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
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

    const { data: rawAlerts } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', currentUserId)
      .order('created_at', { ascending: false })
      .limit(50);

    const { data: allProfs } = await supabase.from('profiles').select('id, username, role');
    const { data: allPosts } = await supabase.from('posts').select('id, content');

    const profMap = new Map((allProfs || []).map((p: any) => [p.id, p]));
    const postMap = new Map((allPosts || []).map((p: any) => [p.id, p]));

    const enrichedAlerts = (rawAlerts || []).map((n: any) => ({
      ...n,
      actor: profMap.get(n.actor_id) || { username: 'Someone', role: 'user' },
      posts: n.post_id ? postMap.get(n.post_id) || null : null,
    }));

    setAlerts(enrichedAlerts);
    setLoading(false);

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
