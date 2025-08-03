import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import ProductGrid from './components/ProductGrid';
import Footer from './components/Footer';
import Cart from './components/Cart';
import ApiTest from './components/ApiTest';
import { CartProvider } from './context/CartContext';
import { UserProvider, useUser } from './context/UserContext';

function AppContent() {
  const { checkAuthStatus } = useUser();
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  return (
    <div className="App">
      <Header onCartClick={() => setIsCartOpen(true)} />
      <main>
        {/* <ApiTest /> */}
        <ProductGrid />
      </main>
      <Footer />
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </UserProvider>
  );
}

export default App;
