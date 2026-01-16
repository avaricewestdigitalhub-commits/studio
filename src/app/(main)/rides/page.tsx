import { rideHistory } from '@/lib/data';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function RidesPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">My Rides</h1>
        <p className="text-muted-foreground">A history of all your past and current rides.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Ride History</CardTitle>
          <CardDescription>Review your recent trips.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Trip Details</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead className="text-right">Fare</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rideHistory.map((ride) => (
                <TableRow key={ride.id}>
                  <TableCell className="font-medium">{ride.date}</TableCell>
                  <TableCell>
                    <div className="font-medium">{ride.pickup}</div>
                    <div className="text-sm text-muted-foreground">to {ride.dropoff}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={ride.driver.avatarUrl} alt={ride.driver.name} />
                        <AvatarFallback>{ride.driver.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{ride.driver.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">${ride.fare.toFixed(2)}</TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant="outline"
                      className={cn(
                        ride.status === 'Completed' && 'border-green-500 text-green-500',
                        ride.status === 'Cancelled' && 'border-red-500 text-red-500',
                        ride.status === 'In Progress' && 'border-blue-500 text-blue-500'
                      )}
                    >
                      {ride.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
