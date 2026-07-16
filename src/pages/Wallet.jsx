import React, { useState } from 'react';
import { Wallet as WalletIcon, Plus, History, ArrowDownLeft, ArrowUpRight, Check, X, QrCode } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Wallet = ({ setView }) => {
  const { wallet, addMoneyToWallet } = useApp();
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAddMoneySubmit = async (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(addAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    setLoading(true);
    // Simulate loading for 1.5 seconds
    setTimeout(async () => {
      await addMoneyToWallet(parsedAmount);
      setLoading(false);
      setSuccess(true);
      setAddAmount('');
      
      // Keep success screen for 1.5 seconds
      setTimeout(() => {
        setSuccess(false);
        setShowAddMoneyModal(false);
      }, 1500);
    }, 1500);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="container" style={{ paddingBottom: '64px', maxWidth: '800px', marginTop: '32px' }}>
      {/* Wallet Balance Card */}
      <div className="wallet-card">
        <div className="wallet-card-header">
          <div className="wallet-brand">
            Paytm<span>wallet</span>
          </div>
          <div style={{ padding: '4px 10px', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '6px', fontSize: '11px', fontWeight: '600' }}>
            Secured Pay
          </div>
        </div>
        <div>
          <span className="wallet-balance-label">Available Balance</span>
          <div className="wallet-balance-val">₹{wallet.balance.toFixed(2)}</div>
        </div>
        <div className="wallet-actions">
          <button className="btn btn-primary" onClick={() => setShowAddMoneyModal(true)} style={{ backgroundColor: '#ffffff', color: 'var(--paytm-blue)' }}>
            <Plus size={16} /> Add Money
          </button>
          <button 
            className="btn btn-outline" 
            onClick={() => alert("QR code scanner would launch on mobile. Scan any merchant QR to make instant payments!")} 
            style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            <QrCode size={16} /> Scan QR to Pay
          </button>
        </div>
      </div>

      {/* Transaction History Logs */}
      <div className="wallet-transactions-section">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: '700', marginBottom: '20px', color: 'var(--paytm-blue)' }}>
          <History size={18} /> Transaction History
        </h3>

        <div className="transaction-list">
          {wallet.transactions && wallet.transactions.length > 0 ? (
            wallet.transactions.slice().reverse().map((tx) => (
              <div key={tx.id} className="transaction-item">
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ 
                    width: '36px', 
                    height: '36px', 
                    borderRadius: '50%', 
                    backgroundColor: tx.type === 'CREDIT' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(15, 32, 60, 0.05)',
                    color: tx.type === 'CREDIT' ? 'var(--veg-color)' : 'var(--paytm-blue)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    {tx.type === 'CREDIT' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div className="tx-info">
                    <span className="tx-desc">{tx.description}</span>
                    <span className="tx-date">{formatDate(tx.date)}</span>
                  </div>
                </div>
                <div className={`tx-amount ${tx.type === 'CREDIT' ? 'credit' : 'debit'}`}>
                  {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-secondary)' }}>
              No transactions recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Add Money Modal Pop-up */}
      {showAddMoneyModal && (
        <div className="gateway-overlay">
          <div className="gateway-modal" style={{ maxWidth: '380px' }}>
            <div className="gateway-header">
              <span style={{ fontWeight: '700', color: 'var(--paytm-blue)' }}>Add Money to Wallet</span>
              <button className="close-btn" onClick={() => setShowAddMoneyModal(false)}>
                <X size={20} />
              </button>
            </div>

            {success ? (
              <div style={{ padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--veg-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                  <Check size={36} style={{ margin: 'auto' }} />
                </div>
                <h3 style={{ fontWeight: '700', color: 'var(--paytm-blue)' }}>Money Added Successfully</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Wallet balance has been updated.</p>
              </div>
            ) : (
              <form onSubmit={handleAddMoneySubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>
                    ENTER AMOUNT (₹)
                  </label>
                  <input 
                    type="number" 
                    placeholder="Enter amount (e.g. 500)"
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    required
                    style={{ 
                      width: '100%', 
                      padding: '12px 16px', 
                      fontSize: '18px', 
                      fontWeight: '700', 
                      textAlign: 'center',
                      borderRadius: '8px', 
                      border: '2px solid var(--border-color)',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Popular amount shortcuts */}
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  {[100, 500, 1000].map((amt) => (
                    <button 
                      key={amt} 
                      type="button" 
                      onClick={() => setAddAmount(amt.toString())}
                      style={{ 
                        flex: 1, 
                        padding: '6px 12px', 
                        backgroundColor: '#f1f5f9', 
                        border: '1px solid var(--border-color)', 
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer' 
                      }}
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn btn-primary" 
                  style={{ width: '100%', height: '44px', borderRadius: '8px', fontSize: '15px', marginTop: '8px' }}
                >
                  {loading ? 'Processing...' : 'Proceed to Add Money'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
