import React from 'react';
import { ClipboardList, Star, Clock, ChevronRight, ShoppingBag, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OrdersHistory = ({ setView }) => {
  const { orders, setActiveOrder, cancelOrder } = useApp();

  const handleTrackClick = (order) => {
    setActiveOrder(order);
    setView('tracking');
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'DELIVERED':
        return { backgroundColor: 'rgba(76, 175, 80, 0.15)', color: 'var(--veg-color)', border: '1px solid rgba(76, 175, 80, 0.3)' };
      case 'CANCELLED':
      case 'PENDING_PAYMENT':
        return { backgroundColor: 'rgba(244, 67, 54, 0.15)', color: 'var(--nonveg-color)', border: '1px solid rgba(244, 67, 54, 0.3)' };
      default: // PLACED, PREPARING, OUT_FOR_DELIVERY
        return { backgroundColor: 'var(--accent-gold-light)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold-border)' };
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '64px', maxWidth: '800px', marginTop: '32px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--accent-gold)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <ClipboardList size={24} /> My Food Orders
      </h2>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: 'var(--bg-secondary)', borderRadius: '18px', border: '1px solid var(--border-color)' }}>
          <ShoppingBag size={64} color="var(--text-secondary)" style={{ marginBottom: '16px', opacity: 0.5 }} />
          <h3>No orders placed yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px', marginBottom: '24px' }}>
            Browse delicious menus from premium restaurants near you.
          </p>
          <button className="btn btn-primary" onClick={() => setView('home')}>
            Explore Restaurants
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.slice().reverse().map((order) => (
            <div 
              key={order.id} 
              style={{ 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: '16px', 
                border: '1px solid var(--border-color)', 
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Card Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>{order.restaurantName}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                    Placed on {formatDate(order.createdAt)}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'monospace', display: 'block', marginTop: '4px' }}>
                    ID: #{order.id}
                  </span>
                </div>

                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: '800', 
                    padding: '6px 12px', 
                    borderRadius: '8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    ...getStatusBadgeStyle(order.status)
                  }}
                >
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Items Summary list */}
              <div style={{ 
                padding: '14px 16px', 
                backgroundColor: 'var(--bg-primary)', 
                borderRadius: '10px', 
                border: '1px solid var(--border-color)',
                fontSize: '13px'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                        {item.qty}x {item.name}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer Summary */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Paid Amount</span>
                  <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-gold)' }}>
                    ₹{order.totalAmount.toFixed(2)}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <button 
                      className="btn btn-outline" 
                      onClick={() => {
                        if (window.confirm("Are you sure you want to cancel this order? Paid amount will be refunded to your wallet.")) {
                          cancelOrder(order.id);
                        }
                      }} 
                      style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px', color: 'var(--nonveg-color)', borderColor: 'rgba(244,67,54,0.4)' }}
                    >
                      Cancel Order
                    </button>
                  )}
                  <button 
                    className="btn btn-outline" 
                    onClick={() => handleTrackClick(order)} 
                    style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px' }}
                  >
                    <Eye size={14} /> {order.status === 'DELIVERED' || order.status === 'CANCELLED' ? 'View Details' : 'Track Order'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
