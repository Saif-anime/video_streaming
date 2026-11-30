import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { loginUser } from "../redux/authSlice";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const handleSubmit = async (event) => { event.preventDefault(); try { await dispatch(loginUser({ email, password })).unwrap(); navigate("/"); } catch {} };

  return <main className="auth-page"><section className="auth-story"><span className="eyebrow">A GOOD PLACE TO PRESS PLAY</span><h1>Come back to<br /><span>your people.</span></h1><p>Pick up where you left off, share what moved you, and find the next story worth your time.</p></section><div className="auth-card-wrap"><form className="auth-form" onSubmit={handleSubmit}><h2>Welcome back</h2><p className="auth-subtitle">Log in to your Frame account.</p>{error && <div className="auth-error">{error}</div>}<label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><label className="form-field"><span>Password</span><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></label><button className="primary-button" disabled={loading}>{loading ? "Logging in…" : "Log in to Frame"}</button><p className="auth-footnote">New around here? <Link to="/register">Create an account</Link></p></form></div></main>;
};
export default Login;
