import { User, Education, Experience, Skill, Certificate } from "@shared/schema";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  Mail, 
  Phone, 
  GraduationCap, 
  Briefcase, 
  Award, 
  Download, 
  User as UserIcon 
} from "lucide-react";

interface FormData {
  education: Education[];
  skills: Skill[];
  experience: Experience[];
  selectedCertificates: Certificate[];
}

interface ResumePreviewProps {
  userData: User | null;
  formData: FormData;
}

export default function ResumePreview({
  userData,
  formData
}: ResumePreviewProps) {
  const { education, skills, experience, selectedCertificates } = formData;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-heading font-bold">Resume Preview</h2>
        <Button disabled={true} className="opacity-50">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      
      <Card className="max-w-4xl mx-auto shadow-lg">
        <CardContent className="p-8">
          {/* Header / Contact Info */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2">{userData?.fullName || userData?.username}</h1>
            <div className="flex flex-wrap justify-center gap-3 text-muted-foreground">
              {userData?.email && (
                <div className="flex items-center">
                  <Mail className="h-4 w-4 mr-1" />
                  <span>{userData.email}</span>
                </div>
              )}
              {userData?.phone && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-1" />
                  <span>{userData.phone}</span>
                </div>
              )}
            </div>
          </div>
          
          <Separator className="my-6" />
          
          {/* Education Section */}
          {education.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <GraduationCap className="h-5 w-5 mr-2 text-primary" />
                <h2 className="text-xl font-bold">Education</h2>
              </div>
              
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index} className="ml-7">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">{edu.institution}</h3>
                      <div className="text-sm text-muted-foreground">
                        {edu.startDate} - {edu.endDate || 'Present'}
                      </div>
                    </div>
                    <p>{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</p>
                    {edu.description && (
                      <p className="text-sm text-muted-foreground mt-1">{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
              
              <Separator className="my-6" />
            </div>
          )}
          
          {/* Experience Section */}
          {experience.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <Briefcase className="h-5 w-5 mr-2 text-primary" />
                <h2 className="text-xl font-bold">Experience</h2>
              </div>
              
              <div className="space-y-4">
                {experience.map((exp, index) => (
                  <div key={index} className="ml-7">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">{exp.position}</h3>
                      <div className="text-sm text-muted-foreground">
                        {exp.startDate} - {exp.endDate || 'Present'}
                      </div>
                    </div>
                    <p>{exp.company} {exp.location ? `- ${exp.location}` : ''}</p>
                    {exp.description && (
                      <p className="text-sm text-muted-foreground mt-1">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
              
              <Separator className="my-6" />
            </div>
          )}
          
          {/* Skills Section */}
          {skills.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <UserIcon className="h-5 w-5 mr-2 text-primary" />
                <h2 className="text-xl font-bold">Skills</h2>
              </div>
              
              <div className="ml-7">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <div key={index} className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm">
                      {skill.name} {skill.level ? `(${skill.level})` : ''}
                    </div>
                  ))}
                </div>
              </div>
              
              <Separator className="my-6" />
            </div>
          )}
          
          {/* Certificates Section */}
          {selectedCertificates.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <Award className="h-5 w-5 mr-2 text-primary" />
                <h2 className="text-xl font-bold">Certificates</h2>
              </div>
              
              <div className="ml-7">
                <ul className="list-disc pl-5 space-y-1">
                  {selectedCertificates.map((cert) => (
                    <li key={cert.id}>
                      <span className="font-medium">{cert.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="text-center text-muted-foreground mt-4">
        <p>Note: This is a preview only. To download the PDF, please save your resume first.</p>
      </div>
    </div>
  );
}
