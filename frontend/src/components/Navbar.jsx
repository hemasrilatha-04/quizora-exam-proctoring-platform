import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--border)',
        padding: '14px 0',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <Link
          to={
            user
              ? user.role === 'TEACHER'
                ? '/teacher/dashboard'
                : '/student/dashboard'
              : '/'
          }
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
            fontSize: '1.35rem',
            color: 'var(--primary)',
          }}
        >
          <span
            style={{
              backgroundColor: 'var(--primary)',
              color: '#fff',
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.1rem',
            }}
          >
            Q
          </span>
          <span>Quizora</span>
        </Link>

        {/* Right Side Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user ? (
            <>
              <span className="badge badge-primary">{user.role}</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-main)' }}>
                {user.fullName}
              </span>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '6px 14px' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" style={{ padding: '8px 16px' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
