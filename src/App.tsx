import React, { useEffect, useState } from 'react';
import { supabase, Profile, Post, Role } from './supabaseClient';
import { Home, ShieldAlert, LogOut, Trash2, Crown, User } from 'lucide-react';
import UserViewer from './compnents/userviewer';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [view, setView] = useState<'feed' | 'admin' | 'profile'>('feed');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [allUsers, setAllUsers] = useState<Profile[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setProfile(null);
    });

    fetchPosts();
    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  };

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(username, role)')
      .order('created_at', { ascending: false });
    if (data) setPosts(data as any);
  };

  const fetchAllUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
    if (data) setAllUsers(data);
  };

  const openUserProfile = (userId: string) => {
    setSelectedUserId(userId);
    setView('profile');
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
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
    const { error } = await supabase.from('posts').insert({
      content: newPost,
      user_id: session.user.id,
    });
    if (error) alert('Error posting (You may be banned).');
    else {
      setNewPost('');
      fetchPosts();
    }
  };

  const handleDeletePost = async (postId: string) => {
    await supabase.from('posts').delete().eq('id', postId);
    fetchPosts();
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
      </form>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">Xyz</div>
        <button
          className={`nav-btn ${view === 'feed' ? 'active' : ''}`}
          onClick={() => {
            setView('feed');
            fetchPosts();
          }}
        >
          <Home size={22} /> Home
        </button>

        <button
          className={`nav-btn ${view === 'profile' && selectedUserId === session.user.id ? 'active' : ''}`}
          onClick={() => openUserProfile(session.user.id)}
        >
          <User size={22} /> Profile
        </button>

        {isStaff && (
          <button
            className={`nav-btn ${view === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setView('admin');
              fetchAllUsers();
            }}
          >
            <ShieldAlert size={22} /> Staff Panel
          </button>
        )}

        <div style={{ marginTop: 'auto', padding: '12px', borderTop: '1px solid #2f3336' }}>
          <div
            className="username"
            onClick={() => openUserProfile(session.user.id)}
            style={{ cursor: 'pointer' }}
            title="View your profile"
          >
            @{profile?.username}
            {profile?.role !== 'user' && (
              <span className={`badge badge-${profile?.role}`}>{profile?.role}</span>
            )}
          </div>
          <button
            className="nav-btn"
            style={{ fontSize: '1rem', paddingLeft: 0, color: '#f4212e' }}
            onClick={() => supabase.auth.signOut()}
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>

      <main className="feed">
        {view === 'profile' && selectedUserId ? (
          <UserViewer
            targetUserId={selectedUserId}
            currentUserId={session.user.id}
            isStaff={isStaff}
            onBack={() => {
              setView('feed');
              fetchPosts();
            }}
            onProfileUpdated={() => fetchProfile(session.user.id)}
          />
        ) : view === 'feed' ? (
          <>
            <div className="header">Home</div>
            <div className="composer">
              <textarea
                placeholder="What is happening?!"
                maxLength={280}
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />
              <button className="btn-primary" onClick={handleCreatePost}>
                Post
              </button>
            </div>

            {posts.map((post) => (
              <div key={post.id} className="post-card">
                <div className="post-header">
                  <div
                    className="username"
                    onClick={() => openUserProfile(post.user_id)}
                    style={{ cursor: 'pointer' }}
                    title={`View @${post.profiles?.username}'s profile`}
                  >
                    @{post.profiles?.username}
                    {post.profiles?.role === 'owner' && <Crown size={16} color="#ffd400" />}
                    {post.profiles?.role !== 'user' && (
                      <span className={`badge badge-${post.profiles?.role}`}>
                        {post.profiles?.role}
                      </span>
                    )}
                  </div>

                  {(isStaff || post.user_id === session.user.id) && (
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
            ))}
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
                    title={`View @${u.username}'s profile`}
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
    </div>
  );
}
