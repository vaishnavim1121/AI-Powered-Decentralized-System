import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../services/api';
import NetworkField from '../components/NetworkField';
import '../styles/tokens.css';
import './Auth.css';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoginPortal, setShowLoginPortal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!showLoginPortal) return undefined;
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1450;
    const timeout = window.setTimeout(() => navigate('/dashboard'), delay);
    return () => window.clearTimeout(timeout);
  }, [navigate, showLoginPortal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.post('/login', { username, password });
        const token = response.data.access_token;

        if (!token) {
          toast.error('❌ No token received from server');
          setLoading(false);
          return;
        }

        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        toast.success('✅ Welcome back!');
        setShowLoginPortal(true);
      } else {
        if (password !== confirmPassword) {
          toast.error('❌ Passwords do not match');
          setLoading(false);
          return;
        }
        await api.post('/register', { username, password });
        toast.success('✅ Account created! Please login.');
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
        setLoading(false);
      }
    } catch (err) {
      const msg = err.response?.data?.msg || 'Something went wrong';
      toast.error('❌ ' + msg);
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <NetworkField />
        <Link to="/" className="auth-back">← <span>Back to home</span></Link>
        <div className="auth-story-content">
          <Link to="/" className="auth-brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span> ADCTIN</Link>
          <span className="eyebrow"><span className="status-dot" /> COLLECTIVE DEFENSE NETWORK</span>
          <h1>{isLogin ? <>The network<br /><span>is watching.</span></> : <>Make the<br /><span>network stronger.</span></>}</h1>
          <p>{isLogin
            ? 'One clear signal can change the outcome. Sign in to see what the network sees.'
            : 'Create an account to share intelligence and help your community stay ahead.'}
          </p>
        </div>
        <div className="auth-story-footer">
          <span><i /> AI-POWERED DETECTION</span>
          <span><i /> VERIFIED ON-CHAIN</span>
          <span><i /> SHARED IN REAL TIME</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-form-heading">
            <span className="eyebrow">SECURE ACCESS / 01</span>
            <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
            <p>{isLogin ? 'Sign in to your threat intelligence workspace.' : 'Join the decentralized intelligence network.'}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="auth-username">Username</label>
            <input id="auth-username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" placeholder="Your username" />

            <label htmlFor="auth-password">Password</label>
            <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="Your password" />

            {!isLogin && (
              <>
                <label htmlFor="auth-confirm-password">Confirm password</label>
                <input id="auth-confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password" placeholder="Enter your password again" />
              </>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Please wait…' : (isLogin ? 'Sign in to network' : 'Create account')}
              {!loading && <span aria-hidden="true">↗</span>}
            </button>
          </form>

          <div className="auth-switch">
            <span>{isLogin ? 'New to the network?' : 'Already part of the network?'}</span>
            <button type="button" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Create an account' : 'Sign in'}
            </button>
          </div>
          <div className="auth-privacy"><span>◇</span> Your intelligence. Your control. Shared by design.</div>
        </div>
      </section>
      <ToastContainer position="top-right" autoClose={3000} />
      {showLoginPortal && (
        <div className="login-portal" role="status" aria-label="Opening the ADCTIN network">
          <div className="portal-ring" aria-hidden="true" />
          <div className="portal-wordmark" aria-hidden="true">
            {'ADCTIN'.split('').map((letter, index) => (
              <span key={letter} style={{ '--letter-index': index }}>{letter}</span>
            ))}
          </div>
          <span className="portal-caption">ESTABLISHING SECURE CONNECTION</span>
        </div>
      )}
    </main>
  );
};

export default Auth;
