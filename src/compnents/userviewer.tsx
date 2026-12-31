import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { ArrowLeft, Calendar, Crown, Edit3, Check, X, UserPlus, UserCheck } from 'lucide-react';
import PostCard from './PostCard';

interface UserViewerProps {
  targetUserId: string;
  currentUserId: string;
  isStaff: boolean;
  onBack: () => void;
  onSelectUser: (userId: string) => void;
  onProfileUpdated: () => void;
}

const PRESET_AVATARS = [
  '🚀', '🔥', '⚡', '💎', '🌙', '🛸',
 
  '👾', '🎮', '🎧', '💻', '🤖', '🕹️',
  '🏀', '⚽', '🏆', '🎯',  '🎨',
  '🌊', '🌋', '❄️', '🌪️', '☀️', '🪐',
   '👑', '⭐', '💫',
];

export default function UserViewer({
  targetUserId,
  currentUserId,
  isStaff,
  onBack,
  onSelectUser,
  onProfileUpdated,
}: UserViewerProps) {
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(5);
  const [loading, setLoading] = useState(true);

  const [isFollowing, setIsFollowing] = useState(false);
  const [followersList, setFollowersList] = useState<any[]>([]);
  const [followingList, setFollowingList] = useState<any[]>([]);
  const [followModal, setFollowModal] = useState<'followers' | 'following' | null>(null);
  const [followVisibleCount, setFollowVisibleCount] = useState<number>(5);

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [bannerColor, setBannerColor] = useState('#1d9bf0');
  const [avatar, setAvatar] = useState('🚀');
  const [saving, setSaving] = useState(false);

  const isOwnProfile = targetUserId === currentUserId;

  useEffect(() => {
    setVisibleCount(5);
    setFollowVisibleCount(5);
    loadProfileAndPosts();
    setIsEditing(false);
    setFollowModal(null);
  }, [targetUserId]);
   const loadProfileAndPosts = async () => {
    setLoading(true);

    const [
      { data: prof },
      { data: rawPosts },
      { data: allProfs },
      { data: rawFollowers },
      { data: rawFollowing },
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', targetUserId).single(),
      supabase
        .from('posts')
        .select('id, content, image_url, user_id, created_at')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase.from('profiles').select('id, username, role, avatar'),
      supabase.from('follows').select('follower_id').eq('following_id', targetUserId),
      supabase.from('follows').select('following_id').eq('follower_id', targetUserId),
    ]);

    if (prof) {
      setUserProfile(prof);
      setDisplayName(prof.display_name || prof.username);
      setBio(prof.bio || '');
      setBannerColor(prof.banner_color || '#1d9bf0');
      setAvatar(prof.avatar || '🚀');
    }

    const regularUserPosts = (rawPosts || []).filter((post: any) => {
      const text = typeof post.content === 'string' ? post.content.toLowerCase() : '';
      return !text.startsWith('[pic]') && !text.includes('#xyzpics');
    });

    const postIds = regularUserPosts.map((p: any) => p.id);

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

    const profMap = new Map((allProfs || []).map((p: any) => [p.id, p]));
    const authorInfo = prof
      ? { username: prof.username, role: prof.role, avatar: prof.avatar }
      : { username: 'user', role: 'user', avatar: '🚀' };

    const enrichedPosts = regularUserPosts.map((post: any) => ({
      ...post,
      profiles: authorInfo,
      likes: (postLikes || []).filter((l: any) => l.post_id === post.id),
      replies: (postReplies || [])
        .filter((r: any) => r.post_id === post.id)
        .map((r: any) => ({
          ...r,
          profiles: profMap.get(r.user_id) || { username: 'user' },
        })),
    }));

    setUserPosts(enrichedPosts);

    const fList = (rawFollowers || []).map((f: any) => ({
      follower_id: f.follower_id,
      profiles: profMap.get(f.follower_id) || null,
    }));

    const fgList = (rawFollowing || []).map((f: any) => ({
      following_id: f.following_id,
      profiles: profMap.get(f.following_id) || null,
    }));

    setFollowersList(fList);
    setFollowingList(fgList);
    setIsFollowing(fList.some((f: any) => f.follower_id === currentUserId));
    setLoading(false);
  };


  const handleToggleFollow = async () => {
    if (isOwnProfile) return;
    if (isFollowing) {
      setIsFollowing(false);
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', currentUserId)
        .eq('following_id', targetUserId);
    } else {
      setIsFollowing(true);
      await supabase
        .from('follows')
        .insert({ follower_id: currentUserId, following_id: targetUserId });
    }
    loadProfileAndPosts();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnProfile) return;
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName.trim() || userProfile?.username,
        bio: bio.trim(),
        banner_color: bannerColor,
        avatar: userProfile?.role === 'owner' ? '♛' : avatar,
      })
      .eq('id', currentUserId);

    setSaving(false);
    if (error) {
      alert('Failed to update profile: ' + error.message);
    } else {
      setIsEditing(false);
      loadProfileAndPosts();
      onProfileUpdated();
    }
  };
  if (loading) {
    return (
      <div className="header">
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          <ArrowLeft size={20} /> Loading Profile...
        </button>
      </div>
    );
  }

  if (!userProfile) return null;

  const joinedDate = new Date(userProfile.created_at).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const isOwner = userProfile.role === 'owner';
  const shownPosts = userPosts.slice(0, visibleCount);

  return (
    <div>
      <div className="header" style={{ justifyContent: 'flex-start', gap: '16px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: 'none',
            color: '#fff',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>
            {userProfile.display_name || userProfile.username}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#71767b', fontWeight: 400 }}>
            {userPosts.length} {userPosts.length === 1 ? 'Post' : 'Posts'}
          </div>
        </div>
      </div>

      <div
        style={{
          height: '140px',
          background: `linear-gradient(135deg, ${userProfile.banner_color || '#1d9bf0'} 0%, #090a0f 100%)`,
          borderBottom: '1px solid #202327',
        }}
      />

      <div style={{ padding: '0 20px 20px 20px', borderBottom: '1px solid #202327' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-42px', marginBottom: '14px' }}>
          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              background: '#0a0b0d',
              border: isOwner ? '3px solid #ffd400' : '3px solid #2f3336',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.2rem',
              fontWeight: 900,
              color: isOwner ? '#ffd400' : '#fff',
            }}
          >
            {isOwner ? '♛' : userProfile.avatar || '🚀'}
          </div>

          {isOwnProfile ? (
            !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  color: '#fff',
                  border: '1px solid #33383f',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Edit3 size={15} /> Edit Profile
              </button>
            )
          ) : (
            <button
              onClick={handleToggleFollow}
              className={isFollowing ? 'btn-following' : 'btn-primary'}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              {isFollowing ? <><UserCheck size={16} /> Following</> : <><UserPlus size={16} /> Follow</>}
            </button>
          )}
        </div>
        {isEditing && isOwnProfile ? (
          <form
            onSubmit={handleSaveProfile}
            style={{
              background: '#121418',
              border: '1px solid #202327',
              padding: '16px',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1d9bf0' }}>Edit Your Profile</div>

            {!isOwner && (
              <>
                <label style={{ fontSize: '0.82rem', color: '#71767b' }}>Choose Avatar</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {PRESET_AVATARS.map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setAvatar(item)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: avatar === item ? 'rgba(29, 155, 240, 0.25)' : '#050608',
                        border: avatar === item ? '2px solid #1d9bf0' : '1px solid #202327',
                        fontSize: '1.2rem',
                        cursor: 'pointer',
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </>
            )}

            <input
              type="text"
              maxLength={32}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display Name"
            />
            <textarea
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write something about yourself..."
              style={{
                background: '#050608',
                color: '#fff',
                border: '1px solid #202327',
                borderRadius: '10px',
                padding: '10px',
                minHeight: '75px',
                resize: 'none',
                outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              {['#1d9bf0', '#ffd400', '#f4212e', '#10b981', '#8b5cf6', '#ec4899'].map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setBannerColor(color)}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: color,
                    border: bannerColor === color ? '3px solid #fff' : 'none',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  background: 'transparent',
                  color: '#71767b',
                  border: '1px solid #2f3336',
                  padding: '8px 14px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <X size={15} /> Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Check size={15} /> {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>
                {userProfile.display_name || userProfile.username}
              </span>
              {isOwner && <Crown size={18} color="#ffd400" />}
              {userProfile.role !== 'user' && (
                <span className={`badge badge-${userProfile.role}`}>{userProfile.role}</span>
              )}
              {userProfile.is_banned && <span className="badge badge-admin">BANNED</span>}
            </div>

            <div style={{ color: '#71767b', fontSize: '0.95rem' }}>@{userProfile.username}</div>

            {userProfile.bio && (
              <p style={{ marginTop: '6px', color: '#e2e8f0', lineHeight: 1.45, fontSize: '0.98rem' }}>
                {userProfile.bio}
              </p>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#71767b', fontSize: '0.85rem', marginTop: '6px' }}>
              <Calendar size={15} /> Joined {joinedDate}
            </div>

            <div style={{ display: 'flex', gap: '18px', marginTop: '8px', fontSize: '0.92rem' }}>
              <span
                onClick={() => {
                  setFollowVisibleCount(5);
                  setFollowModal(followModal === 'following' ? null : 'following');
                }}
                style={{ cursor: 'pointer', color: '#71767b' }}
              >
                <strong style={{ color: '#fff' }}>{followingList.length}</strong> Following
              </span>
              <span
                onClick={() => {
                  setFollowVisibleCount(5);
                  setFollowModal(followModal === 'followers' ? null : 'followers');
                }}
                style={{ cursor: 'pointer', color: '#71767b' }}
              >
                <strong style={{ color: '#fff' }}>{followersList.length}</strong> Followers
              </span>
            </div>
            {followModal && (() => {
              const activeFollowList = followModal === 'followers' ? followersList : followingList;
              const shownFollowList = activeFollowList.slice(0, followVisibleCount);

              return (
                <div style={{ marginTop: '10px', background: '#121418', border: '1px solid #202327', borderRadius: '14px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 700, fontSize: '0.9rem', color: '#1d9bf0' }}>
                    <span>
                      {followModal === 'followers' ? 'Followers' : 'Following'} ({activeFollowList.length})
                    </span>
                    <button onClick={() => setFollowModal(null)} style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer' }}>✕</button>
                  </div>

                  {activeFollowList.length === 0 ? (
                    <div style={{ color: '#71767b', fontSize: '0.85rem' }}>No users yet.</div>
                  ) : (
                    <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {shownFollowList.map((item: any, idx: number) => {
                        const u = item.profiles;
                        if (!u) return null;
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              setFollowModal(null);
                              onSelectUser(u.id);
                            }}
                            style={{ padding: '8px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                          >
                            <span style={{ fontWeight: 700, color: '#fff' }}>@{u.username}</span>
                            {u.role !== 'user' && <span className={`badge badge-${u.role}`}>{u.role}</span>}
                          </div>
                        );
                      })}

                      {followVisibleCount < activeFollowList.length && (
                        <button
                          type="button"
                          className="load-more-comments-btn"
                          onClick={() => setFollowVisibleCount((prev) => prev + 5)}
                        >
                          Load More ({activeFollowList.length - followVisibleCount} remaining)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>
      {userPosts.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
          @{userProfile.username} hasn't posted anything yet.
        </div>
      ) : (
        <>
          {shownPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId}
              isStaff={isStaff}
              onOpenProfile={onSelectUser}
              onRefresh={loadProfileAndPosts}
            />
          ))}

          {visibleCount < userPosts.length && (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              <button
                className="btn-primary"
                onClick={() => setVisibleCount((prev) => prev + 5)}
              >
                Load More ({userPosts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
