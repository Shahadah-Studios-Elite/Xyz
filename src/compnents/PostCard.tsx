import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Heart, MessageCircle, Trash2, Crown, Send } from 'lucide-react';

interface PostCardProps {
  post: any;
  currentUserId: string;
  isStaff: boolean;
  onOpenProfile: (userId: string) => void;
  onRefresh: () => void;
}

export default function PostCard({
  post,
  currentUserId,
  isStaff,
  onOpenProfile,
  onRefresh,
}: PostCardProps) {
  const likesList = post.likes || [];
  const repliesList = post.replies || [];

  const initialLiked = likesList.some((l: any) => l.user_id === currentUserId);
  const [liked, setLiked] = useState<boolean>(initialLiked);
  const [likeCount, setLikeCount] = useState<number>(likesList.length);

  const [showReplies, setShowReplies] = useState<boolean>(false);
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

  const handleAddReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || sendingReply) return;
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

  const timeAgo = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="post-card">
      <div className="post-header">
        <div
          className="username"
          onClick={() => onOpenProfile(post.user_id)}
          style={{ cursor: 'pointer' }}
        >
          @{post.profiles?.username}
          {post.profiles?.role === 'owner' && <Crown size={16} color="#ffd400" />}
          {post.profiles?.role && post.profiles?.role !== 'user' && (
            <span className={`badge badge-${post.profiles.role}`}>{post.profiles.role}</span>
          )}
          <span style={{ color: '#71767b', fontWeight: 400, fontSize: '0.82rem' }}>
            · {timeAgo}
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

      <p>{post.content}</p>

      {/* Action Bar: Replies & Likes */}
      <div className="post-actions">
        <button
          className={`action-btn ${showReplies ? 'active-reply' : ''}`}
          onClick={() => setShowReplies(!showReplies)}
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
      </div>

      {/* Expandable Replies Thread */}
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
            repliesList.map((rep: any) => (
              <div key={rep.id} className="reply-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    onClick={() => onOpenProfile(rep.user_id)}
                    style={{ fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer', color: '#fff' }}
                  >
                    @{rep.profiles?.username || 'user'}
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
                  {rep.content}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
