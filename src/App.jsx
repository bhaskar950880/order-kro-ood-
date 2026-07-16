import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { PaymentGateway } from './components/PaymentGateway';
import { AuthModal } from './components/AuthModal';
import { Home } from './pages/Home';
import { RestaurantDetails } from './pages/RestaurantDetails';
import { Wallet } from './pages/Wallet';
import { OrderTracking } from './pages/OrderTracking';
import { OrdersHistory } from './pages/OrdersHistory';

function AppContent() {
  const [view, setView] = useState('home'); // 'home', 'detail', 'wallet', 'tracking', 'orders'
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const { activeOrder, placeOrder, user } = useApp();

  const handleCheckout = async (promoCode) => {
    if (!user) {
      setIsAuthModalOpen(true);
      setIsCartOpen(false);
      return;
    }
    const order = await placeOrder(promoCode);
    if (order) {
      setShowPayment(true);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setView('tracking');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Navbar 
        setView={setView} 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery} 
        toggleCart={() => setIsCartOpen(!isCartOpen)} 
        currentView={view}
        onAuthClick={() => setIsAuthModalOpen(true)}
      />
      
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        onCheckout={handleCheckout}
      />

      <main style={{ flex: 1, width: '100%' }}>
        {view === 'home' && <Home setView={setView} searchQuery={searchQuery} />}
        {view === 'detail' && <RestaurantDetails setView={setView} toggleCart={() => setIsCartOpen(!isCartOpen)} />}
        {view === 'wallet' && <Wallet setView={setView} />}
        {view === 'tracking' && <OrderTracking setView={setView} />}
        {view === 'orders' && <OrdersHistory setView={setView} />}
      </main>

      {showPayment && activeOrder && (
        <PaymentGateway 
          order={activeOrder} 
          onPaymentSuccess={handlePaymentSuccess} 
          onCancel={() => setShowPayment(false)} 
        />
      )}

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
