import { useAuth } from './AuthContext';
import AuthForm from './components/AuthForm';
import Feed from './components/Feed';

export default function App() {
  const { user, logout } = useAuth();
  if (!user) return <AuthForm />;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <h1 className="brand">Social</h1>
          <div className="topbar-user">
            <Avatar name={user.username} size={32} />
            <span className="hide-sm">{user.username}</span>
            <button className="btn-link" onClick={logout}>Log out</button>
          </div>
        </div>
      </header>
      <main className="container">
        <Feed />
      </main>
    </>
  );
}

export function Avatar({ name, size = 40 }) {
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: `hsl(${hue} 60% 45%)` }}>
      {name[0].toUpperCase()}
    </span>
  );
}
