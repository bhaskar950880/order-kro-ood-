import React from 'react';
import { Search, ShoppingBag, Wallet, ArrowLeft, ClipboardList, User, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar = ({ 
  setView, 
  searchQuery, 
  setSearchQuery, 
  toggleCart, 
  currentView,
  onAuthClick
}) => {
  const { wallet, getCartCount, user, logout } = useApp();

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Logo Section */}
        <div className="logo-section" onClick={() => setView('home')}>
          <h1>Paytm<span>Food</span></h1>
        </div>

        {/* Search Bar - only visible on home view */}
        {currentView === 'home' ? (
          <div className="search-bar-container">
            <input 
              type="text" 
              className="search-bar" 
              placeholder="Search for restaurants, cuisines or dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="search-icon" size={18} />
          </div>
        ) : (
          <div style={{ flex: 1, maxWidth: '480px' }}>
            <button 
              className="btn btn-text" 
              onClick={() => setView('home')}
              style={{ color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}
            >
              <ArrowLeft size={18} /> Back to Restaurants
            </button>
          </div>
        )}

        {/* Nav Actions */}
        <div className="nav-actions">
          
          {user ? (
            <>
              {/* My Orders Badge */}
              <div className="nav-wallet-badge" onClick={() => setView('orders')}>
                <ClipboardList size={16} />
                <span>My Orders</span>
              </div>

              {/* Wallet Balance Badge */}
              <div className="nav-wallet-badge" onClick={() => setView('wallet')}>
                <Wallet size={16} />
                <span>₹{wallet.balance.toFixed(2)}</span>
              </div>

              {/* User profile identifier */}
              <div className="nav-wallet-badge" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px dashed var(--accent-gold-border)' }}>
                <User size={16} color="var(--accent-gold)" />
                <span>{user.name.split(' ')[0]}</span>
              </div>

              {/* Logout button */}
              <button 
                onClick={logout} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)', 
                  cursor: 'pointer', 
                  fontSize: '12px',
                  fontWeight: '600',
                  padding: '8px'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={onAuthClick} style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px' }}>
              <LogIn size={14} /> Login
            </button>
          )}

          {/* Cart Icon */}
          <button className="nav-cart-btn" onClick={toggleCart}>
            <ShoppingBag size={20} />
            <span>Cart</span>
            {getCartCount() > 0 && (
              <span className="cart-count">{getCartCount()}</span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};
