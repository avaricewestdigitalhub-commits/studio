import { Car } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-headline text-lg font-bold">
      <Car className="h-6 w-6 text-primary" />
      <span className="text-primary">HYBRID</span>
      <span className="text-foreground">NY-DASH</span>
    </div>
  );
}
