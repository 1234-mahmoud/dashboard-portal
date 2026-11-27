import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./auth.jsx";

export default function Layout() {
  const { session, logout } = useAuth();
  const secondsLeft = Math.max(0, Math.round((session.exp - Date.now()) / 1000));

  return (
    <div className="shell">
      <aside className="sidebar">
        <h2>Control<span>Panel</span></h2>
        <nav>
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/servers">Servers</NavLink>
        </nav>
        <div className="user-box">
          <p>{session.sub}</p>
          <small>Role: {session.role}</small>
          <small>Token expires in ~{Math.ceil(secondsLeft / 60)} min</small>
          <button onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
