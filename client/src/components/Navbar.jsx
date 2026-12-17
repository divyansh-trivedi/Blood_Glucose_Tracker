import { NavLink } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <strong>Sweety</strong>
      {user.role === 'patient' && (
        <nav>
          <NavLink to="/readings">Readings</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <NavLink to="/my-doctor">My doctor</NavLink>
        </nav>
      )}
      <span className="user-name">Hi, {user.name}</span>
      <button className="link" onClick={onLogout}>Log out</button>
    </header>
  );
}
