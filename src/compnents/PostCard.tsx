import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { containsProfanity } from '../profanity';
import { Heart, MessageCircle, Trash2, Crown, Send, Bookmark, ExternalLink, X, BarChart2, CheckCircle2, Copy, Check } from 'lucide-react';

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

const VOTE_PREFIX = '__VOTE__:';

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

function parsePostFeatures(rawContent: string) {
  let cleanText = rawContent;
  let pollOptions: string[] | null = null;
  let quotedPostId: string | null = null;

  const pollMatch = cleanText.match(/\[poll:\s*([^\]]+)\]/i);
  if (pollMatch && pollMatch[1]) {
    const opts = pollMatch[1]
      .split('|')
      .map((o) => o.trim())
      .filter(Boolean)
      .slice(0, 4);
    if (opts.length >= 2) {
      pollOptions = opts;
      cleanText = cleanText.replace(pollMatch[0], '').trim();
    }
  }

  const quoteMatch = cleanText.match(/(?:https?:\/\/[^\s#]+)?#\/posts\/([a-zA-Z0-9_-]+)/);
  if (quoteMatch && quoteMatch[1]) {
    quotedPostId = quoteMatch[1];
    cleanText = cleanText.replace(quoteMatch[0], '').trim();
  }

  return { cleanText, pollOptions, quotedPostId };
}
function SpoilerSpan({ text }: { text: string }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setRevealed((r) => !r);
      }}
      title={revealed ? 'Click to hide spoiler' : 'Click to reveal spoiler'}
      style={{
        background: revealed ? 'rgba(255,255,255,0.08)' : '#262a30',
        color: revealed ? '#f3f4f6' : 'transparent',
        borderRadius: '6px',
        padding: '1px 6px',
        cursor: 'pointer',
        userSelect: revealed ? 'text' : 'none',
        transition: 'all 0.15s ease',
      }}
    >
      {text}
    </span>
  );
}

function CodeBlockBox({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        margin: '8px 0',
        background: '#08090c',
        border: '1px solid #262a30',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '5px 10px',
          background: '#121418',
          borderBottom: '1px solid #202327',
          fontSize: '0.74rem',
          color: '#71767b',
        }}
      >
        <span>Code</span>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            background: 'none',
            border: 'none',
            color: copied ? '#10b981' : '#9ca3af',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            fontSize: '0.74rem',
            fontWeight: 700,
          }}
        >
          {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '10px 12px',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: '0.84rem',
          color: '#e2e8f0',
          overflowX: 'auto',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {code}
      </pre>
    </div>
  );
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
  const allReplies = post.replies || [];

  const voteReplies = allReplies.filter(
    (r: any) => typeof r.content === 'string' && r.content.startsWith(VOTE_PREFIX)
  );
  const repliesList = allReplies.filter(
    (r: any) => !(typeof r.content === 'string' && r.content.startsWith(VOTE_PREFIX))
  );

  const { cleanText, pollOptions, quotedPostId } = parsePostFeatures(post.content || '');

  const initialLiked = likesList.some((l: any) => l.user_id === currentUserId);
  const [liked, setLiked] = useState<boolean>(initialLiked);
  const [likeCount, setLikeCount] = useState<number>(likesList.length);
  const [bookmarked, setBookmarked] = useState<boolean>(isBookmarked);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [quotedPost, setQuotedPost] = useState<any>(null);
  const [voting, setVoting] = useState<boolean>(false);

  const [showReplies, setShowReplies] = useState<boolean>(false);
  const [visibleRepliesCount, setVisibleRepliesCount] = useState<number>(5);
  const [replyText, setReplyText] = useState<string>('');
  const [sendingReply, setSendingReply] = useState<boolean>(false);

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

  useEffect(() => {
    if (!quotedPostId || String(quotedPostId) === String(post.id)) {
      setQuotedPost(null);
      return;
    }

    let cancelled = false;
    const loadQuotedPost = async () => {
      const { data: qPost } = await supabase
        .from('posts')
        .select('*')
        .eq('id', quotedPostId)
        .single();

      if (!qPost || cancelled) return;

      const { data: qProf } = await supabase
        .from('profiles')
        .select('username, role, avatar')
        .eq('id', qPost.user_id)
        .single();

      if (!cancelled) {
        setQuotedPost({
          ...qPost,
          profiles: qProf || { username: 'user', role: 'user', avatar: '🚀' },
        });
      }
    };

    loadQuotedPost();
    return () => {
      cancelled = true;
    };
  }, [quotedPostId, post.id]);
  const latestVoteByUser = new Map<string, { optionIndex: number; replyId: string }>();
  voteReplies.forEach((v: any) => {
    const idx = parseInt(v.content.slice(VOTE_PREFIX.length), 10);
    if (!Number.isNaN(idx)) {
      latestVoteByUser.set(v.user_id, { optionIndex: idx, replyId: v.id });
    }
  });

  const userVote = latestVoteByUser.get(currentUserId);
  const totalVotes = latestVoteByUser.size;
  const optionCounts = (pollOptions || []).map((_, idx) => {
    let count = 0;
    latestVoteByUser.forEach((val) => {
      if (val.optionIndex === idx) count += 1;
    });
    return count;
  });

  const handleVote = async (optionIdx: number) => {
    if (voting) return;
    setVoting(true);

    if (userVote) {
      await supabase
        .from('replies')
        .delete()
        .eq('post_id', post.id)
        .eq('user_id', currentUserId)
        .like('content', `${VOTE_PREFIX}%`);
    }

    if (!userVote || userVote.optionIndex !== optionIdx) {
      await supabase.from('replies').insert({
        post_id: post.id,
        user_id: currentUserId,
        content: `${VOTE_PREFIX}${optionIdx}`,
      });
    }

    setVoting(false);
    onRefresh();
  };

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

  const handleOpenSinglePost = (targetId: string | number = post.id) => {
    if (onViewPost) {
      onViewPost(targetId);
    } else {
      window.location.hash = `#/posts/${encodeURIComponent(String(targetId))}`;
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
  const renderInlineMarkdown = (segment: string, keyPrefix: string) => {
    const tokenRegex =
      /(\*\*[^*]+\*\*|\*[^*\n]+\*|~~[^~]+~~|\|\|[^|]+\|\||`[^`\n]+`|https?:\/\/[^\s<]+|[#@][a-zA-Z0-9_]+)/g;
    const tokens = segment.split(tokenRegex);

    return tokens.map((tok, i) => {
      const k = `${keyPrefix}-${i}`;
      if (!tok) return null;

      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return <strong key={k} style={{ color: '#fff', fontWeight: 800 }}>{tok.slice(2, -2)}</strong>;
      }
      if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
        return <em key={k} style={{ fontStyle: 'italic' }}>{tok.slice(1, -1)}</em>;
      }
      if (tok.startsWith('~~') && tok.endsWith('~~') && tok.length > 4) {
        return <del key={k} style={{ color: '#9ca3af' }}>{tok.slice(2, -2)}</del>;
      }
      if (tok.startsWith('||') && tok.endsWith('||') && tok.length > 4) {
        return <SpoilerSpan key={k} text={tok.slice(2, -2)} />;
      }
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
        return (
          <code
            key={k}
            style={{
              background: '#16181c',
              border: '1px solid #2a2e35',
              borderRadius: '6px',
              padding: '1px 6px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.86em',
              color: '#38bdf8',
            }}
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      if (tok.startsWith('http://') || tok.startsWith('https://')) {
        return (
          <a
            key={k}
            href={tok}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{ color: '#1d9bf0', textDecoration: 'underline', wordBreak: 'break-all' }}
          >
            {tok}
          </a>
        );
      }
      if (tok.startsWith('#') && tok.length > 1) {
        return (
          <span
            key={k}
            onClick={(e) => {
              e.stopPropagation();
              if (onSearchTag) onSearchTag(tok);
            }}
            style={{
              color: '#1d9bf0',
              fontWeight: 600,
              cursor: onSearchTag ? 'pointer' : 'default',
            }}
          >
            {tok}
          </span>
        );
      }
      if (tok.startsWith('@') && tok.length > 1) {
        return (
          <span
            key={k}
            data-mention={tok.slice(1)}
            style={{
              color: '#1d9bf0',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tok}
          </span>
        );
      }
      return tok;
    });
  };

  const renderFormattedContent = (text: string) => {
    const blocks = text.split(/(```[\s\(\S\)]*?```)/g);
    return blocks.map((block, bIdx) => {
      if (block.startsWith('```') && block.endsWith('```') && block.length > 6) {
        const inner = block.slice(3, -3).replace(/^\n/, '');
        return <CodeBlockBox key={`cb-${bIdx}`} code={inner} />;
      }
      return <React.Fragment key={`txt-${bIdx}`}>{renderInlineMarkdown(block, `seg-${bIdx}`)}</React.Fragment>;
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

      {cleanText && <div style={{ paddingLeft: '38px', lineHeight: 1.48, wordBreak: 'break-word' }}>{renderFormattedContent(cleanText)}</div>}
      {pollOptions && (
        <div
          style={{
            marginLeft: '38px',
            marginTop: '8px',
            background: '#0d0f13',
            border: '1px solid #202327',
            borderRadius: '14px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#71767b', fontWeight: 700 }}>
            <BarChart2 size={14} color="#1d9bf0" />
            <span>Poll · {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}</span>
          </div>

          {pollOptions.map((opt, idx) => {
            const votesForOpt = optionCounts[idx] || 0;
            const pct = totalVotes > 0 ? Math.round((votesForOpt / totalVotes) * 100) : 0;
            const isSelected = userVote?.optionIndex === idx;

            return (
              <button
                key={idx}
                type="button"
                disabled={voting}
                onClick={() => handleVote(idx)}
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  background: '#050608',
                  border: isSelected ? '1px solid #1d9bf0' : '1px solid #262a30',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  color: '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.9rem',
                  fontWeight: isSelected ? 700 : 500,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${pct}%`,
                    background: isSelected ? 'rgba(29, 155, 240, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                    transition: 'width 0.25s ease',
                    pointerEvents: 'none',
                  }}
                />
                <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {opt}
                  {isSelected && <CheckCircle2 size={14} color="#1d9bf0" />}
                </span>
                <span style={{ position: 'relative', zIndex: 1, fontSize: '0.82rem', color: '#9ca3af' }}>
                  {pct}%
                </span>
              </button>
            );
          })}
        </div>
      )}

      {quotedPost && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            handleOpenSinglePost(quotedPost.id);
          }}
          style={{
            marginLeft: '38px',
            marginTop: '8px',
            background: '#0a0b0d',
            border: '1px solid #2f3336',
            borderRadius: '14px',
            padding: '12px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem' }}>
            <span>{quotedPost.profiles?.role === 'owner' ? '♛' : quotedPost.profiles?.avatar || '🚀'}</span>
            <span style={{ fontWeight: 700, color: '#fff' }}>@{quotedPost.profiles?.username}</span>
            {quotedPost.profiles?.role === 'owner' && <Crown size={13} color="#ffd400" />}
            <span style={{ color: '#71767b', fontSize: '0.78rem' }}>
              · {formatRelativeTime(quotedPost.created_at)}
            </span>
          </div>
          <div style={{ fontSize: '0.9rem', color: '#d1d5db', lineHeight: 1.4 }}>
            {parsePostFeatures(quotedPost.content || '').cleanText}
          </div>
          {quotedPost.image_url && (
            <img
              src={quotedPost.image_url}
              alt="Quoted post attachment"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
              style={{
                maxHeight: '160px',
                borderRadius: '10px',
                objectFit: 'cover',
                marginTop: '4px',
              }}
            />
          )}
        </div>
      )}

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
          onClick={() => handleOpenSinglePost(post.id)}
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
            <div
              style={{
                maxHeight: '280px',
                overflowY: 'auto',
                paddingRight: '4px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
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
            </div>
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
