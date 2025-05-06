import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Certificate, Education, Experience, Resume, Skill } from "@shared/schema";
import Navbar from "@/components/ui/navbar";
import ResumeForm from "@/components/resume/resume-form";
import ResumePreview from "@/components/resume/resume-preview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ResumePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("form");
  const [formData, setFormData] = useState({
    education: [] as Education[],
    skills: [] as Skill[],
    experience: [] as Experience[],
    selectedCertificates: [] as Certificate[],
  });

  // Fetch user's certificates
  const { data: certificates = [] } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates"],
  });

  // Fetch user's education
  const { data: education = [] } = useQuery<Education[]>({
    queryKey: ["/api/education"],
  });

  // Fetch user's skills
  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills"],
  });

  // Fetch user's experience
  const { data: experience = [] } = useQuery<Experience[]>({
    queryKey: ["/api/experience"],
  });

  // Fetch user's saved resumes
  const { data: resumes = [] } = useQuery<Resume[]>({
    queryKey: ["/api/resumes"],
  });

  const handleFormChange = (newData: typeof formData) => {
    setFormData(newData);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-neutral-800 mb-2">
            Resume Builder
          </h1>
          <p className="text-muted-foreground">
            Create and customize your resume
          </p>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex justify-between items-center mb-6">
            <TabsList>
              <TabsTrigger value="form">Resume Form</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="form">
            <ResumeForm 
              userData={user}
              certificates={certificates}
              education={education}
              skills={skills}
              experience={experience}
              resumes={resumes}
              onChange={handleFormChange}
              formData={formData}
            />
          </TabsContent>
          
          <TabsContent value="preview">
            <ResumePreview 
              userData={user}
              formData={formData}
            />
          </TabsContent>
        </Tabs>
      </main>
      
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
