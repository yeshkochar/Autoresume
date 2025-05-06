import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle, 
  CardFooter 
} from "@/components/ui/card";
import FileUpload from "@/components/ui/file-upload";
import { Loader2, Upload, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const certificateSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  file: z.instanceof(File, { message: "Certificate file is required" })
    .refine(
      (file) => ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type),
      "Only PDF, JPG, and PNG files are supported"
    )
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "File size must be less than 5MB"
    ),
});

type CertificateFormValues = z.infer<typeof certificateSchema>;

export default function CertificateUpload() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CertificateFormValues>({
    resolver: zodResolver(certificateSchema),
    defaultValues: {
      title: "",
    },
  });

  // Reset form and state when user changes
  useEffect(() => {
    form.reset({ title: "" });
    setUploadSuccess(false);
    setError(null);
  }, [user, form]);

  const onSubmit = async (data: CertificateFormValues) => {
    if (!user) {
      setError("You must be logged in to upload certificates");
      toast({
        title: "Authentication required",
        description: "Please log in to upload certificates",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadSuccess(false);

    try {
      // Create form data with file and title
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("file", data.file);
      
      console.log("Uploading certificate:", data.title);
      
      // Send the upload request
      const response = await fetch("/api/certificates", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      // Handle authentication errors
      if (response.status === 401) {
        setError("Authentication error. Please log in again.");
        toast({
          title: "Authentication error",
          description: "Please log in again to upload certificates",
          variant: "destructive",
        });
        return;
      }
      
      // Handle other errors
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || response.statusText);
      }
      
      // Success!
      setUploadSuccess(true);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
      toast({
        title: "Certificate uploaded",
        description: "Your certificate has been uploaded successfully.",
      });
    } catch (error) {
      console.error("Certificate upload error:", error);
      setError(error instanceof Error ? error.message : "Unknown error occurred");
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Certificate</CardTitle>
        <CardDescription>
          Upload your certificates and licenses
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {uploadSuccess && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertCircle className="h-4 w-4 text-green-500" />
            <AlertTitle className="text-green-700">Success</AlertTitle>
            <AlertDescription className="text-green-600">
              Certificate uploaded successfully!
            </AlertDescription>
          </Alert>
        )}
      
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Web Development Certificate" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter a descriptive title for your certificate
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="file"
              render={({ field: { value, onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>Certificate File</FormLabel>
                  <FormControl>
                    <FileUpload
                      {...field}
                      onFileChange={(file) => onChange(file)}
                      accept=".pdf,.jpg,.jpeg,.png"
                      maxSize={5 * 1024 * 1024}
                    />
                  </FormControl>
                  <FormDescription>
                    Upload PDF, JPG, or PNG (max 5MB)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button
              type="submit"
              className="w-full"
              disabled={isUploading || !form.formState.isValid || !user}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Certificate
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      {!user && (
        <CardFooter className="bg-amber-50 border-t border-amber-200">
          <div className="text-amber-800 text-sm">
            <strong>Note:</strong> You need to be logged in to upload certificates. 
            Please login or register first.
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
