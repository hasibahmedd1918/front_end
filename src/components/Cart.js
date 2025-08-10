import React, { useState, useContext } from 'react';
import { FaTimes, FaShoppingCart, FaMinus, FaPlus, FaTrash, FaArrowRight } from 'react-icons/fa';
import { MdClose, MdShoppingCart, MdRemove, MdAdd, MdDelete, MdArrowForward } from 'react-icons/md';
import { BsX, BsCart3, BsDash, BsPlus, BsTrash, BsArrowRight } from 'react-icons/bs';
import { HiOutlineX, HiOutlineShoppingCart, HiOutlineMinus, HiOutlinePlus, HiOutlineTrash, HiOutlineArrowRight } from 'react-icons/hi';
import { IoCloseOutline, IoCartOutline, IoRemoveOutline, IoAddOutline, IoTrashOutline, IoArrowForwardOutline } from 'react-icons/io5';
import { CartContext } from '../context/CartContext';
import { UserContext } from '../context/UserContext';
import Checkout from './Checkout';
import './Cart.css';

const Cart = ({ onClose }) => {
  const { cartItems, removeItem, updateQuantity, getTotalPrice } = useContext(CartContext);
  const { user } = useContext(UserContext);
  const [showCheckout, setShowCheckout] = useState(false);

  const handleCheckout = () => {
    console.log('Proceed to Checkout clicked');
    console.log('Cart items:', cartItems);
    console.log('Cart total:', getTotalPrice());
    setShowCheckout(true);
  };

  const handleCloseCheckout = () => {
    setShowCheckout(false);
  };

  return (
    <>
      <div className="cart-overlay" onClick={onClose}>
        <div className="cart-sidebar" onClick={(e) => e.stopPropagation()}>
          <div className="cart-header">
            <h2>Shopping Cart</h2>
            <button className="close-btn" onClick={onClose}>
              <FaTimes />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <FaShoppingCart />
              <h3>Your cart is empty</h3>
              <p>Add some products to get started</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map((item, index) => (
                  <div key={index} className="cart-item">
                    <div className="item-image">
                      <img src={item.imageUrl || item.image} alt={item.name} />
                    </div>
                    <div className="item-details">
                      <h4>{item.name}</h4>
                      <p className="item-price">৳{item.price}</p>
                      <div className="item-options">
                        {item.size && <span>Size: {item.size}</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                      <div className="quantity-controls">
                        <button 
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >
                          <FaMinus />
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <FaPlus />
                        </button>
                      </div>
                    </div>
                    <div className="item-actions">
                      <div className="item-total">
                        ৳{(item.price * item.quantity).toFixed(2)}
                      </div>
                      <button 
                        className="remove-btn"
                        onClick={() => removeItem(item.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>৳{getTotalPrice().toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>৳60.00</span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>৳{(getTotalPrice() + 60).toFixed(2)}</span>
                </div>
              </div>

              <div className="cart-actions">
                <button 
                  className="checkout-btn"
                  onClick={handleCheckout}
                >
                  <FaArrowRight />
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showCheckout && (
        <Checkout 
          isOpen={showCheckout}
          onClose={handleCloseCheckout}
        />
      )}
    </>
  );
};

export default Cart; 