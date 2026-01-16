'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { serverTimestamp, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription as FormDescriptionComponent } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, useStorage, addDocumentNonBlocking } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2, Upload } from 'lucide-react';

const formSchema = z.object({
  documentType: z.enum(["Driver's License", "Vehicle Insurance", "Vehicle Registration", "Profile Photo"]),
  file: z.any()
    .refine((files) => files?.length == 1, "A file is required.")
    .refine((files) => files?.[0]?.size <= 5 * 1024 * 1024, `Max file size is 5MB.`)
    .refine(
      (files) => ["image/jpeg", "image/png", "application/pdf"].includes(files?.[0]?.type),
      "Only .jpg, .jpeg, .png and .pdf formats are supported."
    ),
});

const documentTypes = ["Driver's License", "Vehicle Insurance", "Vehicle Registration", "Profile Photo"] as const;

export function DocumentUploadForm() {
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      documentType: "Driver's License",
      file: undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore || !storage) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'Please log in to upload documents.',
      });
      return;
    }

    setLoading(true);

    try {
      const file: File = values.file[0];
      const fileExtension = file.name.split('.').pop();
      const fileName = `${values.documentType}-${Date.now()}.${fileExtension}`;
      const storageRef = ref(storage, `driver-documents/${user.uid}/${fileName}`);
      
      // Upload the file
      const uploadResult = await uploadBytes(storageRef, file);
      
      // Get the download URL
      const downloadURL = await getDownloadURL(uploadResult.ref);

      // Create doc in Firestore
      const newDocRef = collection(firestore, 'users', user.uid, 'documents');
      
      const documentData = {
        driverId: user.uid,
        status: 'pending' as const,
        uploadedAt: serverTimestamp(),
        documentType: values.documentType,
        fileUrl: downloadURL,
      };
      
      addDocumentNonBlocking(newDocRef, documentData);

      toast({
        title: 'Document Uploaded!',
        description: `${values.documentType} is pending review.`,
      });
      form.reset();
    } catch (e: any) {
      console.error('Error uploading document:', e);
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: e.message || 'Could not upload your document. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Upload a Document</CardTitle>
              <CardDescription>Admins will review your documents for verification.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                  control={form.control}
                  name="documentType"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Document Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                          <SelectTrigger>
                              <SelectValue placeholder="Select a document type" />
                          </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                              {documentTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </SelectContent>
                      </Select>
                      <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, value, ...rest }}) => (
                    <FormItem>
                        <FormLabel>Document File</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                accept=".jpg, .jpeg, .png, .pdf"
                                onChange={(e) => {
                                    onChange(e.target.files);
                                }}
                                {...rest}
                             />
                        </FormControl>
                        <FormDescriptionComponent>
                          PDF, PNG, or JPG files up to 5MB.
                        </FormDescriptionComponent>
                        <FormMessage />
                    </FormItem>
                )}
                />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : <><Upload className="mr-2" /> Upload Document</>}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
  );
}
