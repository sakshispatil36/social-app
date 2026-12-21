import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Avatar } from '../App';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  const units = [['d', 86400], ['h', 3600], ['m', 60]];
  for (const [u, n] of units) if (s >= n) return `${Math.floor(s / n)}${u} ago`;
}

export default function PostCard({ post, onUpdate }) {
  const { user, token } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showLikers, setShowLikers] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const liked = post.likes.some((l) => l.user === user.id);

  // Optimistic like: update the UI immediately, then sync with the server (roll back on failure)
  const toggleLike = async () => {
    const previous = post;
    onUpdate({
      ...post,
      likes: liked ? post.likes.filter((l) => l.user !== user.id) : [...post.likes, { user: user.id, username: user.username }],
    });
    try {
      onUpdate(await api.toggleLike(post._id, token));
    } catch {
      onUpdate(previous);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      onUpdate(await api.addComment(post._id, comment, token));
      setComment('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <article className="card post">
      <header className="post-head">
        <Avatar name={post.username} />
        <div>
          <strong>{post.username}</strong>
          <div className="muted small">{timeAgo(post.createdAt)}</div>
        </div>
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && <img className="post-img" src={post.image} alt={`Posted by ${post.username}`} loading="lazy" />}

      <div className="counts muted small">
        <button className="btn-link muted" onClick={() => setShowLikers(!showLikers)} disabled={!post.likes.length}>
          {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
        </button>
        <button className="btn-link muted" onClick={() => setShowComments(!showComments)}>
          {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>
      {showLikers && post.likes.length > 0 && <p className="likers small">Liked by {post.likes.map((l) => l.username).join(', ')}</p>}

      <div className="actions">
        <button className={`action ${liked ? 'on' : ''}`} onClick={toggleLike} aria-pressed={liked}>
          {liked ? '♥ Liked' : '♡ Like'}
        </button>
        <button className="action" onClick={() => setShowComments(!showComments)}>💬 Comment</button>
      </div>

      {showComments && (
        <section className="comments">
          {post.comments.map((c) => (
            <div className="comment" key={c._id}>
              <Avatar name={c.username} size={28} />
              <div className="bubble">
                <strong>{c.username}</strong>
                <p>{c.text}</p>
              </div>
            </div>
          ))}
          <form className="comment-form" onSubmit={submitComment}>
            <input placeholder="Write a comment…" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
            <button className="btn" disabled={!comment.trim()}>Send</button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>
      )}
    </article>
  );
}
