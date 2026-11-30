import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router";
import { registerUser } from "../redux/authSlice";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleSubmit = async (event) => { event.preventDefault(); setError(""); try { await dispatch(registerUser({ username, email, password })).unwrap(); navigate("/login"); } catch (message) { setError(message || "Registration failed. Please try again."); } };

  return <main className="auth-page"><section className="auth-story"><span className="eyebrow">MAKE YOURSELF AT HOME</span><h1>Your story<br /><span>starts here.</span></h1><p>One account to share your videos, find your community, and keep the good stuff close.</p></section><div className="auth-card-wrap"><form className="auth-form" onSubmit={handleSubmit}><h2>Create your account</h2><p className="auth-subtitle">Join a community built around good stories.</p>{error && <div className="auth-error">{error}</div>}<label className="form-field"><span>Your name</span><input type="text" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="How should we call you?" /></label><label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><label className="form-field"><span>Password</span><input type="password" autoComplete="new-password" minLength="6" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" /></label><button className="primary-button">Create account</button><p className="auth-footnote">Already part of Frame? <Link to="/login">Log in</Link></p></form></div></main>;
};
export default Register;
