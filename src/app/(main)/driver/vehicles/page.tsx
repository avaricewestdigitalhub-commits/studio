import { AddVehicleForm } from '@/components/driver/add-vehicle-form';
import { VehicleList } from '@/components/driver/vehicle-list';

export default function DriverVehiclesPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Manage Vehicles</h1>
        <p className="text-muted-foreground">
          Add, edit, or remove your vehicles.
        </p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
            <AddVehicleForm />
        </div>
        <div className="md:col-span-2">
            <VehicleList />
        </div>
      </div>
    </div>
  );
}
