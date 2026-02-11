import { Star, Check } from 'lucide-react';
import { useCommerce, Product } from '@/lib/store';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCommerce();

  // Create a pseudo-random but stable number based on product ID for rating count
  const ratingCount = product.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) * 13 % 5000 + 50;

  return (
    <div className="bg-white p-4 border border-gray-200 rounded-sm flex flex-col h-full hover:shadow-lg transition-shadow duration-200">
      {/* Image Area */}
      <div className="h-48 flex items-center justify-center mb-4 p-2 bg-gray-50 rounded-sm">
        {/* Placeholder for actual image since mock URLs might break,
            but using src for realism if available */}
        <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain mix-blend-multiply"
            onError={(e) => {
                (e.target as HTMLImageElement).src = `https://placehold.co/400x400?text=${product.name.substring(0,3)}`;
            }}
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col gap-1">
        <h3 className="text-base font-medium line-clamp-3 text-amazon hover:text-orange-700 cursor-pointer">
            {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 text-sm">
            <div className="flex text-yellow-500">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill={i < Math.floor(product.rating) ? "currentColor" : "none"} strokeWidth={i < Math.floor(product.rating) ? 0 : 2} />
                ))}
            </div>
            <span className="text-amazon-blue hover:underline cursor-pointer">{ratingCount}</span>
        </div>

        {/* Price */}
        <div className="mt-1">
            <span className="text-xs align-top relative top-1">$</span>
            <span className="text-2xl font-medium">{Math.floor(product.price)}</span>
            <span className="text-xs align-top relative top-1">{product.price.toFixed(2).split('.')[1]}</span>
        </div>

        {/* Prime Badge */}
        {product.isPrime && (
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                <span className="text-[#00a8e1] font-bold italic">prime</span>
                <span>FREE Delivery</span>
            </div>
        )}

        <div className="mt-auto pt-2">
            <button
                onClick={() => addToCart(product.id, 1)}
                className="w-full bg-amazon-accent hover:bg-[#f3a847] text-sm py-1.5 rounded-full border border-yellow-500 shadow-sm active:shadow-inner transition-colors"
            >
                Add to Cart
            </button>
        </div>
      </div>
    </div>
  );
}
