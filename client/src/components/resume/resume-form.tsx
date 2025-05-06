import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Certificate, Education, Experience, Resume, Skill, User } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { PlusCircle, Save, Download, X, FileText, Briefcase, GraduationCap, Award } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Types for form data
interface FormData {
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  selectedCertificates: Certificate[];
}

// Props for Resume Form
interface ResumeFormProps {
  userData: User | null;
  certificates: Certificate[];
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  resumes: Resume[];
  formData: FormData;
  onChange: (data: FormData) => void;
}

const resumeSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
});

type ResumeFormValues = z.infer<typeof resumeSchema>;

export default function ResumeForm({
  userData,
  certificates,
  education,
  skills,
  experience,
  resumes,
  formData,
  onChange
}: ResumeFormProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("education");
  
  // Form for creating a new resume
  const resumeForm = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      title: "",
    },
  });

  // Education form state
  const [newEducation, setNewEducation] = useState<Partial<Education>>({
    institution: "",
    degree: "",
    fieldOfStudy: "",
    startDate: "",
    endDate: "",
    description: ""
  });

  // Experience form state
  const [newExperience, setNewExperience] = useState<Partial<Experience>>({
    company: "",
    position: "",
    location: "",
    startDate: "",
    endDate: "",
    description: ""
  });

  // Skill form state
  const [newSkill, setNewSkill] = useState<Partial<Skill>>({
    name: "",
    level: "Beginner"
  });

  // Mutations for saving resume
  const saveResumeMutation = useMutation({
    mutationFn: async (data: { title: string }) => {
      const resumeData = {
        title: data.title,
        data: {
          education: formData.education,
          skills: formData.skills,
          experience: formData.experience,
          certificates: formData.selectedCertificates
        }
      };
      
      const res = await apiRequest("POST", "/api/resumes", resumeData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      toast({
        title: "Resume saved",
        description: "Your resume has been saved successfully.",
      });
      resumeForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error saving resume",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Download resume as PDF
  const downloadResumeMutation = useMutation({
    mutationFn: async (resumeId: number) => {
      const response = await fetch(`/api/resumes/${resumeId}/pdf`, {
        method: "GET",
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Failed to download resume");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    },
    onError: (error: Error) => {
      toast({
        title: "Error downloading resume",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (values: ResumeFormValues) => {
    saveResumeMutation.mutate(values);
  };

  // Add education item
  const handleAddEducation = () => {
    if (!newEducation.institution || !newEducation.degree) {
      toast({
        title: "Missing information",
        description: "Institution and degree are required",
        variant: "destructive",
      });
      return;
    }
    
    const updatedEducation = [...formData.education, newEducation as Education];
    onChange({
      ...formData,
      education: updatedEducation
    });
    
    setNewEducation({
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      description: ""
    });
  };

  // Add experience item
  const handleAddExperience = () => {
    if (!newExperience.company || !newExperience.position) {
      toast({
        title: "Missing information",
        description: "Company and position are required",
        variant: "destructive",
      });
      return;
    }
    
    const updatedExperience = [...formData.experience, newExperience as Experience];
    onChange({
      ...formData,
      experience: updatedExperience
    });
    
    setNewExperience({
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      description: ""
    });
  };

  // Add skill item
  const handleAddSkill = () => {
    if (!newSkill.name) {
      toast({
        title: "Missing information",
        description: "Skill name is required",
        variant: "destructive",
      });
      return;
    }
    
    const updatedSkills = [...formData.skills, newSkill as Skill];
    onChange({
      ...formData,
      skills: updatedSkills
    });
    
    setNewSkill({
      name: "",
      level: "Beginner"
    });
  };

  // Toggle certificate selection
  const handleCertificateToggle = (certificate: Certificate) => {
    const isSelected = formData.selectedCertificates.some(cert => cert.id === certificate.id);
    
    if (isSelected) {
      const updatedCertificates = formData.selectedCertificates.filter(cert => cert.id !== certificate.id);
      onChange({
        ...formData,
        selectedCertificates: updatedCertificates
      });
    } else {
      const updatedCertificates = [...formData.selectedCertificates, certificate];
      onChange({
        ...formData,
        selectedCertificates: updatedCertificates
      });
    }
  };

  // Remove education item
  const handleRemoveEducation = (index: number) => {
    const updatedEducation = [...formData.education];
    updatedEducation.splice(index, 1);
    onChange({
      ...formData,
      education: updatedEducation
    });
  };

  // Remove experience item
  const handleRemoveExperience = (index: number) => {
    const updatedExperience = [...formData.experience];
    updatedExperience.splice(index, 1);
    onChange({
      ...formData,
      experience: updatedExperience
    });
  };

  // Remove skill item
  const handleRemoveSkill = (index: number) => {
    const updatedSkills = [...formData.skills];
    updatedSkills.splice(index, 1);
    onChange({
      ...formData,
      skills: updatedSkills
    });
  };

  // Load saved resume
  const handleLoadResume = (resumeId: number) => {
    const selectedResume = resumes.find(resume => resume.id === resumeId);
    if (selectedResume && selectedResume.data) {
      const { education = [], skills = [], experience = [], certificates = [] } = selectedResume.data as any;
      
      onChange({
        education: education,
        skills: skills,
        experience: experience,
        selectedCertificates: certificates
      });
      
      toast({
        title: "Resume loaded",
        description: `${selectedResume.title} has been loaded.`
      });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Resume Builder</CardTitle>
          <CardDescription>
            Build your professional resume by adding your education, skills, experience, and certificates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 mb-6">
              <TabsTrigger value="education">Education</TabsTrigger>
              <TabsTrigger value="skills">Skills</TabsTrigger>
              <TabsTrigger value="experience">Experience</TabsTrigger>
              <TabsTrigger value="certificates">Certificates</TabsTrigger>
            </TabsList>
            
            {/* Education Tab */}
            <TabsContent value="education">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      placeholder="University or school name"
                      value={newEducation.institution}
                      onChange={(e) => setNewEducation({...newEducation, institution: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="degree">Degree</Label>
                    <Input
                      id="degree"
                      placeholder="Degree or certification"
                      value={newEducation.degree}
                      onChange={(e) => setNewEducation({...newEducation, degree: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="fieldOfStudy">Field of Study</Label>
                    <Input
                      id="fieldOfStudy"
                      placeholder="Major or concentration"
                      value={newEducation.fieldOfStudy}
                      onChange={(e) => setNewEducation({...newEducation, fieldOfStudy: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      placeholder="e.g. 2018"
                      value={newEducation.startDate}
                      onChange={(e) => setNewEducation({...newEducation, startDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      placeholder="e.g. 2022 or Present"
                      value={newEducation.endDate}
                      onChange={(e) => setNewEducation({...newEducation, endDate: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Description of your studies, achievements, etc."
                    value={newEducation.description}
                    onChange={(e) => setNewEducation({...newEducation, description: e.target.value})}
                  />
                </div>
                
                <Button 
                  type="button" 
                  onClick={handleAddEducation}
                  className="w-full"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Education
                </Button>
                
                {formData.education.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-4">Education Entries</h3>
                    <div className="space-y-3">
                      {formData.education.map((edu, index) => (
                        <div key={index} className="flex justify-between items-start p-3 border rounded-lg">
                          <div>
                            <h4 className="font-semibold">{edu.institution}</h4>
                            <p>{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</p>
                            <p className="text-sm text-muted-foreground">
                              {edu.startDate} - {edu.endDate || 'Present'}
                            </p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleRemoveEducation(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* Skills Tab */}
            <TabsContent value="skills">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="skillName">Skill Name</Label>
                    <Input
                      id="skillName"
                      placeholder="e.g. JavaScript, Leadership, Project Management"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({...newSkill, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="skillLevel">Skill Level</Label>
                    <Select 
                      value={newSkill.level} 
                      onValueChange={(value) => setNewSkill({...newSkill, level: value})}
                    >
                      <SelectTrigger id="skillLevel">
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                        <SelectItem value="Expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  type="button" 
                  onClick={handleAddSkill}
                  className="w-full"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Skill
                </Button>
                
                {formData.skills.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-4">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {formData.skills.map((skill, index) => (
                        <div key={index} className="flex items-center bg-muted px-3 py-1 rounded-full">
                          <span>{skill.name} {skill.level ? `(${skill.level})` : ''}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleRemoveSkill(index)}
                            className="h-6 w-6 p-0 ml-1"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* Experience Tab */}
            <TabsContent value="experience">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      placeholder="Company name"
                      value={newExperience.company}
                      onChange={(e) => setNewExperience({...newExperience, company: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="position">Position</Label>
                    <Input
                      id="position"
                      placeholder="Job title"
                      value={newExperience.position}
                      onChange={(e) => setNewExperience({...newExperience, position: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      placeholder="City, Country"
                      value={newExperience.location}
                      onChange={(e) => setNewExperience({...newExperience, location: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="expStartDate">Start Date</Label>
                    <Input
                      id="expStartDate"
                      placeholder="e.g. Jan 2020"
                      value={newExperience.startDate}
                      onChange={(e) => setNewExperience({...newExperience, startDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="expEndDate">End Date</Label>
                    <Input
                      id="expEndDate"
                      placeholder="e.g. Dec 2022 or Present"
                      value={newExperience.endDate}
                      onChange={(e) => setNewExperience({...newExperience, endDate: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="expDescription">Description</Label>
                  <Textarea
                    id="expDescription"
                    placeholder="Description of your responsibilities and achievements"
                    value={newExperience.description}
                    onChange={(e) => setNewExperience({...newExperience, description: e.target.value})}
                  />
                </div>
                
                <Button 
                  type="button" 
                  onClick={handleAddExperience}
                  className="w-full"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Experience
                </Button>
                
                {formData.experience.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-4">Experience Entries</h3>
                    <div className="space-y-3">
                      {formData.experience.map((exp, index) => (
                        <div key={index} className="flex justify-between items-start p-3 border rounded-lg">
                          <div>
                            <h4 className="font-semibold">{exp.position}</h4>
                            <p>{exp.company} {exp.location ? `- ${exp.location}` : ''}</p>
                            <p className="text-sm text-muted-foreground">
                              {exp.startDate} - {exp.endDate || 'Present'}
                            </p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleRemoveExperience(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* Certificates Tab */}
            <TabsContent value="certificates">
              {certificates.length === 0 ? (
                <div className="text-center py-10 border rounded-lg">
                  <p className="text-muted-foreground">You haven't uploaded any certificates yet.</p>
                  <Button className="mt-4" asChild>
                    <a href="/certificates">Upload Certificates</a>
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium">Select Certificates to Include</h3>
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <Checkbox 
                          id={`cert-${cert.id}`} 
                          checked={formData.selectedCertificates.some(selected => selected.id === cert.id)}
                          onCheckedChange={() => handleCertificateToggle(cert)}
                        />
                        <Label htmlFor={`cert-${cert.id}`} className="flex-grow cursor-pointer">
                          {cert.title}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Save and Download Resume */}
      <Card>
        <CardHeader>
          <CardTitle>Save Your Resume</CardTitle>
          <CardDescription>
            Save your resume for future use or download as PDF
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...resumeForm}>
            <form onSubmit={resumeForm.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={resumeForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resume Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Software Developer Resume" {...field} />
                    </FormControl>
                    <FormDescription>
                      Give your resume a descriptive title
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full"
                disabled={saveResumeMutation.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                {saveResumeMutation.isPending ? "Saving..." : "Save Resume"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {/* Saved Resumes */}
      {resumes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Saved Resumes</CardTitle>
            <CardDescription>
              Load or download your previously saved resumes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div 
                  key={resume.id}
                  className="flex justify-between items-center p-3 border rounded-lg"
                >
                  <div>
                    <h4 className="font-semibold">{resume.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      Created: {new Date(resume.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleLoadResume(resume.id)}
                    >
                      Load
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => downloadResumeMutation.mutate(resume.id)}
                      disabled={downloadResumeMutation.isPending}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
