import { Certificate } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface CertificateListProps {
  certificates: Certificate[];
  isLoading: boolean;
  onDelete: (id: number) => void;
  onView: (certificate: Certificate) => void;
}

export default function CertificateList({ 
  certificates,
  isLoading,
  onDelete,
  onView
}: CertificateListProps) {

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <p>Loading certificates...</p>
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="py-8 text-center border rounded-lg">
        <p className="text-muted-foreground">No certificates uploaded yet.</p>
        <p className="text-sm mt-2">Upload your first certificate using the form.</p>
      </div>
    );
  }

  return (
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
              onClick={() => onView(certificate)}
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
                    onClick={() => onDelete(certificate.id)}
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
  );
}
