import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/ui/navbar";
import CertificateUpload from "@/components/certificates/certificate-upload";
import CertificateList from "@/components/certificates/certificate-list";
import { Certificate } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Eye, Trash } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CertificatesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const { data: certificates = [], isLoading } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/certificates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
      toast({
        title: "Certificate deleted",
        description: "The certificate has been deleted successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleViewCertificate = (certificate: Certificate) => {
    setSelectedCertificate(certificate);
    setViewDialogOpen(true);
  };

  const handleDeleteCertificate = (id: number) => {
    deleteMutation.mutate(id);
  };

  const renderCertificatePreview = () => {
    if (!selectedCertificate) return null;

    const { fileType, fileData } = selectedCertificate;
    
    if (fileType === 'application/pdf') {
      return (
        <iframe 
          src={`data:application/pdf;base64,${fileData}`} 
          className="w-full h-[500px]" 
          title={selectedCertificate.title}
        />
      );
    } else {
      return (
        <img 
          src={`data:${fileType};base64,${fileData}`} 
          alt={selectedCertificate.title} 
          className="max-w-full max-h-[500px] mx-auto"
        />
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-neutral-800 mb-2">
            Your Certificates
          </h1>
          <p className="text-muted-foreground">
            Upload and manage your certificates
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Certificate List</CardTitle>
              <CardDescription>
                All your uploaded certificates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="py-8 text-center">
                  <p>Loading certificates...</p>
                </div>
              ) : certificates.length === 0 ? (
                <div className="py-8 text-center border rounded-lg">
                  <p className="text-muted-foreground">No certificates uploaded yet.</p>
                  <p className="text-sm mt-2">Upload your first certificate using the form.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {certificates.map((certificate) => (
                    <div 
                      key={certificate.id}
                      className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between"
                    >
                      <div>
                        <h3 className="font-semibold">{certificate.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {certificate.fileName} • Uploaded on {new Date(certificate.uploadDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex space-x-2 mt-4 md:mt-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewCertificate(certificate)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="destructive">
                              <Trash className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Certificate</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this certificate? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteCertificate(certificate.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          <CertificateUpload />
        </div>
      </main>
      
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedCertificate?.title}</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {renderCertificatePreview()}
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
      
      <footer className="bg-neutral-800 text-white p-6 mt-8">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <h2 className="text-xl font-heading font-bold mb-2 flex items-center">
                <span className="material-icons mr-2">description</span>
                CertiStore & AutoResume
              </h2>
              <p className="text-neutral-200">Store certificates and create professional resumes</p>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-4">
              <a href="#" className="text-white hover:text-accent transition-colors">Help</a>
              <a href="#" className="text-white hover:text-accent transition-colors">Privacy</a>
              <a href="#" className="text-white hover:text-accent transition-colors">Terms</a>
              <a href="#" className="text-white hover:text-accent transition-colors">Contact</a>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-neutral-700 text-center text-neutral-400">
            <p>&copy; 2025 CertiStore & AutoResume. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
