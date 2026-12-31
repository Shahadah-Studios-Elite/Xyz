import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import PostCard from './PostCard';
import { Search, UserPlus, UserCheck, Heart, MessageCircle, AtSign, Crown } from 'lucide-react';

interface ExploreProps {
  currentUserId: string;
  isStaff: boolean;
  initialQuery?: string;
  onOpenProfile: (userId: string) => void;
}

export function ExploreView({ currentUserId, isStaff, initialQuery = '', onOpenProfile }: ExploreProps) {
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<'posts' | 'users'>('posts');
  const [allPosts, setAllPosts] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [postsVisibleCount, setPostsVisibleCount] = useState<number>(5);
  const [usersVisibleCount, setUsersVisibleCount] = useState<number>(5);

  useEffect(() => {
    setQuery(initialQuery);
    if (initialQuery) setTab('posts');
  }, [initialQuery]);

  useEffect(() => {
    setPostsVisibleCount(5);
    setUsersVisibleCount(5);
  }, [query, tab]);

  useEffect(() => {
    loadExploreData();
  }, [currentUserId]);

  const loadExploreData = async () => {
    setLoading(true);

    const [{ data: rawPosts }, { data: profs }, { data: follows }] = await Promise.all([
      supabase
        .from('posts')
        .select('id, content, image_url, user_id, created_at')
        .order('created_at', { ascending: false })
        .limit(60),
      supabase
        .from('profiles')
        .select('id, username, display_name, bio, role, avatar')
        .order('created_at', { ascending: false }),
      supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', currentUserId),
    ]);

    const regularPosts = (rawPosts || []).filter((p: any) => {
      const text = typeof p.content === 'string' ? p.content.toLowerCase() : '';
      return !text.startsWith('[pic]') && !text.includes('#xyzpics');
    });

    const postIds = regularPosts.map((p: any) => p.id);

    const [{ data: postLikes }, { data: postReplies }] =
      postIds.length > 0
        ? await Promise.all([
            supabase.from('likes').select('user_id, post_id').in('post_id', postIds),
            supabase
              .from('replies')
              .select('id, post_id, user_id, content, created_at')
              .in('post_id', postIds)
              .order('created_at', { ascending: true }),
          ])
        : [{ data: [] }, { data: [] }];

    const profMap = new Map((profs || []).map((p: any) => [p.id, p]));

    const enrichedPosts = regularPosts.map((post: any) => ({
      ...post,
      profiles: profMap.get(post.user_id) || { username: 'user', role: 'user', avatar: '🚀' },
      likes: (postLikes || []).filter((l: any) => l.post_id === post.id),
      replies: (postReplies || [])
        .filter((r: any) => r.post_id === post.id)
        .map((r: any) => ({
          ...r,
          profiles: profMap.get(r.user_id) || { username: 'user' },
        })),
    }));

    setAllPosts(enrichedPosts);
    setAllUsers(profs || []);
    setFollowingIds((follows || []).map((f: any) => f.following_id));
    setLoading(false);
  };


  const handleToggleFollow = async (targetUserId: string) => {
    const isFollowing = followingIds.includes(targetUserId);
    if (isFollowing) {
      setFollowingIds((prev) => prev.filter((id) => id !== targetUserId));
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', currentUserId)
        .eq('following_id', targetUserId);
    } else {
      setFollowingIds((prev) => [...prev, targetUserId]);
      await supabase
        .from('follows')
        .insert({ follower_id: currentUserId, following_id: targetUserId });
    }
  };
  const q = query.trim().toLowerCase();

  const filteredPosts = q
    ? allPosts.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.profiles?.username?.toLowerCase().includes(q)
      )
    : allPosts;

  const filteredUsers = q
    ? allUsers.filter(
        (u) =>
          u.username?.toLowerCase().includes(q) ||
          u.display_name?.toLowerCase().includes(q) ||
          u.bio?.toLowerCase().includes(q)
      )
    : allUsers;

  const shownPosts = filteredPosts.slice(0, postsVisibleCount);
  const shownUsers = filteredUsers.slice(0, usersVisibleCount);

  return (
    <div>
      <div className="header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#121418', border: '1px solid #202327', borderRadius: '9999px', padding: '8px 16px' }}>
          <Search size={18} color="#71767b" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Xyz posts, #hashtags, or @people..."
            style={{ background: 'transparent', border: 'none', padding: 0, flex: 1, fontSize: '0.95rem' }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              Clear
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className={`tab-pill ${tab === 'posts' ? 'active' : ''}`}
            onClick={() => setTab('posts')}
          >
            Posts ({filteredPosts.length})
          </button>
          <button
            className={`tab-pill ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            People ({filteredUsers.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
          Loading Explore...
        </div>
      ) : tab === 'posts' ? (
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
                onSearchTag={(tag) => setQuery(tag)}
                onRefresh={loadExploreData}
              />
            ))}

            {postsVisibleCount < filteredPosts.length && (
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setPostsVisibleCount((prev) => prev + 5)}
                >
                  Load More ({filteredPosts.length - postsVisibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )
      ) : filteredUsers.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
          No matching users found.
        </div>
      ) : (
        <>
          {shownUsers.map((u) => {
            const isMe = u.id === currentUserId;
            const isFollowing = followingIds.includes(u.id);
            const isOwner = u.role === 'owner';

            return (
              <div
                key={u.id}
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid #202327',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div
                  onClick={() => onOpenProfile(u.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: isOwner ? '#2b1d00' : '#12161f',
                      border: isOwner ? '2px solid #ffd400' : '1px solid #2f3336',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.3rem',
                      color: isOwner ? '#ffd400' : '#fff',
                      flexShrink: 0,
                    }}
                  >
                    {isOwner ? '♛' : u.avatar || '🚀'}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#fff' }}>
                      <span>{u.display_name || u.username}</span>
                      {isOwner && <Crown size={15} color="#ffd400" />}
                      {u.role !== 'user' && (
                        <span className={`badge badge-${u.role}`}>{u.role}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#71767b' }}>@{u.username}</div>
                    {u.bio && (
                      <div style={{ fontSize: '0.88rem', color: '#d1d5db', marginTop: '4px' }}>{u.bio}</div>
                    )}
                  </div>
                </div>

                {!isMe && (
                  <button
                    onClick={() => handleToggleFollow(u.id)}
                    className={isFollowing ? 'btn-following' : 'btn-primary'}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
                  >
                    {isFollowing ? <><UserCheck size={15} /> Following</> : <><UserPlus size={15} /> Follow</>}
                  </button>
                )}
              </div>
            );
          })}

          {usersVisibleCount < filteredUsers.length && (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setUsersVisibleCount((prev) => prev + 5)}
              >
                Load More ({filteredUsers.length - usersVisibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
interface NotificationsProps {
  currentUserId: string;
  onOpenProfile: (userId: string) => void;
  onNotificationsRead: () => void;
}

export function NotificationsView({ currentUserId, onOpenProfile, onNotificationsRead }: NotificationsProps) {
  const [items, setItems] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setVisibleCount(5);
    loadNotifications();
  }, [currentUserId]);

  const loadNotifications = async () => {
    setLoading(true);
    const { data: rawNotifs } = await supabase
      .from('notifications')
      .select('id, actor_id, type, is_read, created_at')
      .eq('recipient_id', currentUserId)
      .order('created_at', { ascending: false })
      .limit(50);

    const { data: profs } = await supabase
      .from('profiles')
      .select('id, username, role, avatar');

    const profMap = new Map((profs || []).map((p: any) => [p.id, p]));

    const enriched = (rawNotifs || []).map((n: any) => ({
      ...n,
      actor: profMap.get(n.actor_id) || { username: 'someone', role: 'user', avatar: '🚀' },
    }));

    setItems(enriched);
    setLoading(false);

    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', currentUserId)
      .eq('is_read', false);

    onNotificationsRead();
  };

  const getNotificationLabel = (type: string) => {
    switch (type) {
      case 'like':
        return { text: 'liked your post', icon: <Heart size={18} color="#f91880" fill="#f91880" /> };
      case 'reply':
        return { text: 'replied to your post', icon: <MessageCircle size={18} color="#1d9bf0" /> };
      case 'follow':
        return { text: 'followed you', icon: <UserPlus size={18} color="#10b981" /> };
      case 'mention':
        return { text: 'mentioned you in a post', icon: <AtSign size={18} color="#ffd400" /> };
      default:
        return { text: 'interacted with you', icon: <Heart size={18} color="#1d9bf0" /> };
    }
  };

  const shownItems = items.slice(0, visibleCount);

  return (
    <div>
      <div className="header">Notifications ({items.length})</div>

      {loading ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
          Loading notifications...
        </div>
      ) : items.length === 0 ? (
        <div style={{ padding: '50px 20px', textAlign: 'center', color: '#71767b' }}>
          No notifications yet. Likes, replies, follows, and @mentions will show up here!
        </div>
      ) : (
        <>
          {shownItems.map((n) => {
            const info = getNotificationLabel(n.type);
            const dateStr = new Date(n.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={n.id}
                onClick={() => onOpenProfile(n.actor_id)}
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid #202327',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  cursor: 'pointer',
                  background: n.is_read ? 'transparent' : 'rgba(29, 155, 240, 0.06)',
                }}
              >
                <div style={{ flexShrink: 0 }}>{info.icon}</div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.95rem', color: '#e5e7eb' }}>
                    <strong style={{ color: '#fff' }}>@{n.actor?.username}</strong> {info.text}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#71767b', marginTop: '3px' }}>{dateStr}</div>
                </div>
              </div>
            );
          })}

          {visibleCount < items.length && (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setVisibleCount((prev) => prev + 5)}
              >
                Load More ({items.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
