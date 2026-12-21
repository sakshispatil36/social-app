import { useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Avatar } from '../App';

// Resize + compress in the browser so the stored base64 stays small (max 1000px, JPEG 75%)
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => reject(new Error('Could not read that image'));
    img.src = URL.createObjectURL(file);
  });
}

export default function CreatePost({ onCreated }) {
  const { user, token } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const pickImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImage(await compressImage(file));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return setError('Write something or add an image');
    setLoading(true);
    try {
      const post = await api.createPost({ text, image }, token);
      onCreated(post);
      setText('');
      setImage('');
      setError('');
      fileRef.current.value = '';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-row">
        <Avatar name={user.username} />
        <textarea placeholder={`What's on your mind, ${user.username}?`} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={2} />
      </div>
      {image && (
        <div className="preview">
          <img src={image} alt="Selected" />
          <button type="button" className="remove" onClick={() => { setImage(''); fileRef.current.value = ''; }} aria-label="Remove image">×</button>
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="composer-actions">
        <label className="btn-ghost">
          Add photo
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
        </label>
        <button className="btn" disabled={loading}>{loading ? 'Posting…' : 'Post'}</button>
      </div>
    </form>
  );
}
