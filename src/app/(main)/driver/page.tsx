import { DemandPredictor } from '@/components/driver/demand-predictor';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DriverEarnings } from '@/components/driver/driver-earnings';
import { List } from 'lucide-react';
import Link from 'next/link';

export default function DriverPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Driver Mode</h1>
        <p className="text-muted-foreground">AI tools and ride management.</p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Ride Management</CardTitle>
                <CardDescription>View available rides.</CardDescription>
            </CardHeader>
            <CardContent>
                <Link href="/driver/available-rides" passHref>
                    <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                        <List className="h-12 w-12 text-primary mb-4" />
                        <h3 className="text-lg font-semibold">Available Rides</h3>
                        <p className="text-sm text-muted-foreground">Find and accept new ride requests.</p>
                    </Card>
                </Link>
            </CardContent>
        </Card>
        <DriverEarnings />
      </div>

      <DemandPredictor />
    </div>
  );
}

    