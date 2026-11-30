import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../redux/authSlice";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = async () => { await dispatch(logoutUser()); navigate("/"); };

  return (
    <header className="site-header"><div className="nav-inner">
      <Link to="/" className="brand"><span className="brand-mark"><span>▶</span></span><span>frame<span className="brand-period">.</span><small>VIDEO COMMUNITY</small></span></Link>
      <nav className="main-nav"><Link to="/" className="nav-link active">Discover</Link>{user && <Link to="/dashboard" className="nav-link">Your studio</Link>}</nav>
      <div className="nav-actions">{user ? <><Link to="/dashboard/add_video" className="upload-link"><span>＋</span> Upload</Link><button onClick={handleLogout} className="profile-button" title="Log out"><span className="profile-avatar">{user.username?.charAt(0)?.toUpperCase() || "U"}</span><span className="profile-name">{user.username}</span><span className="logout-caret">⌄</span></button></> : <><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="nav-join">Join free <span>↗</span></Link></>}</div>
    </div></header>
  );
};

export default Navbar;
