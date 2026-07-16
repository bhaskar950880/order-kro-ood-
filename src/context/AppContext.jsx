import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_BASE = 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('order_kro_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeRestaurant, setActiveRestaurant] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch initial restaurant listings
  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Fetch user-scoped details when user session changes
  useEffect(() => {
    if (user) {
      fetchWallet();
      fetchOrders();
    } else {
      setWallet({ balance: 0, transactions: [] });
      setOrders([]);
    }
  }, [user]);

  const fetchRestaurants = async () => {
    try {
      const res = await fetch(`${API_BASE}/restaurants`);
      const data = await res.json();
      setRestaurants(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching restaurants:", err);
      setLoading(false);
    }
  };

  const fetchWallet = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/wallet?userId=${user.id}`);
      const data = await res.json();
      setWallet(data);
    } catch (err) {
      console.error("Error fetching wallet balance:", err);
    }
  };

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/orders?userId=${user.id}`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching orders list:", err);
    }
  };

  // Auth Operations
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        localStorage.setItem('order_kro_user', JSON.stringify(data));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      console.error("Login error:", err);
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        localStorage.setItem('order_kro_user', JSON.stringify(data));
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      console.error("Signup error:", err);
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('order_kro_user');
  };

  const addMoneyToWallet = async (amount) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/wallet/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, amount: parseFloat(amount) })
      });
      const data = await res.json();
      setWallet(data);
      return data;
    } catch (err) {
      console.error("Error adding money:", err);
    }
  };

  // Cart operations
  const addToCart = (item, restaurant) => {
    setCart((prevCart) => {
      // Check if item is from a different restaurant
      if (prevCart.length > 0 && prevCart[0].restaurantId !== restaurant.id) {
        const confirmClear = window.confirm(
          `Your cart contains items from ${prevCart[0].restaurantName}. Clear cart and add items from ${restaurant.name}?`
        );
        if (confirmClear) {
          return [{ ...item, qty: 1, restaurantId: restaurant.id, restaurantName: restaurant.name }];
        }
        return prevCart;
      }

      const existingIndex = prevCart.findIndex(cartItem => cartItem.id === item.id);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex].qty += 1;
        return newCart;
      } else {
        return [...prevCart, { ...item, qty: 1, restaurantId: restaurant.id, restaurantName: restaurant.name }];
      }
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(cartItem => cartItem.id === itemId);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        if (newCart[existingIndex].qty > 1) {
          newCart[existingIndex].qty -= 1;
          return newCart;
        } else {
          return newCart.filter(item => item.id !== itemId);
        }
      }
      return prevCart;
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.qty), 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.qty, 0);
  };

  // Order Placement
  const placeOrder = async (promoCode = null) => {
    if (cart.length === 0 || !user) return null;

    const total = getCartTotal();
    let discount = 0;
    if (promoCode === 'PAYTM50') discount = Math.min(100, total * 0.5);
    if (promoCode === 'PAYTMWALLET') discount = 50;

    const restaurantId = cart[0].restaurantId;
    const restaurantName = cart[0].restaurantName;

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId,
          restaurantName,
          items: cart,
          totalAmount: total - discount,
          promoApplied: promoCode,
          discount,
          userId: user.id
        })
      });
      const order = await res.json();
      setActiveOrder(order);
      return order;
    } catch (err) {
      console.error("Error creating order:", err);
      return null;
    }
  };

  const processPayment = async (orderId, paymentMethod) => {
    if (!user) return false;
    try {
      const res = await fetch(`${API_BASE}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, paymentMethod, userId: user.id })
      });
      const data = await res.json();
      if (data.success) {
        setActiveOrder(data.order);
        setWallet(prev => ({
          ...prev,
          balance: data.walletBalance
        }));
        fetchWallet();
        fetchOrders();
        clearCart();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error processing payment:", err);
      return false;
    }
  };

  const trackOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}`);
      if (res.ok) {
        const order = await res.json();
        setActiveOrder(order);
        return order;
      }
    } catch (err) {
      console.error("Error tracking order:", err);
    }
    return null;
  };

  const cancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActiveOrder(data.order);
        fetchOrders();
        fetchWallet();
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (err) {
      console.error("Error cancelling order:", err);
      return { success: false, error: "Network error. Please try again." };
    }
  };

  return (
    <AppContext.Provider value={{
      restaurants,
      user,
      wallet,
      cart,
      orders,
      activeRestaurant,
      setActiveRestaurant,
      activeOrder,
      setActiveOrder,
      loading,
      login,
      signup,
      logout,
      addToCart,
      removeFromCart,
      clearCart,
      getCartTotal,
      getCartCount,
      placeOrder,
      processPayment,
      trackOrder,
      addMoneyToWallet,
      fetchOrders,
      cancelOrder
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
