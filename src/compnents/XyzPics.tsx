import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { containsProfanity } from '../profanity';
import { Heart, Plus, X, Crown, Upload } from 'lucide-react';

interface XyzPicsProps {
  posts: any[];
  currentUserId: string;
  onOpenProfile: (userId: string) => void;
  onRefresh: () => void;
}

export default function XyzPics({
  posts,
  currentUserId,
  onOpenProfile,
  onRefresh,
}: XyzPicsProps) {
  const picPosts = posts.filter((p) => Boolean(p.image_url));
  const [visibleCount, setVisibleCount] = useState<number>(5);
  const shownPics = picPosts.slice(0, visibleCount);

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'xyz_pics_unsigned');

      const res = await fetch(
        'https://api.cloudinary.com/v1_1/dkew2i36/image/upload',
        { method: 'POST', body: formData }
      );
      const data = await res.json();
      if (data.secure_url) {
        setImageUrlInput(data.secure_url);
      } else {
        alert(data.error?.message || 'Upload failed. Check your Cloudinary unsigned preset.');
      }
    } catch {
      alert('Network error while uploading image.');
    }
    setUploading(false);
  };
  const handlePublishPic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrlInput.trim()) {
      alert('Upload an image or paste an image URL first.');
      return;
    }

    const cleanCaption = caption.trim() || '#XyzPics';
    if (containsProfanity(cleanCaption)) {
      alert('Your caption contains inappropriate language.');
      return;
    }

    const finalContent = cleanCaption.toLowerCase().includes('#xyzpics')
      ? cleanCaption
      : `${cleanCaption} #XyzPics`;

    const { error } = await supabase.from('posts').insert({
      content: finalContent.slice(0, 280),
      image_url: imageUrlInput.trim(),
      user_id: currentUserId,
    });

    if (error) {
      alert('Could not publish XyzPic: ' + error.message);
    } else {
      setCaption('');
      setImageUrlInput('');
      setShowPublishModal(false);
      onRefresh();
    }
  };

  const handleToggleLike = async (post: any) => {
    const alreadyLiked = (post.likes || []).some((l: any) => l.user_id === currentUserId);
    if (alreadyLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', currentUserId)
        .eq('post_id', post.id);
    } else {
      await supabase
        .from('likes')
        .insert({ user_id: currentUserId, post_id: post.id });
    }
    onRefresh();
  };

  return (
    <div style={{ position: 'relative', height: 'calc(100vh - 2px)', background: '#000' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          padding: '12px 16px',
          background: 'rgba(0, 0, 0, 0.78)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #202327',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div className="logo" style={{ fontWeight: 900, fontSize: '1.15rem', letterSpacing: '-0.4px' }}>
          XyzPics <span style={{ color: '#1d9bf0', fontSize: '0.82rem', fontWeight: 700 }}>· Boards</span>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setShowPublishModal(true)}
          style={{
            padding: '7px 14px',
            fontSize: '0.85rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Plus size={16} /> Publish Pic
        </button>
      </div>
      {picPosts.length === 0 ? (
        <div style={{ padding: '80px 20px', textAlign: 'center', color: '#71767b' }}>
          No XyzPics yet! Tap <strong>Publish Pic</strong> to share the first visual post.
        </div>
      ) : (
        <div
          style={{
            height: 'calc(100vh - 60px)',
            overflowY: 'scroll',
            scrollSnapType: 'y mandatory',
          }}
        >
          {shownPics.map((post, index) => {
            const isOwner = post.profiles?.role === 'owner';
            const liked = (post.likes || []).some((l: any) => l.user_id === currentUserId);
            const likeCount = (post.likes || []).length;

            return (
              <div
                key={post.id}
                style={{
                  height: 'calc(100vh - 60px)',
                  scrollSnapAlign: 'start',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#050608',
                  borderBottom: '1px solid #16181c',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={post.image_url}
                  alt={post.content}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: '48px 18px 20px 18px',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 100%)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    gap: '12px',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      onClick={() => onOpenProfile(post.user_id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: 800,
                        fontSize: '0.98rem',
                        cursor: 'pointer',
                        marginBottom: '6px',
                      }}
                    >
                      <span>{isOwner ? '♛' : post.profiles?.avatar || '🚀'}</span>
                      <span>@{post.profiles?.username}</span>
                      {isOwner && <Crown size={15} color="#ffd400" />}
                    </div>
                    <div style={{ fontSize: '0.92rem', color: '#e5e7eb', lineHeight: 1.4 }}>
                      {post.content.replace(/^\[pic\]\s*/i, '')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post)}
                      style={{
                        background: 'rgba(0,0,0,0.6)',
                        border: '1px solid #2f3336',
                        color: liked ? '#f91880' : '#fff',
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Heart size={20} fill={liked ? '#f91880' : 'none'} />
                      <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{likeCount}</span>
                    </button>

                    <div style={{ fontSize: '0.72rem', color: '#9ca3af', fontWeight: 700 }}>
                      {index + 1}/{picPosts.length}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {visibleCount < picPosts.length && (
            <div
              style={{
                scrollSnapAlign: 'start',
                padding: '36px 20px',
                textAlign: 'center',
                background: '#000',
              }}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() => setVisibleCount((prev) => prev + 5)}
              >
                Load More ({picPosts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {showPublishModal && (
        <div
          onClick={() => setShowPublishModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 80,
          }}
        >
          <form
            onSubmit={handlePublishPic}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#0d0f13',
              border: '1px solid #2f3336',
              borderRadius: '20px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 800, fontSize: '1.08rem' }}>Publish to XyzPics</span>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <label
              style={{
                border: '1px dashed #1d9bf0',
                background: 'rgba(29, 155, 240, 0.08)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                cursor: 'pointer',
                color: '#1d9bf0',
                fontWeight: 700,
                fontSize: '0.9rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Upload size={22} />
              <span>{uploading ? 'Uploading to Cloudinary...' : 'Tap to Upload Image File'}</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>

            <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#71767b' }}>
              — OR paste a direct image URL —
            </div>

            <input
              type="url"
              placeholder="https://example.com"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
            />

            {imageUrlInput && (
              <img
                src={imageUrlInput}
                alt="Preview"
                style={{
                  maxHeight: '180px',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: '1px solid #202327',
                }}
              />
            )}

            <input
              type="text"
              maxLength={240}
              placeholder="Write a caption for your XyzPic..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />

            <button type="submit" className="btn-primary" disabled={uploading}>
              {uploading ? 'Please wait...' : 'Publish XyzPic'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
