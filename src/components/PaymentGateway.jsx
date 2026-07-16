import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, Smartphone, CircleCheck, Volume2, X, CreditCard, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PaymentGateway = ({ order, onPaymentSuccess, onCancel }) => {
  const { wallet, processPayment, user } = useApp();
  const [selectedMethod, setSelectedMethod] = useState('UPI'); // 'WALLET' or 'UPI'
  const [selectedBank, setSelectedBank] = useState('SBI'); // 'SBI' or 'HDFC'
  const [upiPin, setUpiPin] = useState([]);
  const [paymentState, setPaymentState] = useState('CHOOSING'); // 'CHOOSING', 'PHONEPE_DETAILS', 'ENTERING_PIN', 'PROCESSING', 'SUCCESS', 'ERROR'
  const [errorMessage, setErrorMessage] = useState('');

  // Synthesize PhonePe triple-tone notification chime
  const playPhonePeChime = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      const playTone = (freq, startTime, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + startTime);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + startTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + startTime);
        osc.stop(audioCtx.currentTime + startTime + duration);
      };

      // Play PhonePe's iconic triple rising notification tone
      playTone(880, 0, 0.3);      // A5
      playTone(1320, 0.12, 0.3);  // E6
      playTone(1760, 0.24, 0.4);  // A6
    } catch (e) {
      console.warn("AudioContext block by browser policy:", e);
    }
  };

  const handlePayClick = () => {
    if (selectedMethod === 'WALLET') {
      if (wallet.balance < order.totalAmount) {
        setErrorMessage('Insufficient wallet balance. Please add money first.');
        return;
      }
      executePayment('WALLET');
    } else {
      // Go to PhonePe Details screen
      setPaymentState('PHONEPE_DETAILS');
    }
  };

  const executePayment = async (method) => {
    setPaymentState('PROCESSING');
    setErrorMessage('');
    
    // Simulate payment loading
    setTimeout(async () => {
      const success = await processPayment(order.id, method);
      if (success) {
        setPaymentState('SUCCESS');
        playPhonePeChime();
      } else {
        setPaymentState('ERROR');
        setErrorMessage('Payment failed. Please try again.');
      }
    }, 2000);
  };

  const handleKeyPress = (num) => {
    if (upiPin.length < 4) {
      const newPin = [...upiPin, num];
      setUpiPin(newPin);
    }
  };

  const handleBackspace = () => {
    setUpiPin(prev => prev.slice(0, -1));
  };

  const handlePinSubmit = () => {
    if (upiPin.length === 4) {
      executePayment('UPI');
    } else {
      alert('Please enter a 4-digit UPI PIN');
    }
  };

  useEffect(() => {
    if (paymentState === 'SUCCESS') {
      const timer = setTimeout(() => {
        onPaymentSuccess(order.id);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [paymentState]);

  return (
    <div className="gateway-overlay">
      <div className="gateway-modal" style={{ border: '1px solid #5f259f' }}>
        
        {/* Navbar (Only on Choose method screen) */}
        {paymentState === 'CHOOSING' && (
          <div className="gateway-header">
            <span style={{ fontWeight: '800', color: 'var(--accent-gold)' }}>Select Payment Method</span>
            <button className="close-btn" onClick={onCancel}>
              <X size={20} />
            </button>
          </div>
        )}

        {paymentState === 'CHOOSING' && (
          <>
            <div className="gateway-amount-box">
              <span>Pay to Order Kro</span>
              <h2>₹{order.totalAmount.toFixed(2)}</h2>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '11px', opacity: 0.8 }}>
                <ShieldCheck size={14} color="var(--accent-gold)" /> Secured transaction
              </div>
            </div>

            <div className="gateway-options">
              {/* PhonePe UPI Option */}
              <div 
                className={`payment-option-card ${selectedMethod === 'UPI' ? 'selected' : ''}`}
                onClick={() => setSelectedMethod('UPI')}
                style={{ borderColor: selectedMethod === 'UPI' ? '#5f259f' : 'var(--border-color)' }}
              >
                <div className="option-radio" style={{ borderColor: selectedMethod === 'UPI' ? '#5f259f' : 'var(--border-color)' }}>
                  {selectedMethod === 'UPI' && <div style={{ width: '10px', height: '10px', backgroundColor: '#5f259f', borderRadius: '50%' }}></div>}
                </div>
                <div className="option-details">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Mock PhonePe Logo */}
                    <div style={{ width: '22px', height: '22px', backgroundColor: '#5f259f', color: '#ffffff', borderRadius: '6px', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Pe
                    </div>
                    <span className="option-title">PhonePe UPI</span>
                  </div>
                  <span className="option-subtitle">Pay directly from your linked bank account</span>
                </div>
              </div>

              {/* Wallet Option */}
              <div 
                className={`payment-option-card ${selectedMethod === 'WALLET' ? 'selected' : ''}`}
                onClick={() => setSelectedMethod('WALLET')}
              >
                <div className="option-radio"></div>
                <div className="option-details">
                  <span className="option-title">Paytm Wallet</span>
                  <span className="option-subtitle">Available Balance: ₹{wallet.balance.toFixed(2)}</span>
                  {wallet.balance < order.totalAmount && (
                    <span style={{ fontSize: '11px', color: 'var(--nonveg-color)', fontWeight: '500' }}>
                      (Low balance! Select PhonePe UPI)
                    </span>
                  )}
                </div>
              </div>

              {errorMessage && (
                <div style={{ color: 'var(--nonveg-color)', fontSize: '12px', textAlign: 'center', fontWeight: '500' }}>
                  {errorMessage}
                </div>
              )}

              <button 
                className="btn btn-primary" 
                style={{ 
                  height: '48px', 
                  fontSize: '15px', 
                  borderRadius: '12px', 
                  marginTop: '8px',
                  backgroundColor: selectedMethod === 'UPI' ? '#5f259f' : 'var(--accent-gold)',
                  boxShadow: selectedMethod === 'UPI' ? '0 4px 14px rgba(95, 37, 159, 0.3)' : 'var(--shadow-gold-button)',
                  color: selectedMethod === 'UPI' ? '#ffffff' : '#000000'
                }}
                onClick={handlePayClick}
              >
                {selectedMethod === 'UPI' ? 'Proceed with PhonePe' : `Pay securely ₹${order.totalAmount.toFixed(2)}`}
              </button>
            </div>
          </>
        )}

        {/* --- PHONEPE UPI DETAILS SCREEN --- */}
        {paymentState === 'PHONEPE_DETAILS' && (
          <div style={{ backgroundColor: '#ffffff', color: '#1f2937', minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
            {/* PhonePe Branded Header */}
            <div style={{ backgroundColor: '#5f259f', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', backgroundColor: '#ffffff', color: '#5f259f', borderRadius: '8px', fontSize: '16px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Pe
                </div>
                <span style={{ fontWeight: '700', fontSize: '16px' }}>PhonePe</span>
              </div>
              <button onClick={onCancel} style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Transaction overview */}
            <div style={{ padding: '20px', borderBottom: '1px solid #f3f4f6', backgroundColor: '#f9fafb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '11px', color: '#6b7280', display: 'block', textTransform: 'uppercase' }}>Merchant</span>
                  <span style={{ fontWeight: '700', fontSize: '15px' }}>Order Kro (Food Delivery)</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '11px', color: '#6b7280', display: 'block', textTransform: 'uppercase' }}>Amount</span>
                  <span style={{ fontWeight: '800', fontSize: '18px', color: '#5f259f' }}>₹{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Linked Bank Accounts */}
            <div style={{ padding: '24px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Select Bank Account to Debit
              </h4>

              {/* Bank Option 1: SBI */}
              <div 
                onClick={() => setSelectedBank('SBI')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '12px 16px', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  backgroundColor: selectedBank === 'SBI' ? '#f5f3ff' : '#ffffff',
                  borderColor: selectedBank === 'SBI' ? '#a78bfa' : '#e5e7eb'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '32px', height: '32px', backgroundColor: '#00a1e4', color: '#ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800' }}>
                    SBI
                  </div>
                  <div>
                    <span style={{ display: 'block', fontWeight: '700', fontSize: '13px' }}>State Bank of India</span>
                    <span style={{ display: 'block', fontSize: '11px', color: '#6b7280' }}>UPI ID: ******4321@ybl</span>
                  </div>
                </div>
                <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: selectedBank === 'SBI' ? '#5f259f' : '#e5e7eb' }}>
                  {selectedBank === 'SBI' && <div style={{ width: '10px', height: '10px', backgroundColor: '#5f259f', borderRadius: '50%' }}></div>}
                </div>
              </div>

              {/* Bank Option 2: HDFC */}
              <div 
                onClick={() => setSelectedBank('HDFC')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '12px 16px', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  backgroundColor: selectedBank === 'HDFC' ? '#f5f3ff' : '#ffffff',
                  borderColor: selectedBank === 'HDFC' ? '#a78bfa' : '#e5e7eb'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '32px', height: '32px', backgroundColor: '#003366', color: '#ffffff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800' }}>
                    HDFC
                  </div>
                  <div>
                    <span style={{ display: 'block', fontWeight: '700', fontSize: '13px' }}>HDFC Bank Ltd</span>
                    <span style={{ display: 'block', fontSize: '11px', color: '#6b7280' }}>UPI ID: ******8765@ybl</span>
                  </div>
                </div>
                <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: '2px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: selectedBank === 'HDFC' ? '#5f259f' : '#e5e7eb' }}>
                  {selectedBank === 'HDFC' && <div style={{ width: '10px', height: '10px', backgroundColor: '#5f259f', borderRadius: '50%' }}></div>}
                </div>
              </div>
            </div>

            {/* Pay Button */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid #f3f4f6' }}>
              <button 
                onClick={() => setPaymentState('ENTERING_PIN')}
                style={{ 
                  width: '100%', 
                  height: '48px', 
                  backgroundColor: '#5f259f', 
                  color: '#ffffff', 
                  border: 'none', 
                  borderRadius: '10px', 
                  fontWeight: '700',
                  fontSize: '14px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(95, 37, 159, 0.2)'
                }}
              >
                SEND PAY ₹{order.totalAmount.toFixed(2)}
              </button>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#9ca3af', fontSize: '10px', marginTop: '10px' }}>
                <ShieldCheck size={12} color="#4caf50" /> 100% Secure NPCI UPI Payment
              </div>
            </div>
          </div>
        )}

        {/* --- NPCI UPI PIN INPUT SCREEN --- */}
        {paymentState === 'ENTERING_PIN' && (
          <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
            
            {/* NPCI Header */}
            <div style={{ borderBottom: '1px solid #1e293b', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '1px', color: '#94a3b8' }}>
                NPCI | UNIFIED PAYMENTS INTERFACE
              </span>
              <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '600' }}>SBI Bank</span>
            </div>

            {/* Merchant Details and Amount */}
            <div style={{ padding: '24px 20px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block' }}>PAYING TO</span>
                <span style={{ fontSize: '15px', fontWeight: '700' }}>Order Kro</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block' }}>AMOUNT</span>
                <span style={{ fontSize: '22px', fontWeight: '800', color: '#38bdf8' }}>₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* PIN entry */}
            <div style={{ padding: '32px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.5px' }}>
                ENTER 4-DIGIT UPI PIN
              </span>
              
              <div style={{ display: 'flex', gap: '16px', margin: '8px 0' }}>
                {[0, 1, 2, 3].map((index) => (
                  <div 
                    key={index} 
                    className={`upi-pin-dot ${upiPin.length > index ? 'filled' : ''}`}
                    style={{ 
                      width: '16px', 
                      height: '16px', 
                      borderRadius: '50%',
                      backgroundColor: upiPin.length > index ? 'var(--accent-gold)' : '#334155',
                      transform: upiPin.length > index ? 'scale(1.2)' : 'scale(1)',
                      transition: 'all 0.15s ease'
                    }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Custom keyboard */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', backgroundColor: '#1e293b', padding: '1px' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button 
                  key={num} 
                  onClick={() => handleKeyPress(num)}
                  style={{ height: '52px', backgroundColor: '#0f172a', border: 'none', color: '#ffffff', fontSize: '18px', fontWeight: '700', cursor: 'pointer' }}
                >
                  {num}
                </button>
              ))}
              {/* Left bottom: Back */}
              <button 
                onClick={() => setPaymentState('PHONEPE_DETAILS')}
                style={{ height: '52px', backgroundColor: '#0f172a', border: 'none', color: '#ff4d4f', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Back
              </button>
              {/* Bottom middle: 0 */}
              <button 
                onClick={() => handleKeyPress(0)}
                style={{ height: '52px', backgroundColor: '#0f172a', border: 'none', color: '#ffffff', fontSize: '18px', fontWeight: '700', cursor: 'pointer' }}
              >
                0
              </button>
              {/* Right bottom: Checkmark submit */}
              <button 
                onClick={handleBackspace}
                style={{ height: '52px', backgroundColor: '#0f172a', border: 'none', color: '#94a3b8', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>

            {/* Bottom Submit Action bar */}
            <div style={{ padding: '16px', display: 'flex', gap: '12px' }}>
              <button 
                onClick={handlePinSubmit}
                style={{ 
                  flex: 1, 
                  height: '46px', 
                  backgroundColor: 'var(--accent-gold)', 
                  color: '#000000', 
                  border: 'none', 
                  borderRadius: '8px', 
                  fontWeight: '800',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                SUBMIT PIN
              </button>
            </div>
          </div>
        )}

        {/* --- PAYMENT PROCESSING SCREEN --- */}
        {paymentState === 'PROCESSING' && (
          <div style={{ padding: '64px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              border: '4px solid var(--border-color)', 
              borderTopColor: 'var(--accent-gold)', 
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <style>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
            <h3 style={{ fontWeight: '700', color: 'var(--accent-gold)' }}>Processing Payment Securely</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Awaiting confirmation from bank servers...</p>
          </div>
        )}

        {/* --- PHONEPE SUCCESS SCREEN --- */}
        {paymentState === 'SUCCESS' && (
          <div className="paytm-success-screen" style={{ backgroundColor: '#5f259f' }}>
            <div className="success-ring" style={{ backgroundColor: '#ffffff', color: '#5f259f', boxShadow: '0 0 0 12px rgba(255,255,255,0.15), 0 0 25px rgba(255,255,255,0.3)' }}>
              <Check size={48} color="#5f259f" strokeWidth={4} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-heading)', color: '#ffffff' }}>
                Payment Successful
              </h2>
              <p style={{ fontSize: '14px', opacity: 0.9, color: '#f3e8ff' }}>
                Paid successfully to Order Kro
              </p>
            </div>

            <div className="success-sound-text" style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.2)' }}>
              <Volume2 size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
              "PhonePe Transaction: ₹{order.totalAmount.toFixed(2)} Debited"
            </div>

            <div style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.08)', 
              border: '1px solid rgba(255,255,255,0.15)',
              padding: '16px 24px', 
              borderRadius: '16px', 
              width: '100%', 
              maxWidth: '320px',
              textAlign: 'left',
              fontSize: '13px',
              color: '#ffffff',
              marginTop: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ opacity: 0.7 }}>Order ID:</span>
                <strong>#{order.id}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ opacity: 0.7 }}>Debited From:</span>
                <strong>{selectedBank === 'SBI' ? 'State Bank of India' : 'HDFC Bank'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.7 }}>Transaction ID:</span>
                <span style={{ fontFamily: 'monospace' }}>T260712{Math.floor(100000000 + Math.random() * 900000000)}</span>
              </div>
            </div>
            
            <p style={{ fontSize: '11px', opacity: 0.6, color: '#e9d5ff', marginTop: '16px' }}>Preparing your order package...</p>
          </div>
        )}
      </div>
    </div>
  );
};
