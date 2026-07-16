import React, { useState, useEffect } from 'react';
import { Utensils, Star, Clock, Gift, Percent, Heart, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Home = ({ setView, searchQuery }) => {
  const { restaurants, loading, setActiveRestaurant } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const categories = [
    { name: 'All', icon: <Utensils size={24} /> },
    { name: 'Thali', match: 'North Indian' },
    { name: 'Burgers', match: 'Burgers' },
    { name: 'Pizzas', match: 'Pizzas' },
    { name: 'Biryani', match: 'Biryani' },
    { name: 'Desserts', match: 'Desserts' }
  ];

  // Carousel offers styled with premium dark & gold themes
  const slides = [
    {
      title: "Flat 50% Paytm Cashback",
      desc: "Use code PAYTM50 on your first order. Max cashback ₹100.",
      badge: "Cashback Offer",
      code: "PAYTM50",
      color: "linear-gradient(135deg, #1c1800 0%, #443700 100%)"
    },
    {
      title: "Free Delivery over ₹300",
      desc: "No promo code required. Order from top premium restaurants now.",
      badge: "Free Delivery",
      code: "AUTO-APPLIED",
      color: "linear-gradient(135deg, #10121a 0%, #202433 100%)"
    },
    {
      title: "Flat ₹50 Paytm Wallet Deal",
      desc: "Get flat ₹50 discount on orders above ₹150 using Paytm Wallet.",
      badge: "Wallet Exclusive",
      code: "PAYTMWALLET",
      color: "linear-gradient(135deg, #092c3d 0%, #004d66 100%)"
    }
  ];

  // Auto-scroll slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleRestaurantClick = (restaurant) => {
    setActiveRestaurant(restaurant);
    setView('detail');
  };

  // Filter restaurants logic
  const filteredRestaurants = restaurants.filter((restaurant) => {
    // 1. Search Query
    const matchesSearch = 
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.menu.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

    // 2. Category selection
    let matchesCategory = true;
    if (activeCategory !== 'All') {
      const matchWord = categories.find(c => c.name === activeCategory)?.match;
      matchesCategory = restaurant.cuisine.toLowerCase().includes(matchWord.toLowerCase());
    }

    // 3. Veg option
    const matchesVeg = vegOnly ? restaurant.isVeg === true : true;

    return matchesSearch && matchesCategory && matchesVeg;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid var(--border-color)', 
          borderTopColor: 'var(--accent-gold)', 
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '64px' }}>
      
      {/* Promotion Slider banner */}
      <div className="promo-carousel" style={{ height: '180px', marginTop: '24px' }}>
        {slides.map((slide, index) => (
          <div 
            key={index} 
            className="carousel-slide" 
            style={{ 
              background: slide.color, 
              display: index === currentSlide ? 'flex' : 'none',
              height: '100%',
              padding: '24px 48px',
              borderRadius: '16px',
              border: '1px solid var(--border-color)'
            }}
          >
            <div className="carousel-content">
              <span className="carousel-badge">{slide.badge}</span>
              <h2 style={{ fontSize: '24px', margin: '4px 0', color: 'var(--accent-gold)' }}>{slide.title}</h2>
              <p style={{ fontSize: '13px', margin: 0, color: 'rgba(255, 255, 255, 0.85)' }}>{slide.desc}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px dashed var(--accent-gold-border)', padding: '6px 12px', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '10px', display: 'block', opacity: 0.8, color: 'var(--text-secondary)' }}>USE CODE</span>
                <strong style={{ fontSize: '14px', fontFamily: 'monospace', color: 'var(--accent-gold)' }}>{slide.code}</strong>
              </div>
            </div>
          </div>
        ))}
        {/* Slide Indicators */}
        <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
          {slides.map((_, index) => (
            <div 
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: index === currentSlide ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                transition: 'background-color 0.25s ease'
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Category selector */}
      <div className="categories-section" style={{ margin: '24px 0' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--accent-gold)' }}>
          What's on your mind?
        </h3>
        <div className="categories-grid" style={{ paddingBottom: '0' }}>
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <div 
                key={cat.name} 
                className={`category-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.name)}
              >
                <div className="category-icon-wrapper" style={{ width: '56px', height: '56px', borderRadius: '12px' }}>
                  {cat.icon || <Utensils size={20} />}
                </div>
                <span style={{ fontSize: '11px' }}>{cat.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main filter list */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '32px 0 20px 0' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '22px' }}>
          Popular Restaurants in Delhi
        </h2>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Veg Only Switch */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>
            <input 
              type="checkbox" 
              checked={vegOnly} 
              onChange={() => setVegOnly(!vegOnly)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--accent-gold)' }}
            />
            Pure Veg Only
          </label>
        </div>
      </div>

      {/* Restaurants list */}
      {filteredRestaurants.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <Utensils size={48} color="var(--accent-gold)" style={{ marginBottom: '16px' }} />
          <h3>No restaurants found matching your criteria</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px' }}>
            Try resetting your filters or modifying your search keyword.
          </p>
        </div>
      ) : (
        <div className="restaurant-grid">
          {filteredRestaurants.map((restaurant) => (
            <div 
              key={restaurant.id} 
              className="restaurant-card"
              onClick={() => handleRestaurantClick(restaurant)}
            >
              <div className="restaurant-img-container">
                <img src={restaurant.image} alt={restaurant.name} className="restaurant-image" />
                {restaurant.promo && (
                  <div className="restaurant-promo-banner">
                    <Percent size={12} />
                    <span>{restaurant.promo}</span>
                  </div>
                )}
              </div>

              <div className="restaurant-card-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 className="restaurant-name">{restaurant.name}</h3>
                  {restaurant.isVeg && (
                    <span 
                      style={{ 
                        fontSize: '9px', 
                        backgroundColor: 'rgba(76, 175, 80, 0.1)', 
                        color: 'var(--veg-color)', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        border: '1px solid rgba(76, 175, 80, 0.3)',
                        fontWeight: '700'
                      }}
                    >
                      VEG
                    </span>
                  )}
                </div>
                <p className="restaurant-cuisine">{restaurant.cuisine}</p>

                <div className="restaurant-meta">
                  <div className="restaurant-rating">
                    <Star size={12} fill="#ffffff" color="transparent" />
                    <span>{restaurant.rating.toFixed(1)}</span>
                  </div>
                  <div className="restaurant-time">
                    <Clock size={12} />
                    <span>{restaurant.deliveryTime}</span>
                  </div>
                  <span className="restaurant-cost">₹{restaurant.costForTwo} for two</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Safety Banner */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: '12px', 
        backgroundColor: 'var(--bg-secondary)', 
        padding: '16px', 
        borderRadius: '12px', 
        border: '1px solid var(--border-color)',
        fontSize: '12px',
        color: 'var(--text-secondary)'
      }}>
        <ShieldCheck size={18} color="var(--veg-color)" />
        <span>Paytm Food Safety: All partners are 100% vaccinated and wear masks. Standard contactless delivery applied.</span>
      </div>
    </div>
  );
};
