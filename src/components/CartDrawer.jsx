import React, { useState } from 'react';
import { X, ShoppingBag, Plus, Minus, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CartDrawer = ({ isOpen, onClose, onCheckout }) => {
  const { cart, addToCart, removeFromCart, getCartTotal, clearCart } = useApp();
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  const handleApplyPromo = () => {
    const code = promoInput.toUpperCase().trim();
    if (code === 'PAYTM50') {
      setAppliedPromo({
        code,
        discountText: '50% off up to ₹100',
        calculateDiscount: (subtotal) => Math.min(100, subtotal * 0.5)
      });
      setPromoError('');
    } else if (code === 'PAYTMWALLET') {
      setAppliedPromo({
        code,
        discountText: 'Flat ₹50 off',
        calculateDiscount: (subtotal) => (subtotal > 150 ? 50 : 0)
      });
      setPromoError('');
    } else {
      setPromoError('Invalid promo code. Try PAYTM50 or PAYTMWALLET');
      setAppliedPromo(null);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError('');
  };

  const subtotal = getCartTotal();
  const deliveryFee = subtotal > 300 ? 0 : 30; // Free delivery over 300
  const discount = appliedPromo ? appliedPromo.calculateDiscount(subtotal) : 0;
  const grandTotal = subtotal + deliveryFee - discount;

  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    onCheckout(appliedPromo ? appliedPromo.code : null);
    onClose();
  };

  return (
    <>
      {/* Dark Overlay */}
      <div className={`cart-drawer-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}></div>

      {/* Cart Drawer */}
      <div className={`cart-drawer ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={20} color="var(--paytm-blue)" />
            <h2>Your Cart</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="cart-body">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <ShoppingBag size={80} />
              <h3>Your cart is empty</h3>
              <p>Add delicious meals from your favorite restaurants to place an order.</p>
            </div>
          ) : (
            <>
              {/* Restaurant Info */}
              <div style={{ padding: '4px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  Ordering From
                </span>
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--paytm-blue)' }}>
                  {cart[0].restaurantName}
                </h4>
              </div>

              {/* Cart Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto' }}>
                {cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`food-type-icon ${item.isVeg ? 'veg' : 'nonveg'}`}></span>
                        <span className="cart-item-name">{item.name}</span>
                      </div>
                      <span className="cart-item-price">₹{item.price * item.qty}</span>
                    </div>

                    {/* Quantity Controls */}
                    <div className="qty-btn">
                      <button onClick={() => removeFromCart(item.id)}><Minus size={14} /></button>
                      <span>{item.qty}</span>
                      <button onClick={() => addToCart(item, { id: item.restaurantId, name: item.restaurantName })}><Plus size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code section */}
              <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>
                    Apply Promo Code
                  </span>
                  
                  {appliedPromo ? (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      backgroundColor: 'var(--paytm-light-blue)', 
                      padding: '10px 16px', 
                      borderRadius: '8px',
                      border: '1px dashed var(--paytm-cyan)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Tag size={16} color="var(--paytm-cyan)" />
                        <div>
                          <strong style={{ fontSize: '13px', color: 'var(--paytm-blue)' }}>{appliedPromo.code}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{appliedPromo.discountText}</div>
                        </div>
                      </div>
                      <button 
                        onClick={removePromo} 
                        style={{ background: 'none', border: 'none', color: '#ff4d4f', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input 
                        type="text" 
                        placeholder="Try PAYTM50" 
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        style={{ 
                          flex: 1, 
                          padding: '8px 12px', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '8px',
                          fontSize: '13px'
                        }}
                      />
                      <button className="btn btn-outline" onClick={handleApplyPromo} style={{ borderRadius: '8px', padding: '0 16px' }}>
                        Apply
                      </button>
                    </div>
                  )}

                  {promoError && <span style={{ fontSize: '11px', color: '#ff4d4f' }}>{promoError}</span>}

                  {/* Promo Suggestions */}
                  {!appliedPromo && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <span 
                        onClick={() => { setPromoInput('PAYTM50'); }}
                        style={{ fontSize: '11px', backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      >
                        PAYTM50 (50% off)
                      </span>
                      <span 
                        onClick={() => { setPromoInput('PAYTMWALLET'); }}
                        style={{ fontSize: '11px', backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      >
                        PAYTMWALLET (₹50 off)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="cart-summary-line">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="cart-summary-line">
                <span>Delivery Partner Fee</span>
                <span>{deliveryFee === 0 ? <strong style={{ color: 'var(--veg-color)' }}>FREE</strong> : `₹${deliveryFee}`}</span>
              </div>
              {discount > 0 && (
                <div className="cart-summary-line" style={{ color: 'var(--veg-color)', fontWeight: '600' }}>
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="cart-summary-line total">
                <span>To Pay</span>
                <span>₹{grandTotal}</span>
              </div>
            </div>

            <button className="btn btn-primary cart-checkout-btn" onClick={handleCheckoutClick}>
              Proceed to Pay ₹{grandTotal}
            </button>
          </div>
        )}
      </div>
    </>
  );
};
