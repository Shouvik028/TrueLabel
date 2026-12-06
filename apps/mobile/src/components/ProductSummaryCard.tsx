import type { ProductSummary } from '@/src/data';

import { ProductCard } from './ProductCard';

export interface ProductSummaryCardProps {
  product: ProductSummary;
  onPress: (product: ProductSummary) => void;
}

/** ProductCard fed from a repository ProductSummary. */
export function ProductSummaryCard({ product, onPress }: ProductSummaryCardProps) {
  return (
    <ProductCard
      brandName={product.brandName}
      productName={product.name}
      variant={product.variant}
      grade={product.grade}
      accuracyScore={product.labelAccuracy}
      safetyStatus={product.safety}
      onPress={() => onPress(product)}
    />
  );
}
