import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';
import CreatePost from './CreatePost';
import PostCard from './PostCard';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sentinel = useRef();
  const busy = useRef(false); // guards against double fetches

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    try {
      const data = await api.getPosts(page);
      // Skip posts already in the list (e.g. one you just created)
      setPosts((prev) => [...prev, ...data.posts.filter((p) => !prev.some((x) => x._id === p._id))]);
      setHasMore(data.hasMore);
      setPage((p) => p + 1);
      setError('');
    } catch (err) {
      setError(err.message);
      setHasMore(false);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [page]);

  // Infinite scroll: load the next page when the sentinel scrolls into view
  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: '300px' });
    if (sentinel.current) observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  const replace = (updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  return (
    <>
      <CreatePost onCreated={(post) => setPosts((prev) => [post, ...prev])} />
      {posts.map((p) => <PostCard key={p._id} post={p} onUpdate={replace} />)}

      {!loading && !error && posts.length === 0 && <p className="muted center">No posts yet. Be the first to share something.</p>}
      {error && (
        <p className="error center">
          {error} <button className="btn-link" onClick={() => { setHasMore(true); setError(''); }}>Try again</button>
        </p>
      )}
      {loading && <p className="muted center">Loading…</p>}
      {hasMore ? <div ref={sentinel} style={{ height: 1 }} /> : posts.length > 0 && <p className="muted center small">You're all caught up.</p>}
    </>
  );
}
