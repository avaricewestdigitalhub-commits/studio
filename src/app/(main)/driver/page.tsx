import { DemandPredictor } from '@/components/driver/demand-predictor';

export default function DriverPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Driver Mode</h1>
        <p className="text-muted-foreground">AI tools to help you earn more.</p>
      </header>
      <DemandPredictor />
    </div>
  );
}
