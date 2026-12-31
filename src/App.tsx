import React, { useEffect, useState } from 'react';
import { supabase, Profile, Role } from './supabaseClient';
import { containsProfanity } from './profanity';
import LandingPage from './LandingPage';
import TermAndPrivacy from './TermAndPrivacy';
import NavDrawer from './NavDrawer';
import UserViewer from './compnents/userviewer';
import PostCard from './compnents/PostCard';
import XyzPics from './compnents/XyzPics';
import { ExploreView, NotificationsView } from './compnents/ExploreAndAlerts';
import DirectMessages from './compnents/DirectMessages';
import Zyxbot from './Zyxbot';
import { Image as ImageIcon, Crown, BarChart2 } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [showLanding, setShowLanding] = useState<boolean>(
    !window.location.hash.startsWith('#/users/') &&
    !window.location.hash.startsWith('#/posts/')
  );
  const [showLegal, setShowLegal] = useState<boolean>(false);
  const [view, setView] = useState<'feed' | 'pics' | 'explore' | 'notifications' | 'messages' | 'bookmarks' | 'profile' | 'post' | 'admin'>('feed');
  const [feedTab, setFeedTab] = useState<'all' | 'following'>('all');
  const [feedSearch, setFeedSearch] = useState<string>('');
  const [mediaOnly, setMediaOnly] = useState<boolean>(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [exploreQuery, setExploreQuery] = useState<string>('');
  const [feedVisibleCount, setFeedVisibleCount] = useState<number>(5);
  const [bookmarkVisibleCount, setBookmarkVisibleCount] = useState<number>(5);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const [posts, setPosts] = useState<any[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [newPost, setNewPost] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [debugError, setDebugError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        initUserData(session.user.id);
        checkUrlRoute();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) initUserData(session.user.id);
      else setProfile(null);
    });

    const handleHashChange = () => checkUrlRoute();
    window.addEventListener('hashchange', handleHashChange);

    fetchPosts();
    fetchAllUsers();
    checkUrlRoute();
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);
  const checkUrlRoute = async () => {
    const hash = window.location.hash;
    const postMatch = hash.match(/^#\/posts\/([^/]+)/);
    if (postMatch && postMatch[1]) {
      setShowLanding(false);
      setShowLegal(false);
      setSelectedPostId(decodeURIComponent(postMatch[1]));
      setView('post');
      return;
    }

    const match = hash.match(/^#\/users\/([^/]+)/);
    if (match && match[1]) {
      const targetUsername = decodeURIComponent(match[1]);
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .ilike('username', targetUsername)
        .single();
      if (data) {
        setShowLanding(false);
        setShowLegal(false);
        setSelectedUserId(data.id);
        setView('profile');
      }
    }
  };

  const initUserData = (userId: string) => {
    fetchProfile(userId);
    fetchFollowing(userId);
    fetchBookmarks(userId);
    fetchUnreadCount(userId);
    fetchPosts();
    fetchAllUsers();
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  };

  const fetchFollowing = async (userId: string) => {
    const { data } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId);
    if (data) setFollowingIds(data.map((row: any) => row.following_id));
  };
  const fetchBookmarks = async (userId: string) => {
    const { data } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', userId);
    if (data) setBookmarkedIds(data.map((row: any) => row.post_id));
  };

  const fetchUnreadCount = async (userId: string) => {
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('recipient_id', userId)
      .eq('is_read', false);
    setUnreadCount(count || 0);
  };

  const fetchPosts = async () => {
    setDebugError(null);

    const [{ data: rawPosts, error: postErr }, { data: profs }] = await Promise.all([
      supabase
        .from('posts')
        .select('id, content, image_url, user_id, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase.from('profiles').select('id, username, role, avatar'),
    ]);

    if (postErr) {
      setDebugError('Error loading posts: ' + postErr.message);
      return;
    }

    const postIds = (rawPosts || []).map((p: any) => p.id);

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

    const enriched = (rawPosts || []).map((post: any) => {
      const author = profMap.get(post.user_id) || { username: 'user', role: 'user', avatar: '🚀' };
      const likesForPost = (postLikes || []).filter((l: any) => l.post_id === post.id);
      const repliesForPost = (postReplies || [])
        .filter((r: any) => r.post_id === post.id)
        .map((r: any) => ({
          ...r,
          profiles: profMap.get(r.user_id) || { username: 'user' },
        }));

      return {
        ...post,
        profiles: author,
        likes: likesForPost,
        replies: repliesForPost,
      };
    });

    setPosts(enriched);
  };


  const fetchAllUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
    if (data) setAllUsers(data);
  };
  const openUserProfile = async (userId: string) => {
    setSelectedUserId(userId);
    setView('profile');
    const { data } = await supabase.from('profiles').select('username').eq('id', userId).single();
    if (data?.username) {
      window.history.replaceState(null, '', `#/users/${encodeURIComponent(data.username)}`);
    }
  };

  const openSinglePost = (postId: string | number) => {
    const idStr = String(postId);
    setSelectedPostId(idStr);
    setView('post');
    window.history.replaceState(null, '', `#/posts/${encodeURIComponent(idStr)}`);
  };

  const openUserProfileByUsername = async (targetUsername: string) => {
    const clean = targetUsername.replace(/^@/, '');
    const found = allUsers.find((u) => u.username.toLowerCase() === clean.toLowerCase());
    if (found) {
      openUserProfile(found.id);
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', clean)
      .single();
    if (data) openUserProfile(data.id);
  };

  const handleComposerChange = (value: string) => {
    setNewPost(value);
    const match = value.match(/(?:^|\s)@([a-zA-Z0-9_]*)$/);
    if (match) {
      setMentionQuery(match[1].toLowerCase());
    } else {
      setMentionQuery(null);
    }
  };

  const handleSelectMention = (targetUsername: string) => {
    const updated = newPost.replace(/(^|\s)@([a-zA-Z0-9_]*)$/, `$1@${targetUsername} `);
    setNewPost(updated.slice(0, 280));
    setMentionQuery(null);
  };

  const handleSearchHashtag = (tag: string) => {
    setExploreQuery(tag);
    setView('explore');
    window.history.replaceState(null, '', '#/');
  };
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      if (containsProfanity(username)) {
        alert('That username is not allowed.');
        return;
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });
      if (error) alert(error.message);
      else alert('Account created! Log in now.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
    }
  };

  const handleCreatePost = async () => {
    if (!newPost.trim() || !session) return;
    if (containsProfanity(newPost)) {
      alert('Your post contains inappropriate language and cannot be published.');
      return;
    }
    const { error } = await supabase.from('posts').insert({
      content: newPost.trim(),
      image_url: imageUrl.trim() || null,
      user_id: session.user.id,
    });
    if (error) {
      setDebugError('Post error: ' + error.message);
    } else {
      setNewPost('');
      setImageUrl('');
      setShowImageInput(false);
      setMentionQuery(null);
      await fetchPosts();
    }
  };

  const handleRoleChange = async (targetUserId: string, newRole: Role) => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', targetUserId);
    if (error) alert(error.message);
    else fetchAllUsers();
  };

  const handleToggleBan = async (targetUser: Profile) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: !targetUser.is_banned })
      .eq('id', targetUser.id);
    if (error) alert(error.message);
    else fetchAllUsers();
  };

  const isStaff = Boolean(profile && ['owner', 'admin', 'moderator'].includes(profile.role));
  const canHire = Boolean(profile && ['owner', 'admin'].includes(profile.role));
  if (showLegal) {
    return <TermAndPrivacy onBack={() => setShowLegal(false)} />;
  }

  if (showLanding) {
    return (
      <LandingPage
        isLoggedIn={Boolean(session)}
        username={profile?.username}
        onEnterApp={() => setShowLanding(false)}
        onOpenLegal={() => setShowLegal(true)}
      />
    );
  }

  if (!session) {
    return (
      <form className="auth-box" onSubmit={handleAuth}>
        <h1 className="logo">Xyz</h1>
        <h2>{isSignUp ? 'Create your Xyz account' : 'Sign in to Xyz'}</h2>
        {isSignUp && (
          <input
            type="text"
            placeholder="Username (e.g. Shahadah_Studios)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
          {isSignUp ? 'Sign Up' : 'Log In'}
        </button>
        <button
          type="button"
          style={{ background: 'none', border: 'none', color: '#1d9bf0', cursor: 'pointer' }}
          onClick={() => setIsSignUp(!isSignUp)}
        >
          {isSignUp ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#71767b', fontSize: '0.82rem', cursor: 'pointer' }}
            onClick={() => setShowLanding(true)}
          >
            ← Welcome Page
          </button>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#71767b', fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => setShowLegal(true)}
          >
            Terms & Privacy
          </button>
        </div>
      </form>
    );
  }
  const isXyzPic = (p: any) => {
    const text = typeof p.content === 'string' ? p.content.toLowerCase() : '';
    return text.startsWith('[pic]') || text.includes('#xyzpics');
  };

  const regularPosts = posts.filter((p) => !isXyzPic(p));

  const displayedPosts = regularPosts.filter((p) => {
    if (feedTab === 'following' && !followingIds.includes(p.user_id) && p.user_id !== session.user.id) {
      return false;
    }
    if (mediaOnly && !p.image_url) {
      return false;
    }
    if (feedSearch.trim()) {
      const q = feedSearch.trim().toLowerCase();
      const matchText = p.content?.toLowerCase().includes(q);
      const matchUser = p.profiles?.username?.toLowerCase().includes(q);
      if (!matchText && !matchUser) return false;
    }
    return true;
  });

  const shownFeedPosts = displayedPosts.slice(0, feedVisibleCount);

  const bookmarkedPosts = regularPosts.filter((p) => bookmarkedIds.includes(p.id));
  const shownBookmarkedPosts = bookmarkedPosts.slice(0, bookmarkVisibleCount);

  const singlePost = selectedPostId
    ? posts.find((p) => String(p.id) === String(selectedPostId))
    : null;

  const mentionMatches =
    mentionQuery !== null
      ? allUsers
          .filter((u) => u.username.toLowerCase().includes(mentionQuery))
          .slice(0, 5)
      : [];
  return (
    <div className="layout">
      <NavDrawer
        profile={profile}
        currentUserId={session.user.id}
        view={view}
        selectedUserId={selectedUserId}
        isStaff={isStaff}
        unreadCount={unreadCount}
        onNavigate={(newView) => {
          setView(newView);
          window.history.replaceState(null, '', '#/');
          if (newView === 'pics') fetchPosts();
          if (newView === 'explore') setExploreQuery('');
          if (newView === 'messages') fetchAllUsers();
          if (newView === 'bookmarks') {
            setBookmarkVisibleCount(5);
            fetchBookmarks(session.user.id);
            fetchPosts();
          }
          if (newView === 'feed') {
            setFeedVisibleCount(5);
            fetchPosts();
            fetchFollowing(session.user.id);
            fetchBookmarks(session.user.id);
          }
          if (newView === 'admin') fetchAllUsers();
          fetchUnreadCount(session.user.id);
        }}
        onOpenOwnProfile={() => openUserProfile(session.user.id)}
        onLogout={() => {
          supabase.auth.signOut();
          setShowLanding(true);
        }}
      />

      <main className="feed">
        {debugError && (
          <div style={{ background: '#7f1d1d', color: '#fecaca', padding: '12px 16px', fontSize: '0.9rem', borderBottom: '1px solid #f4212e' }}>
            {debugError}
          </div>
        )}
        {view === 'profile' && selectedUserId ? (
          <UserViewer
            targetUserId={selectedUserId}
            currentUserId={session.user.id}
            isStaff={isStaff}
            onBack={() => {
              setView('feed');
              setFeedVisibleCount(5);
              window.history.replaceState(null, '', '#/');
              fetchPosts();
              fetchFollowing(session.user.id);
            }}
            onSelectUser={(uid) => openUserProfile(uid)}
            onProfileUpdated={() => fetchProfile(session.user.id)}
          />
        ) : view === 'pics' ? (
          <XyzPics
            posts={posts}
            currentUserId={session.user.id}
            onOpenProfile={openUserProfile}
            onRefresh={fetchPosts}
          />
        ) : view === 'explore' ? (
          <ExploreView
            currentUserId={session.user.id}
            isStaff={isStaff}
            initialQuery={exploreQuery}
            onOpenProfile={openUserProfile}
          />
        ) : view === 'notifications' ? (
          <NotificationsView
            currentUserId={session.user.id}
            onOpenProfile={openUserProfile}
            onNotificationsRead={() => setUnreadCount(0)}
          />
        ) : view === 'messages' ? (
          <DirectMessages
            currentUsername={profile?.username || ''}
            allUsers={allUsers}
          />
        ) : view === 'bookmarks' ? (
          <>
            <div className="header">Bookmarks ({bookmarkedPosts.length})</div>
            {bookmarkedPosts.length === 0 ? (
              <div style={{ padding: '50px 20px', textAlign: 'center', color: '#71767b' }}>
                No bookmarks yet! Tap the bookmark icon on any post to save it here.
              </div>
            ) : (
              <>
                {shownBookmarkedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={session.user.id}
                    isStaff={isStaff}
                    isBookmarked={true}
                    onOpenProfile={openUserProfile}
                    onSearchTag={handleSearchHashtag}
                    onViewPost={openSinglePost}
                    onRefresh={() => {
                      fetchBookmarks(session.user.id);
                      fetchPosts();
                    }}
                  />
                ))}

                {bookmarkVisibleCount < bookmarkedPosts.length && (
                  <div style={{ padding: '20px', textAlign: 'center' }}>
                    <button
                      className="btn-primary"
                      onClick={() => setBookmarkVisibleCount((prev) => prev + 5)}
                    >
                      Load More ({bookmarkedPosts.length - bookmarkVisibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : view === 'post' && selectedPostId ? (
          <>
            <div className="header" style={{ justifyContent: 'space-between' }}>
              <span>Xyz Post</span>
              <button
                type="button"
                className="tab-pill"
                onClick={() => {
                  setSelectedPostId(null);
                  setView('feed');
                  window.history.replaceState(null, '', '#/');
                }}
              >
                ← Back to Home
              </button>
            </div>

            {!singlePost ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
                Post not found.
              </div>
            ) : (
              <div
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.dataset?.mention) {
                    e.stopPropagation();
                    openUserProfileByUsername(target.dataset.mention);
                  }
                }}
              >
                <PostCard
                  post={singlePost}
                  currentUserId={session.user.id}
                  isStaff={isStaff}
                  isBookmarked={bookmarkedIds.includes(singlePost.id)}
                  onOpenProfile={openUserProfile}
                  onSearchTag={handleSearchHashtag}
                  onViewPost={openSinglePost}
                  onRefresh={() => {
                    fetchBookmarks(session.user.id);
                    fetchPosts();
                  }}
                />
              </div>
            )}
          </>
        ) : view === 'feed' ? (
          <>
            <div className="header" style={{ paddingBottom: '10px', flexDirection: 'column', alignItems: 'stretch', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Home</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowLegal(true)}
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid #2f3336',
                      color: '#9ca3af',
                      fontSize: '0.75rem',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      cursor: 'pointer',
                    }}
                  >
                    Terms & Privacy
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLanding(true)}
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid #2f3336',
                      color: '#9ca3af',
                      fontSize: '0.75rem',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      cursor: 'pointer',
                    }}
                  >
                    About Xyz
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  className={`tab-pill ${feedTab === 'all' && !mediaOnly ? 'active' : ''}`}
                  onClick={() => {
                    setFeedTab('all');
                    setMediaOnly(false);
                    setFeedVisibleCount(5);
                  }}
                >
                  For You
                </button>
                <button
                  className={`tab-pill ${feedTab === 'following' ? 'active' : ''}`}
                  onClick={() => {
                    setFeedTab('following');
                    setFeedVisibleCount(5);
                    fetchFollowing(session.user.id);
                  }}
                >
                  Following
                </button>
                <button
                  className={`tab-pill ${mediaOnly ? 'active' : ''}`}
                  onClick={() => {
                    setMediaOnly((prev) => !prev);
                    setFeedVisibleCount(5);
                  }}
                >
                  Media
                </button>
                <input
                  type="text"
                  placeholder="Filter feed..."
                  value={feedSearch}
                  onChange={(e) => {
                    setFeedSearch(e.target.value);
                    setFeedVisibleCount(5);
                  }}
                  style={{
                    flex: 1,
                    minWidth: '130px',
                    padding: '6px 12px',
                    borderRadius: '9999px',
                    fontSize: '0.84rem',
                  }}
                />
              </div>
            </div>

            <div className="composer" style={{ position: 'relative' }}>
              <textarea
                placeholder="What is happening?! (Use @mentions, #hashtags, or [poll: A | B])"
                maxLength={280}
                value={newPost}
                onChange={(e) => handleComposerChange(e.target.value)}
              />
              {mentionQuery !== null && mentionMatches.length > 0 && (
                <div
                  style={{
                    background: '#121418',
                    border: '1px solid #2f3336',
                    borderRadius: '14px',
                    padding: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.85)',
                    zIndex: 30,
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#71767b', padding: '4px 10px' }}>
                    Mention someone
                  </div>
                  {mentionMatches.map((u) => {
                    const isOwner = u.role === 'owner';
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleSelectMention(u.username)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          background: 'transparent',
                          border: 'none',
                          color: '#fff',
                          padding: '8px 10px',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(29,155,240,0.14)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: isOwner ? '#2b1d00' : '#0a0b0d',
                            border: isOwner ? '1px solid #ffd400' : '1px solid #2f3336',
                            color: isOwner ? '#ffd400' : '#fff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.9rem',
                          }}
                        >
                          {isOwner ? '♛' : u.avatar || '🚀'}
                        </span>
                        <span style={{ fontWeight: 700 }}>@{u.username}</span>
                        {isOwner && <Crown size={14} color="#ffd400" />}
                        {u.role !== 'user' && (
                          <span className={`badge badge-${u.role}`}>{u.role}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {showImageInput && (
                <input
                  type="url"
                  placeholder="Paste image URL (https://...)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowImageInput(!showImageInput)}
                    style={{
                      background: 'rgba(29, 155, 240, 0.12)',
                      border: 'none',
                      color: '#1d9bf0',
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    <ImageIcon size={16} /> Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPost.includes('[poll:')) {
                        const sep = newPost.trim() ? ' ' : '';
                        setNewPost(`${newPost}${sep}[poll: Option 1 | Option 2]`.slice(0, 280));
                      }
                    }}
                    style={{
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: 'none',
                      color: '#10b981',
                      padding: '6px 12px',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    <BarChart2 size={16} /> Poll
                  </button>
                  <span style={{ fontSize: '0.82rem', color: newPost.length >= 260 ? '#f4212e' : '#71767b' }}>
                    {newPost.length} / 280
                  </span>
                </div>


                <button className="btn-primary" onClick={handleCreatePost}>
                  Post
                </button>
              </div>
            </div>
            {displayedPosts.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#71767b' }}>
                {feedSearch.trim() || mediaOnly
                  ? 'No posts match your current feed filter.'
                  : feedTab === 'following'
                  ? 'Follow people in Explore to see their posts here!'
                  : 'No posts yet. Be the first to post!'}
              </div>
            ) : (
              <>
                {shownFeedPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={(e) => {
                      const target = e.target as HTMLElement;
                      if (target.dataset?.mention) {
                        e.stopPropagation();
                        openUserProfileByUsername(target.dataset.mention);
                      }
                    }}
                  >
                    <PostCard
                      post={post}
                      currentUserId={session.user.id}
                      isStaff={isStaff}
                      isBookmarked={bookmarkedIds.includes(post.id)}
                      onOpenProfile={openUserProfile}
                      onSearchTag={handleSearchHashtag}
                      onViewPost={openSinglePost}
                      onRefresh={() => {
                        fetchBookmarks(session.user.id);
                        fetchPosts();
                      }}
                    />
                  </div>
                ))}

                {feedVisibleCount < displayedPosts.length && (
                  <div style={{ padding: '20px', textAlign: 'center' }}>
                    <button
                      className="btn-primary"
                      onClick={() => setFeedVisibleCount((prev) => prev + 5)}
                    >
                      Load More ({displayedPosts.length - feedVisibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <div className="header">Staff & Hiring Panel</div>
            <div className="admin-panel">
              <p style={{ color: '#71767b', fontSize: '0.9rem' }}>
                Logged in as <strong>@{profile?.username}</strong> ({profile?.role.toUpperCase()})
              </p>

              {allUsers.map((u) => (
                <div key={u.id} className="user-row">
                  <div
                    className="username"
                    onClick={() => openUserProfile(u.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    @{u.username}
                    <span className={`badge badge-${u.role}`}>{u.role}</span>
                    {u.is_banned && <span className="badge badge-admin">BANNED</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {canHire && u.role !== 'owner' && (
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        {profile?.role === 'owner' && <option value="admin">Admin</option>}
                      </select>
                    )}

                    {u.role === 'user' && (
                      <button className="btn-danger" onClick={() => handleToggleBan(u)}>
                        {u.is_banned ? 'Unban' : 'Ban'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <Zyxbot
        username={profile?.username}
        role={profile?.role}
        totalPosts={regularPosts.length}
        allUsers={allUsers}
        onNavigate={(newView) => setView(newView)}
        onPostAnnouncement={async (text) => {
          await supabase.from('posts').insert({
            content: text.slice(0, 280),
            user_id: session.user.id,
          });
          await fetchPosts();
        }}
      />
    </div>
  );
}
