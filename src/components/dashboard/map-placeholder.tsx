import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Car } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const mapImageUrl = PlaceHolderImages.find(p => p.id === 'map-background')?.imageUrl || '';

const mockDrivers = [
  { id: 1, name: 'Driver 1', position: { top: '20%', left: '30%' } },
  { id: 2, name: 'Driver 2', position: { top: '50%', left: '50%' } },
  { id: 3, name: 'Driver 3', position: { top: '40%', left: '75%' } },
  { id: 4, name: 'Driver 4', position: { top: '70%', left: '25%' } },
];

export function MapPlaceholder() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg shadow-lg border">
      <Image
        src={mapImageUrl}
        alt="Map background"
        fill
        className="object-cover"
        data-ai-hint="city map"
      />
      <div className="absolute inset-0 bg-black/10" />
      <TooltipProvider>
        {mockDrivers.map(driver => (
          <Tooltip key={driver.id}>
            <TooltipTrigger asChild>
              <div
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{ top: driver.position.top, left: driver.position.left }}
              >
                <div className="p-1 bg-background rounded-full shadow-md">
                   <Car className="h-6 w-6 text-primary" />
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{driver.name}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  );
}
