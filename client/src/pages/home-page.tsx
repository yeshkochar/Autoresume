import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Award, 
  FileText, 
  User 
} from "lucide-react";
import Navbar from "@/components/ui/navbar";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-neutral-800 mb-4">
            Welcome, {user?.fullName || user?.username}!
          </h1>
          <p className="text-muted-foreground">
            Manage your certificates and create professional resumes with ease.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4">
              <Award className="h-8 w-8 text-primary" />
              <div>
                <CardTitle>Certificates</CardTitle>
                <CardDescription>Store and manage your certificates</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm">
                Upload and organize all your certificates in one secure place.
              </p>
              <Button asChild className="w-full">
                <Link to="/certificates">Manage Certificates</Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4">
              <FileText className="h-8 w-8 text-secondary" />
              <div>
                <CardTitle>Resume Builder</CardTitle>
                <CardDescription>Create professional resumes</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm">
                Generate well-formatted resumes and download them as PDF.
              </p>
              <Button asChild className="w-full">
                <Link to="/resume">Build Resume</Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4">
              <User className="h-8 w-8 text-accent" />
              <div>
                <CardTitle>Profile</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm">
                Keep your personal details up to date for your resumes.
              </p>
              <Button asChild className="w-full">
                <Link to="/profile">Edit Profile</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Start Guide</CardTitle>
            <CardDescription>
              Follow these steps to get the most out of CertiStore & AutoResume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4 list-decimal list-inside">
              <li className="pl-2">
                <strong>Upload your certificates</strong> - Store all your important certificates securely in one place
              </li>
              <li className="pl-2">
                <strong>Update your profile</strong> - Fill in your personal details for your resume
              </li>
              <li className="pl-2">
                <strong>Add your education history</strong> - Include your academic background
              </li>
              <li className="pl-2">
                <strong>List your skills</strong> - Highlight your professional and technical skills
              </li>
              <li className="pl-2">
                <strong>Add work experience</strong> - Detail your professional experience
              </li>
              <li className="pl-2">
                <strong>Generate your resume</strong> - Create a professional resume and download it as PDF
              </li>
            </ol>
          </CardContent>
        </Card>
      </main>
      
      <footer className="bg-neutral-800 text-white p-6">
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
