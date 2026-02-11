import { createContext, useContext, useState, ReactNode } from 'react';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  description: string;
  isPrime: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

interface CommerceContextType {
  products: Product[];
  cart: CartItem[];
  coupon: string | null;
  addToCart: (productId: string, quantity: number, source?: 'User' | 'AI') => void;
  removeFromCart: (productId: string, source?: 'User' | 'AI') => void;
  updateQuantity: (productId: string, quantity: number, source?: 'User' | 'AI') => void;
  applyCoupon: (code: string, source?: 'User' | 'AI') => void;
  searchProducts: (query: string) => Product[];
}

const CommerceContext = createContext<CommerceContextType | null>(null);

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'echo-dot',
    name: 'Echo Dot (5th Gen) | Smart speaker with Alexa | Charcoal',
    price: 49.99,
    category: 'Electronics',
    image: 'https://m.media-amazon.com/images/I/71C3lbbeXsL._AC_SX679_.jpg',
    rating: 4.5,
    description: 'Our best sounding Echo Dot yet – Enjoy an improved audio experience compared to any previous Echo Dot with Alexa.',
    isPrime: true,
  },
  {
    id: 'running-shoes',
    name: 'Men\'s Running Shoes Breathable Sports Sneakers',
    price: 39.99,
    category: 'Fashion',
    image: 'https://m.media-amazon.com/images/I/71oEKkghg-L._AC_UY695_.jpg',
    rating: 4.2,
    description: 'Lightweight and comfortable running shoes perfect for daily exercise.',
    isPrime: true,
  },
  {
    id: 'coffee-maker',
    name: 'Keurig K-Classic Coffee Maker, Single Serve K-Cup Pod',
    price: 79.99,
    category: 'Home',
    image: 'https://m.media-amazon.com/images/I/61w6c0E+5RL._AC_SX679_.jpg',
    rating: 4.7,
    description: 'Brews multiple k-cup pod sizes: (6, 8, 10 oz.) – the most popular k-cup pod brew sizes.',
    isPrime: false,
  },
  {
    id: 'gaming-headset',
    name: 'Logitech G432 Wired Gaming Headset, 7.1 Surround Sound',
    price: 35.49,
    category: 'Electronics',
    image: 'https://m.media-amazon.com/images/I/61CGHv6kmWL._AC_SX679_.jpg',
    rating: 4.3,
    description: 'Large 50mm audio drivers produce great sound for a more immersive gaming experience.',
    isPrime: true,
  },
  {
    id: 'yoga-mat',
    name: 'BalanceFrom GoYoga All-Purpose 1/2-Inch Extra Thick High Density',
    price: 18.50,
    category: 'Sports',
    image: 'https://m.media-amazon.com/images/I/81x2R5k+iUL._AC_SX679_.jpg',
    rating: 4.6,
    description: 'With double sided non-slip surfaces, BalanceFrom All-Purpose Premium exercise yoga mat comes with an excellent slip resistant advantage.',
    isPrime: true,
  },
  {
    id: 'harry-potter-book',
    name: 'Harry Potter and the Sorcerer\'s Stone',
    price: 11.98,
    category: 'Books',
    image: 'https://m.media-amazon.com/images/I/81iqZ2HHD-L._AC_UY436_FMwebp_QL65_.jpg',
    rating: 4.9,
    description: 'The first novel in the Harry Potter series and Rowling\'s debut novel.',
    isPrime: true,
  }
];

export function CommerceProvider({ children }: { children: ReactNode }) {
  const [products] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);

  const addToCart = (productId: string, quantity: number, source = 'User') => {
    console.log(`[${source}] Adding ${quantity} of ${productId} to cart`);
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing) {
        return prev.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const removeFromCart = (productId: string, source = 'User') => {
    console.log(`[${source}] Removing ${productId} from cart`);
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number, source = 'User') => {
      if (quantity <= 0) {
          removeFromCart(productId, source);
          return;
      }
      setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity } : item));
  };

  const applyCoupon = (code: string, source = 'User') => {
    console.log(`[${source}] Applying coupon: ${code}`);
    setCoupon(code);
  };

  const searchProducts = (query: string) => {
    const q = query.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  };

  return (
    <CommerceContext.Provider value={{
      products,
      cart,
      coupon,
      addToCart,
      removeFromCart,
      updateQuantity,
      applyCoupon,
      searchProducts
    }}>
      {children}
    </CommerceContext.Provider>
  );
}

export function useCommerce() {
  const context = useContext(CommerceContext);
  if (!context) {
    throw new Error('useCommerce must be used within a CommerceProvider');
  }
  return context;
}
