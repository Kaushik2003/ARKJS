'use client';

import { useAction, useArkContext } from '@arkjs/core';
import { useCommerce } from '@/lib/store';
import { z } from 'zod';

export function CommerceActions() {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    searchProducts
  } = useCommerce();

  // 1. Context: Give AI visibility into the store
  useArkContext('StoreState', () => {
    // console.log('[CommerceActions] Generating StoreState context');
    return {
      availableProducts: products.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
        rating: p.rating,
        isPrime: p.isPrime
      })),
      cartContents: cart.map(item => {
        const p = products.find(prod => prod.id === item.productId);
        return {
          id: item.productId,
          name: p?.name,
          qty: item.quantity,
          subtotal: (p?.price || 0) * item.quantity
        };
      }),
      cartTotal: cart.reduce((acc, item) => {
        const p = products.find(prod => prod.id === item.productId);
        return acc + ((p?.price || 0) * item.quantity);
      }, 0).toFixed(2)
    };
  }, [products, cart]);

  // 2. Action: Search/Filter Products
  useAction(async ({ query, minPrice, maxPrice, category }) => {
    console.log('[CommerceActions] Executing findProducts', { query, minPrice, maxPrice, category });
    let results = searchProducts(query || '');

    if (minPrice !== undefined) results = results.filter(p => p.price >= minPrice);
    if (maxPrice !== undefined) results = results.filter(p => p.price <= maxPrice);
    if (category) results = results.filter(p => p.category.toLowerCase() === category.toLowerCase());

    return {
      count: results.length,
      products: results.map(p => ({ id: p.id, name: p.name, price: p.price }))
    };
  }, {
    name: 'findProducts',
    componentName: 'CommerceActions',
    description: 'Search for products in the catalog based on keywords, price range, or category.',
    schema: {
      query: z.string().optional().describe('Search keywords (e.g., "shoes", "coffee")'),
      minPrice: z.number().optional().describe('Minimum price'),
      maxPrice: z.number().optional().describe('Maximum price'),
      category: z.string().optional().describe('Category filter (Electronics, Home, Fashion, etc)')
    }
  });

  // 3. Action: Add to Cart
  useAction(async ({ productId, quantity }) => {
    console.log('[CommerceActions] Executing addToCart', { productId, quantity });
    const product = products.find(p => p.id === productId);
    if (!product) {
      console.error(`[CommerceActions] Product ${productId} not found`);
      throw new Error(`Product ${productId} not found`);
    }

    addToCart(productId, quantity, 'AI');
    return { success: true, message: `Added ${quantity} ${product.name} to cart` };
  }, {
    name: 'addToCart',
    componentName: 'CommerceActions',
    description: 'Add a specific product to the shopping cart.',
    schema: {
      productId: z.string().describe('The ID of the product to add'),
      quantity: z.number().min(1).default(1).describe('Quantity to add')
    }
  });

  // 4. Action: Remove from Cart
  useAction(async ({ productId }) => {
    console.log('[CommerceActions] Executing removeFromCart', { productId });
    removeFromCart(productId, 'AI');
    return { success: true, message: 'Removed item from cart' };
  }, {
    name: 'removeFromCart',
    componentName: 'CommerceActions',
    description: 'Remove a product from the shopping cart.',
    schema: {
      productId: z.string().describe('The ID of the product to remove')
    }
  });

  // 5. Action: Update Quantity
  useAction(async ({ productId, quantity }) => {
    console.log('[CommerceActions] Executing updateCartQuantity', { productId, quantity });
    updateQuantity(productId, quantity, 'AI');
    return { success: true, quantity };
  }, {
    name: 'updateCartQuantity',
    componentName: 'CommerceActions',
    description: 'Change the quantity of an item already in the cart.',
    schema: {
      productId: z.string().describe('The ID of the product'),
      quantity: z.number().min(0).describe('The new quantity (0 to remove)')
    }
  });

  // 6. Action: Apply Coupon
  useAction(async ({ code }) => {
    console.log('[CommerceActions] Executing applyCoupon', { code });
    if (code === 'SAVE20') {
      applyCoupon(code, 'AI');
      return { success: true, discount: '20%' };
    }
    return { success: false, message: 'Invalid coupon code' };
  }, {
    name: 'applyCoupon',
    componentName: 'CommerceActions',
    description: 'Apply a discount code to the cart.',
    schema: {
      code: z.string().describe('The coupon code (e.g., SAVE20)')
    }
  });

  return null;
}
