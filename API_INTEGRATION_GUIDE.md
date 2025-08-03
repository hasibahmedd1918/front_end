# API Integration Guide

## Environment Setup

To connect your React app to the backend API, you need to set up environment variables.

### 1. Create Environment File

Create a `.env` file in the root of your React project:

```bash
# .env
REACT_APP_API_URL=http://localhost:5000/api
```

Replace `http://localhost:5000` with your actual backend API URL and port.

### 2. Backend API Endpoints

The app is now configured to use the following API endpoints:

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

#### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/categories` - Get product categories
- `GET /api/products/featured` - Get featured products
- `GET /api/products/new-arrivals` - Get new arrivals
- `GET /api/products/sale` - Get sale products

#### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:itemId` - Update cart item
- `DELETE /api/cart/items/:itemId` - Remove from cart
- `DELETE /api/cart` - Clear cart

#### Wishlist
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/items` - Add to wishlist
- `DELETE /api/wishlist/items/:productId` - Remove from wishlist
- `DELETE /api/wishlist` - Clear wishlist

#### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/cancel` - Cancel order

#### AI Features
- `POST /api/ai/size-recommendation` - Get size recommendations
- `POST /api/ai/style-recommendations` - Get style recommendations
- `POST /api/ai/virtual-tryon` - Virtual try-on
- `GET /api/ai/features` - Get AI features
- `GET /api/ai/products` - Get AI products

### 3. Features Implemented

✅ **Real API Integration**
- All components now use the actual backend API
- Authentication with JWT tokens
- Product fetching from API
- Cart management with backend
- Wishlist functionality
- User profile management

✅ **Error Handling**
- API error handling and user feedback
- Loading states for better UX
- Token validation and automatic logout

✅ **State Management**
- Updated UserContext to use real API calls
- Updated CartContext to sync with backend
- Proper token management

### 4. Testing the Integration

1. Start your backend server
2. Set the correct API URL in `.env`
3. Start the React app: `npm start`
4. Test the following features:
   - User registration/login
   - Product browsing
   - Adding items to cart
   - Wishlist functionality
   - User profile management

### 5. Troubleshooting

**CORS Issues**: Make sure your backend has CORS configured properly.

**API Connection**: Check that your backend is running and accessible at the URL specified in `.env`.

**Authentication**: Ensure your backend is properly handling JWT tokens.

**Product Data**: Make sure your backend has product data in the expected format.

### 6. Data Format Expectations

The app expects the following data formats from your API:

#### Products
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "price": "number",
  "category": "string",
  "imageUrl": "string",
  "stock": "number",
  "rating": "number",
  "reviews": "number"
}
```

#### User
```json
{
  "id": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "avatar": "string|null"
}
```

#### Cart Items
```json
{
  "id": "string",
  "name": "string",
  "price": "number",
  "quantity": "number",
  "imageUrl": "string"
}
```

The app is now fully integrated with your backend API and ready to use real data instead of dummy data! 