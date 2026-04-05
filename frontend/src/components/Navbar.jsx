import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <div className="navbar anim-slide-down">
            <div className="navbar-inner">
                {/* Logo */}
                <NavLink to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
                    <div className="nav-logo-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                        </svg>
                    </div>
                    HabitSync
                </NavLink>

                {/* Nav links */}
                <div className="nav-links">
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    >
                        Dashboard
                    </NavLink>
                    <NavLink
                        to="/analytics"
                        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    >
                        Analytics
                    </NavLink>
                </div>

                {/* User */}
                <div className="nav-user">
                    <div className="avatar">
                        {user?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span className="nav-username">{user?.username}</span>
                    <div className="nav-divider" />
                    <button className="btn-logout" onClick={handleLogout}>
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
