import React, { useState } from 'react';
import { X, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login, signup } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Failed to login');
        }
      } else {
        if (!name) {
          setError('Name is required');
          setLoading(false);
          return;
        }
        const res = await signup(name, email, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Failed to sign up');
        }
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gateway-overlay" style={{ zIndex: 250 }}>
      <div className="gateway-modal" style={{ maxWidth: '400px', animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {/* Header */}
        <div className="gateway-header">
          <span style={{ fontWeight: '800', fontSize: '18px', color: 'var(--accent-gold)' }}>
            {isLogin ? 'Login to Order Kro' : 'Create Account'}
          </span>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {error && (
            <div style={{ 
              backgroundColor: 'rgba(244, 67, 54, 0.1)', 
              border: '1px solid rgba(244, 67, 54, 0.3)', 
              color: 'var(--nonveg-color)', 
              padding: '10px 14px', 
              borderRadius: '8px', 
              fontSize: '12px',
              fontWeight: '500'
            }}>
              {error}
            </div>
          )}

          {/* Name Field (Sign-up only) */}
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>FULL NAME</label>
              <input 
                type="text" 
                placeholder="Abhishek Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ 
                  padding: '10px 14px', 
                  borderRadius: '8px', 
                  border: '1px solid var(--border-color)', 
                  backgroundColor: 'var(--bg-primary)', 
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {/* Email Field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>EMAIL ADDRESS</label>
            <input 
              type="email" 
              placeholder="user@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ 
                padding: '10px 14px', 
                borderRadius: '8px', 
                border: '1px solid var(--border-color)', 
                backgroundColor: 'var(--bg-primary)', 
                color: 'var(--text-primary)',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          {/* Password Field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>PASSWORD</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ 
                  width: '100%',
                  padding: '10px 40px 10px 14px', 
                  borderRadius: '8px', 
                  border: '1px solid var(--border-color)', 
                  backgroundColor: 'var(--bg-primary)', 
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', 
                  right: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary" 
            style={{ width: '100%', height: '44px', borderRadius: '8px', fontSize: '14px', marginTop: '8px' }}
          >
            {loading ? 'Authenticating...' : isLogin ? 'Login Now' : 'Create Account'}
          </button>

          {/* Switch link */}
          <div style={{ textAlign: 'center', fontSize: '12px', marginTop: '8px', color: 'var(--text-secondary)' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span 
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              style={{ color: 'var(--accent-gold)', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </span>
          </div>

          {isLogin && (
            <div style={{ 
              marginTop: '12px', 
              padding: '10px', 
              backgroundColor: 'rgba(255, 193, 7, 0.05)', 
              border: '1px dashed var(--accent-gold-border)', 
              borderRadius: '8px',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              textAlign: 'center'
            }}>
              💡 Demo credentials:<br />
              Email: <strong>user@gmail.com</strong> / Password: <strong>password</strong>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};
