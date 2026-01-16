import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function MarketplacePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Marketplace</h1>
        <p className="text-muted-foreground">Browse products from all our vendors.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Under Construction</CardTitle>
          <CardDescription>This page is not yet implemented.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Check back later to see products from our vendors!</p>
        </CardContent>
      </Card>
    </div>
  );
}
