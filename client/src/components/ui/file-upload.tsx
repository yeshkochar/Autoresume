import { ChangeEvent, useRef, useState } from "react";
import { Upload, X, FileText, Image, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface FileUploadProps {
  name?: string;
  accept?: string;
  maxSize?: number;
  onFileChange: (file: File | null) => void;
}

export default function FileUpload({
  name,
  accept = "*",
  maxSize = 5 * 1024 * 1024, // Default 5MB
  onFileChange,
  ...props
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] || null;
    
    if (!file) {
      setSelectedFile(null);
      onFileChange(null);
      return;
    }
    
    // Check file size
    if (maxSize && file.size > maxSize) {
      setError(`File size exceeds the limit (${formatFileSize(maxSize)})`);
      setSelectedFile(null);
      onFileChange(null);
      return;
    }
    
    // Check file type if accept is specified
    if (accept && accept !== "*") {
      const acceptedTypes = accept.split(",").map(type => type.trim());
      const fileType = file.type;
      
      // For handling special cases like .pdf vs application/pdf
      let isAccepted = false;
      
      for (const type of acceptedTypes) {
        if (type.startsWith(".")) {
          // Check by extension
          const extension = `.${file.name.split(".").pop()}`;
          if (extension.toLowerCase() === type.toLowerCase()) {
            isAccepted = true;
            break;
          }
        } else {
          // Check by MIME type
          if (fileType === type || type === "*" || (type.endsWith("/*") && fileType.startsWith(type.replace("/*", "")))) {
            isAccepted = true;
            break;
          }
        }
      }
      
      if (!isAccepted) {
        setError(`File type not supported. Please upload ${accept}`);
        setSelectedFile(null);
        onFileChange(null);
        return;
      }
    }
    
    setSelectedFile(file);
    onFileChange(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError(null);
    onFileChange(null);
    
    // Reset the input value
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };
  
  const formatFileSize = (size: number): string => {
    if (size < 1024) {
      return `${size} B`;
    } else if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    } else {
      return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    }
  };
  
  const getFileIcon = (file: File) => {
    const type = file.type;
    
    if (type.startsWith("image/")) {
      return <Image className="h-5 w-5" />;
    } else if (type === "application/pdf") {
      return <FileText className="h-5 w-5" />;
    } else {
      return <File className="h-5 w-5" />;
    }
  };
  
  return (
    <div className="space-y-2">
      <Input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        {...props}
      />
      
      {!selectedFile ? (
        <div 
          className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm font-medium mb-1">Click to upload</p>
          <p className="text-xs text-muted-foreground mb-2">
            {accept === "*" ? "Upload any file" : `Supported formats: ${accept}`}
          </p>
          <p className="text-xs text-muted-foreground">
            Maximum size: {formatFileSize(maxSize)}
          </p>
        </div>
      ) : (
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {getFileIcon(selectedFile)}
              <div className="ml-3">
                <p className="text-sm font-medium truncate max-w-[200px]">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={handleRemoveFile}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
      
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
