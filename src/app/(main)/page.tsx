import { RideBooking } from '@/components/dashboard/ride-booking';
import { MapPlaceholder } from '@/components/dashboard/map-placeholder';

export default function DashboardPage() {
  return (
    <div className="relative h-full w-full -m-4 sm:-m-6">
      <MapPlaceholder />
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8">
        <RideBooking />
      </div>
    </div>
  );
}
