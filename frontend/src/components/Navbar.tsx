import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Invoicely</Link>
      </div>
      {user && (
        <div className="navbar-menu">
          <Link to="/" className="nav-link">
            Dashboard
          </Link>
          <Link to="/invoices" className="nav-link">
            Invoices
          </Link>
          <Link to="/invoices/new" className="nav-link nav-link-create">
            + New Invoice
          </Link>
          <div className="navbar-user">
            <span className="user-name">{user.name}</span>
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
