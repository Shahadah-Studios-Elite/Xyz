import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { containsProfanity } from '../profanity';
import { Heart, MessageCircle, Trash2, Crown, Send, Bookmark, ExternalLink, X } from 'lucide-react';

interface PostCardProps {
  post: any;
  currentUserId: string;
  isStaff: boolean;
  isBookmarked?: boolean;
  onOpenProfile: (userId: string) => void;
  onSearchTag?: (tag: string) => void;
  onViewPost?: (postId: string | number) => void;
  onRefresh: () => void;
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d`;
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function PostCard({
  post,
  currentUserId,
  isStaff,
  isBookmarked = false,
  onOpenProfile,
  onSearchTag,
  onViewPost,
  onRefresh,
}: PostCardProps) {
  const likesList = post.likes || [];
  const repliesList = post.replies || [];

  const initialLiked = likesList.some((l: any) => l.user_id === currentUserId);
  const [liked, setLiked] = useState<boolean>(initialLiked);
  const [likeCount, setLikeCount] = useState<number>(likesList.length);
  const [bookmarked, setBookmarked] = useState<boolean>(isBookmarked);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  useEffect(() => {
    setBookmarked(isBookmarked);
  }, [isBookmarked]);

  useEffect(() => {
    if (!zoomedImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImage]);

  const [showReplies, setShowReplies] = useState<boolean>(false);
  const [visibleRepliesCount, setVisibleRepliesCount] = useState<number>(5);
  const [replyText, setReplyText] = useState<string>('');
  const [sendingReply, setSendingReply] = useState<boolean>(false);

  const handleToggleLike = async () => {
    if (liked) {
      setLiked(false);
      setLikeCount((c) => Math.max(0, c - 1));
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', currentUserId)
        .eq('post_id', post.id);
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
      await supabase
        .from('likes')
        .insert({ user_id: currentUserId, post_id: post.id });
    }
  };

  const handleToggleBookmark = async () => {
    if (bookmarked) {
      setBookmarked(false);
      await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', currentUserId)
        .eq('post_id', post.id);
    } else {
      setBookmarked(true);
      await supabase
        .from('bookmarks')
        .insert({ user_id: currentUserId, post_id: post.id });
    }
    onRefresh();
  };

  const handleOpenSinglePost = () => {
    if (onViewPost) {
      onViewPost(post.id);
    } else {
      window.location.hash = `#/posts/${encodeURIComponent(String(post.id))}`;
    }
  };

  const handleAddReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || sendingReply) return;

    if (containsProfanity(replyText)) {
      alert('Your reply contains inappropriate language.');
      return;
    }

    setSendingReply(true);

    const { error } = await supabase.from('replies').insert({
      post_id: post.id,
      user_id: currentUserId,
      content: replyText.trim(),
    });

    setSendingReply(false);
    if (error) {
      alert('Could not send reply (You may be banned).');
    } else {
      setReplyText('');
      setShowReplies(true);
      setVisibleRepliesCount((prev) => prev + 1);
      onRefresh();
    }
  };

  const handleDeletePost = async () => {
    await supabase.from('posts').delete().eq('id', post.id);
    onRefresh();
  };

  const handleDeleteReply = async (replyId: string) => {
    await supabase.from('replies').delete().eq('id', replyId);
    onRefresh();
  };

  const renderFormattedContent = (text: string) => {
    const parts = text.split(/([@#][a-zA-Z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('#') && part.length > 1) {
        return (
          <span
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              if (onSearchTag) onSearchTag(part);
            }}
            style={{
              color: '#1d9bf0',
              fontWeight: 600,
              cursor: onSearchTag ? 'pointer' : 'default',
            }}
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('@') && part.length > 1) {
        return (
          <span
            key={idx}
            data-mention={part.slice(1)}
            style={{
              color: '#1d9bf0',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };
  const relativeTime = formatRelativeTime(post.created_at);
  const fullDate = new Date(post.created_at).toLocaleString();

  const isOwner = post.profiles?.role === 'owner';
  const avatarSymbol = isOwner ? '♛' : post.profiles?.avatar || '🚀';
  const shownReplies = repliesList.slice(0, visibleRepliesCount);

  return (
    <div className="post-card">
      <div className="post-header">
        <div
          className="username"
          onClick={() => onOpenProfile(post.user_id)}
          style={{ cursor: 'pointer' }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: isOwner ? '#2b1d00' : '#12161f',
              border: isOwner ? '1px solid #ffd400' : '1px solid #2f3336',
              color: isOwner ? '#ffd400' : '#fff',
              fontSize: '0.95rem',
              flexShrink: 0,
            }}
          >
            {avatarSymbol}
          </span>
          @{post.profiles?.username}
          {isOwner && <Crown size={16} color="#ffd400" />}
          {post.profiles?.role && post.profiles?.role !== 'user' && (
            <span className={`badge badge-${post.profiles.role}`}>{post.profiles.role}</span>
          )}
          <span
            title={fullDate}
            style={{ color: '#71767b', fontWeight: 400, fontSize: '0.82rem' }}
          >
            · {relativeTime}
          </span>
        </div>

        {(isStaff || post.user_id === currentUserId) && (
          <button
            onClick={handleDeletePost}
            style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer' }}
            title="Delete Post"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <p>{renderFormattedContent(post.content)}</p>

      {post.image_url && (
        <div style={{ paddingLeft: '38px', marginTop: '6px' }}>
          <img
            src={post.image_url}
            alt="Post attachment"
            onClick={(e) => {
              e.stopPropagation();
              setZoomedImage(post.image_url);
            }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
            style={{
              maxWidth: '100%',
              maxHeight: '360px',
              borderRadius: '14px',
              border: '1px solid #202327',
              objectFit: 'cover',
              display: 'block',
              cursor: 'zoom-in',
            }}
          />
        </div>
      )}

      <div className="post-actions">
        <button
          className={`action-btn ${showReplies ? 'active-reply' : ''}`}
          onClick={() => {
            if (!showReplies) setVisibleRepliesCount(5);
            setShowReplies(!showReplies);
          }}
        >
          <MessageCircle size={17} />
          <span>{repliesList.length}</span>
        </button>

        <button
          className={`action-btn ${liked ? 'liked' : ''}`}
          onClick={handleToggleLike}
        >
          <Heart size={17} fill={liked ? '#f91880' : 'none'} />
          <span>{likeCount}</span>
        </button>

        <button
          className={`action-btn ${bookmarked ? 'active-reply' : ''}`}
          onClick={handleToggleBookmark}
          title={bookmarked ? 'Remove Bookmark' : 'Bookmark Post'}
        >
          <Bookmark size={17} fill={bookmarked ? '#1d9bf0' : 'none'} />
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={handleOpenSinglePost}
          title="View Post"
        >
          <ExternalLink size={16} />
          <span>View Post</span>
        </button>
      </div>

      {showReplies && (
        <div className="replies-box">
          <form onSubmit={handleAddReply} className="reply-form">
            <input
              type="text"
              placeholder="Post your reply..."
              maxLength={280}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ padding: '8px 14px' }}>
              <Send size={15} />
            </button>
          </form>

          {repliesList.length === 0 ? (
            <div style={{ color: '#71767b', fontSize: '0.85rem', padding: '6px 0' }}>
              No replies yet. Start the conversation!
            </div>
          ) : (
            <>
              {shownReplies.map((rep: any) => (
                <div key={rep.id} className="reply-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      onClick={() => onOpenProfile(rep.user_id)}
                      style={{ fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer', color: '#fff' }}
                    >
                      @{rep.profiles?.username || 'user'}
                      {rep.created_at && (
                        <span
                          title={new Date(rep.created_at).toLocaleString()}
                          style={{ color: '#71767b', fontWeight: 400, fontSize: '0.78rem', marginLeft: '6px' }}
                        >
                          · {formatRelativeTime(rep.created_at)}
                        </span>
                      )}
                    </span>
                    {(isStaff || rep.user_id === currentUserId) && (
                      <button
                        onClick={() => handleDeleteReply(rep.id)}
                        style={{ background: 'none', border: 'none', color: '#71767b', cursor: 'pointer' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: '0.92rem', color: '#d1d5db', marginTop: '3px' }}>
                    {renderFormattedContent(rep.content)}
                  </div>
                </div>
              ))}

              {visibleRepliesCount < repliesList.length && (
                <button
                  type="button"
                  className="load-more-comments-btn"
                  onClick={() => setVisibleRepliesCount((prev) => prev + 5)}
                >
                  Load More Comments ({repliesList.length - visibleRepliesCount} remaining)
                </button>
              )}
            </>
          )}
        </div>
      )}

      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded post image"
          onClick={(e) => {
            e.stopPropagation();
            setZoomedImage(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 100,
            cursor: 'zoom-out',
          }}
        >
          <button
            type="button"
            aria-label="Close image"
            onClick={(e) => {
              e.stopPropagation();
              setZoomedImage(null);
            }}
            style={{
              position: 'fixed',
              top: '18px',
              right: '18px',
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid #2f3336',
              color: '#fff',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
          <img
            src={zoomedImage}
            alt="Zoomed post attachment"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '94vw',
              maxHeight: '90vh',
              borderRadius: '14px',
              objectFit: 'contain',
              cursor: 'default',
            }}
          />
        </div>
      )}
    </div>
  );
}
