import React, { useEffect, useState } from 'react';
import { Clock, Check, User, Phone, MapPin, AlertCircle, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OrderTracking = ({ setView }) => {
  const { activeOrder, trackOrder, cancelOrder } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  // Poll for updates every 4 seconds to sync status from Express server simulation
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'DELIVERED' || activeOrder.status === 'CANCELLED') return;

    const timer = setInterval(async () => {
      setRefreshing(true);
      await trackOrder(activeOrder.id);
      setRefreshing(false);
    }, 4000);

    return () => clearInterval(timer);
  }, [activeOrder]);

  if (!activeOrder) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '64px 24px' }}>
        <AlertCircle size={48} color="#ff4d4f" style={{ marginBottom: '16px' }} />
        <h3>No active order found to track</h3>
        <button className="btn btn-primary" onClick={() => setView('home')} style={{ marginTop: '16px' }}>
          Browse Restaurants
        </button>
      </div>
    );
  }

  const { id, restaurantName, items, totalAmount, status, deliveryTimeline, deliveryPartner, discount } = activeOrder;

  // Helper to determine status classes
  const getStepStatusClass = (step) => {
    const states = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    const currentIdx = states.indexOf(status);
    const stepIdx = states.indexOf(step);

    if (currentIdx > stepIdx) return 'completed';
    if (currentIdx === stepIdx) return 'active';
    return '';
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const handleCancelClick = async () => {
    if (window.confirm("Are you sure you want to cancel this order? It will be refunded to your wallet.")) {
      const res = await cancelOrder(id);
      if (!res.success) {
        alert(res.error || "Failed to cancel order");
      }
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--accent-gold)' }}>Track Your Food Order</h2>
        {refreshing && (
          <span style={{ fontSize: '11px', color: 'var(--accent-gold)', backgroundColor: 'var(--accent-gold-light)', padding: '2px 8px', borderRadius: '4px', height: 'fit-content' }}>
            Syncing...
          </span>
        )}
      </div>

      <div className="tracker-container">
        {/* Main Tracker Panel */}
        <div className="tracker-main">
          <div className="tracker-header">
            <div className="tracker-id-box">
              <h2>Order #{id}</h2>
              <span>Placed from <strong>{restaurantName}</strong></span>
            </div>
            <div className="tracker-status-tag" style={{
              backgroundColor: status === 'CANCELLED' ? 'rgba(244, 67, 54, 0.15)' : 'var(--accent-gold-light)',
              color: status === 'CANCELLED' ? 'var(--nonveg-color)' : 'var(--accent-gold)',
              borderColor: status === 'CANCELLED' ? 'rgba(244, 67, 54, 0.3)' : 'var(--accent-gold-border)'
            }}>
              {status.replace(/_/g, ' ')}
            </div>
          </div>

          {/* Cancellation Banner Alert */}
          {status === 'CANCELLED' && (
            <div style={{ 
              backgroundColor: 'rgba(244, 67, 54, 0.12)', 
              border: '1px solid rgba(244, 67, 54, 0.3)', 
              color: 'var(--nonveg-color)', 
              padding: '16px', 
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              animation: 'fadeIn 0.3s ease'
            }}>
              <AlertCircle size={20} />
              <div>
                <span>This order was cancelled. </span>
                {deliveryTimeline.cancelled && (
                  <span style={{ display: 'block', fontSize: '11px', fontWeight: 'normal', marginTop: '2px', opacity: 0.8 }}>
                    Cancelled at {formatTime(deliveryTimeline.cancelled)}
                  </span>
                )}
                <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-primary)', marginTop: '4px' }}>
                  Refund of ₹{totalAmount.toFixed(2)} has been credited to your Paytm Wallet.
                </span>
              </div>
            </div>
          )}

          {/* Timeline Nodes */}
          <div className="tracker-steps">
            {/* Step 1: Order Placed */}
            <div className={`tracker-step-node ${status === 'CANCELLED' ? 'completed' : getStepStatusClass('PLACED')}`}>
              <div className="tracker-step-icon" style={{
                backgroundColor: status === 'CANCELLED' ? 'var(--accent-gold)' : undefined,
                borderColor: status === 'CANCELLED' ? 'var(--accent-gold)' : undefined
              }}>
                {(status === 'CANCELLED' || getStepStatusClass('PLACED') === 'completed') && <Check size={14} color="#000000" style={{ margin: '3px' }} />}
              </div>
              <span className="tracker-step-title">Order Placed & Confirmed</span>
              <span className="tracker-step-time">
                {deliveryTimeline.placed ? `Confirmed at ${formatTime(deliveryTimeline.placed)}` : 'Awaiting confirmation...'}
              </span>
            </div>

            {/* Custom timeline display for cancelled order */}
            {status === 'CANCELLED' ? (
              <div className="tracker-step-node completed">
                <div className="tracker-step-icon" style={{ backgroundColor: 'var(--nonveg-color)', borderColor: 'var(--nonveg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={14} color="#ffffff" strokeWidth={3} />
                </div>
                <span className="tracker-step-title" style={{ color: 'var(--nonveg-color)' }}>Order Cancelled</span>
                <span className="tracker-step-time">
                  Cancelled at {formatTime(deliveryTimeline.cancelled)}
                </span>
              </div>
            ) : (
              <>
                {/* Step 2: Preparing */}
                <div className={`tracker-step-node ${getStepStatusClass('PREPARING')}`}>
                  <div className="tracker-step-icon">
                    {getStepStatusClass('PREPARING') === 'completed' && <Check size={14} color="#ffffff" style={{ margin: '3px' }} />}
                  </div>
                  <span className="tracker-step-title">Food is Being Prepared</span>
                  <span className="tracker-step-time">
                    {deliveryTimeline.preparing ? `Started cooking at ${formatTime(deliveryTimeline.preparing)}` : 'Waiting for kitchen...'}
                  </span>
                </div>

                {/* Step 3: Out for Delivery */}
                <div className={`tracker-step-node ${getStepStatusClass('OUT_FOR_DELIVERY')}`}>
                  <div className="tracker-step-icon">
                    {getStepStatusClass('OUT_FOR_DELIVERY') === 'completed' && <Check size={14} color="#ffffff" style={{ margin: '3px' }} />}
                  </div>
                  <span className="tracker-step-title">Out for Delivery</span>
                  <span className="tracker-step-time">
                    {deliveryTimeline.outForDelivery ? `Dispatched at ${formatTime(deliveryTimeline.outForDelivery)}` : 'Preparing package...'}
                  </span>
                </div>

                {/* Step 4: Delivered */}
                <div className={`tracker-step-node ${getStepStatusClass('DELIVERED')}`}>
                  <div className="tracker-step-icon">
                    {getStepStatusClass('DELIVERED') === 'completed' && <Check size={14} color="#ffffff" style={{ margin: '3px' }} />}
                  </div>
                  <span className="tracker-step-title">Delivered</span>
                  <span className="tracker-step-time">
                    {deliveryTimeline.delivered ? `Delivered at ${formatTime(deliveryTimeline.delivered)}` : 'Pending arrival...'}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Delivery Executive Info */}
          {!deliveryPartner && status === 'CANCELLED' ? null : deliveryPartner && (
            <div className="tracker-partner-box" style={{ animation: 'fadeIn 0.3s ease' }}>
              <div className="tracker-partner-avatar">
                <User size={24} />
              </div>
              <div className="tracker-partner-info">
                <span className="tracker-partner-name">{deliveryPartner.name}</span>
                <span className="tracker-partner-vehicle">{deliveryPartner.vehicle}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', marginTop: '2px', color: 'var(--text-secondary)' }}>
                  <span>⭐ {deliveryPartner.rating} Rating</span>
                  <span>•</span>
                  <span>Contact: {deliveryPartner.phone}</span>
                </div>
              </div>
              <button 
                onClick={() => alert(`Simulated call to ${deliveryPartner.name}`)}
                className="btn btn-secondary" 
                style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '12px' }}
              >
                <Phone size={12} /> Call
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="tracker-sidebar">
          {/* Order Summary */}
          <div className="summary-card">
            <h3 className="summary-title">Order Items</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              {items.map((item) => (
                <div key={item.id} className="summary-item-row">
                  <span>{item.qty}x {item.name}</span>
                  <span style={{ fontWeight: '600' }}>₹{item.price * item.qty}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {discount > 0 && (
                <div className="summary-item-row" style={{ color: 'var(--veg-color)' }}>
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="summary-item-row" style={{ fontWeight: '700', fontSize: '15px' }}>
                <span>Amount Paid</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Destination */}
          <div className="summary-card">
            <h3 className="summary-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={16} color="var(--accent-gold)" /> Delivery Address
            </h3>
            <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong>Home (Default)</strong>
              <span style={{ color: 'var(--text-secondary)' }}>
                B-12, Sector 62, Noida, Uttar Pradesh - 201301
              </span>
            </div>
          </div>

          {/* Interactive Cancel Order Button inside Tracking Sidebar */}
          {(status === 'PLACED' || status === 'PREPARING') && (
            <button 
              className="btn btn-outline" 
              onClick={handleCancelClick}
              style={{ width: '100%', height: '44px', borderRadius: '12px', color: 'var(--nonveg-color)', borderColor: 'rgba(244, 67, 54, 0.4)', marginBottom: '8px' }}
            >
              Cancel Order
            </button>
          )}

          <button className="btn btn-outline" onClick={() => setView('home')} style={{ width: '100%', height: '44px', borderRadius: '12px' }}>
            Go Back to Restaurants <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
