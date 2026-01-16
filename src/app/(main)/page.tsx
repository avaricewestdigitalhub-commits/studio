'use client';

import { RideBooking } from '@/components/dashboard/ride-booking';
import { MapPlaceholder } from '@/components/dashboard/map-placeholder';

export default function DashboardPage() {
    return (
        <div className="flex flex-col h-full">
            <header className="pb-6">
                <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
                <p className="text-muted-foreground">Book a ride and see available drivers.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1">
                <div className="lg:col-span-2">
                    <RideBooking />
                </div>
                <div className="lg:col-span-3 h-full min-h-[500px]">
                    <MapPlaceholder />
                </div>
            </div>
        </div>
    );
}
