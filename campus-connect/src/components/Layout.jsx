import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, LogOut, Sparkles } from 'lucide-react';
import { clearSession, getStoredUser } from '../api';

export default function Layout({ children }) {
  const user = getStoredUser();
  const navigate = useNavigate();
  function logout() { clearSession(); navigate('/'); window.location.reload(); }

  return <>
    <header className="topbar">
      <Link to="/" className="brand" aria-label="CampusConnect home">
        <span className="brand-mark"><Sparkles size={18} strokeWidth={2.2}/></span>
        <span className="brand-name">campus<span>connect.</span></span>
      </Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Discover</NavLink>
        <NavLink to="/predict">Placement lab</NavLink>
        {user && <NavLink to="/my-rsvps">My plans</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="nav-user">
        {user ? <><span className="user-name">Hey, {user.name?.split(' ')[0]}</span><button className="icon-btn logout-btn" onClick={logout} title="Log out"><LogOut size={16}/></button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="btn btn-small nav-join" to="/register">Get started <ArrowUpRight size={15}/></Link></>}
      </div>
    </header>
    <main>{children}</main>
    <footer className="site-footer">
      <div className="footer-top"><Link to="/" className="brand"><span className="brand-mark"><Sparkles size={17}/></span><span className="brand-name">campus<span>connect.</span></span></Link><p>Less scrolling. More showing up.</p><Link to="/" className="footer-back">Back to top ↑</Link></div>
      <div className="footer-bottom"><span>MADE FOR CAMPUS LIFE</span><small>Full Stack Bootcamp · Learning project</small><span>© 2026 CAMPUSCONNECT</span></div>
    </footer>
  </>;
}
