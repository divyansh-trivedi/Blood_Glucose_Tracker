import { NavLink } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <span className="brand">Sweety</span>
      <nav>
        {user.role === 'doctor' ? (
          <NavLink to="/patients">Patients</NavLink>
        ) : (
          <>
            <NavLink to="/readings">Readings</NavLink>
            <NavLink to="/reports">Reports</NavLink>
            <NavLink to="/my-doctor">My doctor</NavLink>
          </>
        )}
      </nav>
      <div className="navbar-user">
        <span>Hi, {user.name}</span>
        <button className="link-button" onClick={onLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
