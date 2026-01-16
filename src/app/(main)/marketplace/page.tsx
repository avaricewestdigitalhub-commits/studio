import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { marketplaceProducts } from '@/lib/data';
import { ShoppingCart } from 'lucide-react';

export default function MarketplacePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Marketplace</h1>
        <p className="text-muted-foreground">Essentials for your ride.</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {marketplaceProducts.map((product) => (
          <Card key={product.id} className="flex flex-col">
            <CardHeader>
              <div className="relative aspect-video overflow-hidden rounded-md">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  data-ai-hint={product.imageHint}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
              <CardDescription className="mt-2 text-sm">{product.description}</CardDescription>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <p className="text-xl font-bold text-primary">${product.price.toFixed(2)}</p>
              <Button>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
