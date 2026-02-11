import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCommerce } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';

export function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { cart, products, updateQuantity, coupon } = useCommerce();

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product!.price * item.quantity), 0);
  const discount = coupon === 'SAVE20' ? subtotal * 0.2 : 0;
  const total = subtotal - discount;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col"
          >
            <div className="p-4 bg-amazon-light text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-bold text-lg">Shopping Cart</h2>
              </div>
              <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {cartItems.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  Your cart is empty.
                </div>
              ) : (
                cartItems.map(({ product, quantity }) => (
                  <div key={product!.id} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex gap-3">
                    <img src={product!.image} alt="" className="w-20 h-20 object-contain p-1 bg-white" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-medium line-clamp-2 text-amazon-light">{product!.name}</h4>
                        <div className="text-lg font-bold text-gray-900 mt-1">${product!.price.toFixed(2)}</div>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border rounded-md bg-gray-50 shadow-sm">
                            <button
                                onClick={() => updateQuantity(product!.id, quantity - 1)}
                                className="p-1 px-2 hover:bg-gray-200 text-gray-600"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="px-2 text-sm font-medium w-8 text-center">{quantity}</span>
                            <button
                                onClick={() => updateQuantity(product!.id, quantity + 1)}
                                className="p-1 px-2 hover:bg-gray-200 text-gray-600"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                        <button
                            onClick={() => updateQuantity(product!.id, 0)}
                            className="text-xs text-blue-600 hover:underline ml-auto"
                        >
                            Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
              {coupon && (
                <div className="flex justify-between text-green-600 text-sm mb-2 font-medium">
                  <span>Discount ({coupon})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-bold text-gray-900 mb-4">
                <span>Subtotal ({cart.reduce((a,c) => a+c.quantity, 0)} items):</span>
                <span className="text-red-700">${total.toFixed(2)}</span>
              </div>
              <button className="w-full bg-amazon-accent hover:bg-[#f3a847] text-amazon-light font-medium py-3 rounded-lg shadow-sm">
                Proceed to Checkout
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
