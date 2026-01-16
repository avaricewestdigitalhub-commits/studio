import { DocumentList } from '@/components/driver/document-list';
import { DocumentUploadForm } from '@/components/driver/document-upload-form';

export default function DriverDocumentsPage() {

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Driver Documents</h1>
        <p className="text-muted-foreground">
          Upload and manage your verification documents.
        </p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
            <DocumentUploadForm />
        </div>
        <div className="md:col-span-2">
            <DocumentList />
        </div>
      </div>
    </div>
  );
}
