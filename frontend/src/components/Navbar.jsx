import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="nav-capsule">
        <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
          <span className="brand-emblem">O</span>
          <span>OCAI Awards 2026</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
            Awards
          </NavLink>

          {user && user.role === 'user' && (
            <>
              <NavLink to="/nominate" className="nav-link" onClick={() => setMenuOpen(false)}>
                Submit Nomination
              </NavLink>
              <NavLink to="/my-nominations" className="nav-link" onClick={() => setMenuOpen(false)}>
                My Nominations
              </NavLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <NavLink to="/admin" end className="nav-link" onClick={() => setMenuOpen(false)}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/nominations" className="nav-link" onClick={() => setMenuOpen(false)}>
                Nominations
              </NavLink>
              <NavLink to="/admin/awards" className="nav-link" onClick={() => setMenuOpen(false)}>
                Manage Awards
              </NavLink>
              <NavLink to="/admin/users" className="nav-link" onClick={() => setMenuOpen(false)}>
                Users
              </NavLink>
            </>
          )}
        </nav>

        <div className={`nav-actions ${menuOpen ? 'open' : ''}`}>
          {user ? (
            <>
              <span className="nav-user-pill">
                {user.name} · {user.role}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/register" className="btn btn-gold btn-sm" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
