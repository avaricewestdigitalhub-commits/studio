import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function VendorPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Vendor Portal</h1>
        <p className="text-muted-foreground">Manage your store and products.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Under Construction</CardTitle>
          <CardDescription>This page is not yet implemented.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Check back later to manage your products!</p>
        </CardContent>
      </Card>
    </div>
  );
}
