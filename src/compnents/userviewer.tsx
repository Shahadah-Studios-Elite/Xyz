import React, { useEffect, useState } from 'react';
import { supabase, Role } from '../supabaseClient';
import { ArrowLeft, Calendar, Crown, Edit3, Check, X, Trash2 } from 'lucide-react';

interface UserViewerProps {
  targetUserId: string;
  currentUserId: string;
  isStaff: boolean;
  onBack: () => void;
  onProfileUpdated: () => void;
}

interface FullProfile {
  id: string;
  username: string;
  display_name?: string;
  bio?: string;
  banner_color?: string;
  role: Role;
  is_banned: boolean;
  created_at: string;
}

export default function UserViewer({
  targetUserId,
  currentUserId,
  isStaff,
  onBack,
  onProfileUpdated,
}: UserViewerProps) {
  const [userProfile, setUserProfile] = useState<FullProfile | null>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [bannerColor, setBannerColor] = useState('#1d9bf0');
  const [saving, setSaving] = useState(false);

  const isOwnProfile = targetUserId === currentUserId;

  useEffect(() => {
    loadProfileAndPosts();
    setIsEditing(false);
  }, [targetUserId]);

  const loadProfileAndPosts = async () => {
    setLoading(true);
    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .single();

    if (prof) {
      setUserProfile(prof);
      setDisplayName(prof.display_name || prof.username);
      setBio(prof.bio || '');
      setBannerColor(prof.banner_color || '#1d9bf0');
    }

    const { data: posts } = await supabase
      .from('posts')
      .select('*, profiles(username, role)')
      .eq('user_id', targetUserId)
      .order('created_at', { ascending: false });

    if (posts) setUserPosts(posts);
    setLoading(false);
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

  const handleDeletePost = async (postId: string) => {
    await supabase.from('posts').delete().eq('id', postId);
    loadProfileAndPosts();
  };

  if (loading) {
    return (
      <div>
        <div className="header">
          <button
            onClick={onBack}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            <ArrowLeft size={20} /> Loading Profile...
          </button>
        </div>
      </div>
    );
  }

  if (!userProfile) return null;

  const joinedDate = new Date(userProfile.created_at).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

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
          title="Back"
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
          position: 'relative',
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
              border: userProfile.role === 'owner' ? '3px solid #ffd400' : '3px solid #000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 900,
              color: userProfile.role === 'owner' ? '#ffd400' : '#1d9bf0',
              boxShadow: '0 6px 20px rgba(0,0,0,0.7)',
              zIndex: 2,
            }}
          >
            {userProfile.role === 'owner' ? '♛' : userProfile.username.charAt(0).toUpperCase()}
          </div>

          {isOwnProfile && !isEditing && (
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

            <label style={{ fontSize: '0.82rem', color: '#71767b' }}>Display Name</label>
            <input
              type="text"
              maxLength={32}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display Name"
            />

            <label style={{ fontSize: '0.82rem', color: '#71767b' }}>Bio</label>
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

            <label style={{ fontSize: '0.82rem', color: '#71767b' }}>Banner Accent Color</label>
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

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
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
              {userProfile.role === 'owner' && <Crown size={18} color="#ffd400" />}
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#71767b', fontSize: '0.85rem', marginTop: '8px' }}>
              <Calendar size={15} /> Joined {joinedDate}
            </div>
          </div>
        )}
      </div>

      {userPosts.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
          @{userProfile.username} hasn't posted anything yet.
        </div>
      ) : (
        userPosts.map((post) => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <div className="username">
                @{post.profiles?.username}
                {post.profiles?.role === 'owner' && <Crown size={16} color="#ffd400" />}
                {post.profiles?.role !== 'user' && (
                  <span className={`badge badge-${post.profiles?.role}`}>{post.profiles?.role}</span>
                )}
              </div>

              {(isStaff || post.user_id === currentUserId) && (
                <button
                  onClick={() => handleDeletePost(post.id)}
                  style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer' }}
                  title="Delete Post"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <p>{post.content}</p>
          </div>
        ))
      )}
    </div>
  );
}
