import { ShoppingCart, Menu, Search } from 'lucide-react';
import { useCommerce } from '@/lib/store';
import clsx from 'clsx';

export function Header({ onCartClick }: { onCartClick: () => void }) {
  const { cart } = useCommerce();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40">
      {/* Top Bar */}
      <div className="bg-amazon text-white h-16 flex items-center px-4 gap-4">
        <button className="p-2 hover:bg-white/10 rounded-sm lg:hidden">
          <Menu className="w-6 h-6" />
        </button>

        {/* Logo */}
        <div className="text-2xl font-bold tracking-tight pt-1 cursor-pointer hover:outline outline-1 outline-white p-1 rounded-sm">
          ark<span className="text-amazon-accent">store</span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-3xl mx-4 hidden md:flex h-10 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-amazon-accent/50">
          <div className="bg-gray-100 text-gray-600 px-3 flex items-center text-xs border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors">
            All
          </div>
          <input
            type="text"
            placeholder="Search ArkStore"
            className="flex-1 px-3 text-black focus:outline-none"
          />
          <button className="bg-amazon-accent hover:bg-[#f3a847] px-4 text-amazon">
            <Search className="w-5 h-5" />
          </button>
        </div>

        {/* Account / Returns */}
        <div className="ml-auto flex items-center gap-4 text-xs lg:text-sm">
          <div className="hidden sm:block cursor-pointer hover:outline outline-1 outline-white p-2 rounded-sm">
            <div className="text-gray-300">Hello, Sign in</div>
            <div className="font-bold">Account & Lists</div>
          </div>

          <div className="hidden sm:block cursor-pointer hover:outline outline-1 outline-white p-2 rounded-sm">
            <div className="text-gray-300">Returns</div>
            <div className="font-bold">& Orders</div>
          </div>

          {/* Cart */}
          <div
            onClick={onCartClick}
            className="relative flex items-end cursor-pointer hover:outline outline-1 outline-white p-2 rounded-sm"
          >
            <div className="relative">
              <ShoppingCart className="w-8 h-8" />
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-amazon-accent font-bold text-sm">
                {cartCount}
              </span>
            </div>
            <span className="font-bold ml-1 translate-y-0.5 hidden sm:block">Cart</span>
          </div>
        </div>
      </div>

      {/* Sub Header */}
      <div className="bg-amazon-light text-white text-sm h-10 flex items-center px-4 gap-4 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-1 font-bold cursor-pointer hover:outline outline-1 outline-white p-1 rounded-sm">
          <Menu className="w-5 h-5" /> All
        </div>
        {['Today\'s Deals', 'Customer Service', 'Registry', 'Gift Cards', 'Sell'].map((item) => (
          <div key={item} className="whitespace-nowrap cursor-pointer hover:outline outline-1 outline-white p-1 rounded-sm px-2">
            {item}
          </div>
        ))}
      </div>
    </header>
  );
}
