import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function BecomeVendorPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Become a Vendor</h1>
        <p className="text-muted-foreground">Register your store to start selling.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Under Construction</CardTitle>
          <CardDescription>This page is not yet implemented.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Check back later to register as a vendor!</p>
        </CardContent>
      </Card>
    </div>
  );
}
