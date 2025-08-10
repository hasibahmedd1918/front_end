import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import SingleProductView from './components/SingleProductView';
import Footer from './components/Footer';
import DebugPanel from './components/DebugPanel';
import BackendStatus from './components/BackendStatus';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';

function HomePage({ searchQuery, onSearch }) {
  return (
    <>
      <Hero />
      <ProductGrid searchQuery={searchQuery} />
    </>
  );
}

function AppContent() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  return (
    <Router>
      <div className="App">
        <Header onSearch={handleSearch} />
        <main>
          <Routes>
            <Route path="/" element={<HomePage searchQuery={searchQuery} onSearch={handleSearch} />} />
            <Route path="/product/:productId" element={<SingleProductView />} />
            <Route path="/products" element={<HomePage searchQuery={searchQuery} onSearch={handleSearch} />} />
          </Routes>
        </main>
        <Footer />
        <DebugPanel />
        <BackendStatus />
      </div>
    </Router>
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
