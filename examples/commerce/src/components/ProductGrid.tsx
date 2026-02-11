import { useCommerce } from '@/lib/store';
import { ProductCard } from './ProductCard';

export function ProductGrid() {
  const { products } = useCommerce();

  return (
    <div className="p-4 md:p-6 bg-[#eaeded] min-h-screen">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
