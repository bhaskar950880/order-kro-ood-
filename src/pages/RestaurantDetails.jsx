import React, { useState } from 'react';
import { Star, Clock, Heart, Search, ChevronRight, AlertCircle, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RestaurantDetails = ({ setView, toggleCart }) => {
  const { activeRestaurant, cart, addToCart, removeFromCart } = useApp();
  const [menuSearch, setMenuSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  if (!activeRestaurant) {
    return (
      <div style={{ textAlign: 'center', padding: '64px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <AlertCircle size={48} color="var(--accent-gold)" />
        <h3>No restaurant selected</h3>
        <button className="btn btn-primary" onClick={() => setView('home')} style={{ marginTop: '16px' }}>
          Back to Home
        </button>
      </div>
    );
  }

  // Get qty of item in cart
  const getItemQty = (itemId) => {
    const cartItem = cart.find(item => item.id === itemId);
    return cartItem ? cartItem.qty : 0;
  };

  // Filter menu items based on Search & Veg-Only toggles
  const filteredMenu = activeRestaurant.menu.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
                          item.description.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesVeg = vegOnly ? item.isVeg === true : true;
    return matchesSearch && matchesVeg;
  });

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Detail Header Banner */}
      <div className="detail-header">
        <div className="container detail-header-container">
          <div className="detail-info">
            <span style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
              Home <ChevronRight size={12} /> Delhi <ChevronRight size={12} /> {activeRestaurant.name}
            </span>
            <h1 className="detail-title" style={{ margin: '12px 0' }}>{activeRestaurant.name}</h1>
            <p className="detail-cuisine">{activeRestaurant.cuisine}</p>
            
            <div className="detail-metrics">
              <div className="metric-item">
                <span className="metric-label">Rating</span>
                <span className="metric-value">
                  <span className="metric-rating">
                    <Star size={14} fill="#ffffff" color="transparent" />
                    {activeRestaurant.rating.toFixed(1)}
                  </span>
                </span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Delivery Time</span>
                <span className="metric-value">{activeRestaurant.deliveryTime}</span>
              </div>
              <div className="metric-item">
                <span className="metric-label">Cost For Two</span>
                <span className="metric-value">₹{activeRestaurant.costForTwo}</span>
              </div>
            </div>
          </div>

          {/* Paytm Promo Box */}
          {activeRestaurant.promo && (
            <div className="detail-promo-box">
              <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--accent-gold-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Star size={20} color="var(--accent-gold)" style={{ margin: 'auto' }} />
              </div>
              <div>
                <span style={{ fontSize: '10px', display: 'block', opacity: 0.6, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  Paytm Promotion Offer
                </span>
                <strong>{activeRestaurant.promo}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container">
        {/* Search & Veg toggle bar */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          backgroundColor: 'var(--bg-secondary)', 
          padding: '16px 24px', 
          borderRadius: '12px', 
          border: '1px solid var(--border-color)',
          marginBottom: '24px'
        }}>
          {/* Inner Search */}
          <div style={{ position: 'relative', flex: 1, maxWidth: '360px' }}>
            <input 
              type="text" 
              placeholder={`Search in menu of ${activeRestaurant.name}...`}
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '8px 12px 8px 36px', 
                borderRadius: '8px', 
                border: '1px solid var(--border-color)', 
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '13px' 
              }}
            />
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          </div>

          {/* Pure Veg only toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>
            <input 
              type="checkbox" 
              checked={vegOnly} 
              onChange={() => setVegOnly(!vegOnly)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--accent-gold)' }}
            />
            Veg Only
          </label>
        </div>

        {/* Menu Grid / List */}
        <div className="menu-layout">
          {/* Menu Categories Sidebar (Standard Swiggy/Zomato style) */}
          <div className="menu-sidebar">
            <h3 className="sidebar-title">Categories</h3>
            <div className="menu-category-link active">Recommended ({filteredMenu.length})</div>
            <div className="menu-category-link">Main Course</div>
            <div className="menu-category-link">Beverages</div>
            <div className="menu-category-link">Quick Snacks</div>
          </div>

          {/* Menu Items lists */}
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#ffffff' }}>
              Recommended Dishes
            </h2>

            {filteredMenu.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                <AlertCircle size={32} color="var(--accent-gold)" style={{ marginBottom: '12px' }} />
                <h4>No dishes found</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Try tweaking your search keywords or veg toggle.</p>
              </div>
            ) : (
              <div className="menu-list-section">
                {filteredMenu.map((item) => {
                  const qty = getItemQty(item.id);
                  return (
                    <div key={item.id} className="menu-item-card">
                      <div className="menu-item-info">
                        <span className={`food-type-icon ${item.isVeg ? 'veg' : 'nonveg'}`}></span>
                        <h4 className="menu-item-name">{item.name}</h4>
                        <span className="menu-item-price">₹{item.price}</span>
                        <p className="menu-item-desc">{item.description}</p>
                      </div>

                      {/* Add button / quantity selectors */}
                      <div className="menu-item-action">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="menu-item-image" />
                        ) : (
                          <div className="menu-item-img-placeholder">
                            <ShoppingBag size={24} />
                          </div>
                        )}
                        <div className="add-btn-container">
                          {qty > 0 ? (
                            <div className="qty-btn">
                              <button onClick={() => removeFromCart(item.id)}>-</button>
                              <span>{qty}</span>
                              <button onClick={() => addToCart(item, activeRestaurant)}>+</button>
                            </div>
                          ) : (
                            <button className="add-btn" onClick={() => addToCart(item, activeRestaurant)}>
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
