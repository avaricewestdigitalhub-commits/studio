import { TrendingUp } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <TrendingUp className="h-8 w-8 text-primary" />
      <div className="flex flex-col font-headline font-bold leading-none">
        <span className="text-foreground text-lg">HYBRID</span>
        <span className="text-sm">
          <span className="text-foreground">NY-</span>
          <span className="text-primary">DASH</span>
        </span>
      </div>
    </div>
  );
}
