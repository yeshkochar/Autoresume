import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import multer from "multer";
import { User } from "@shared/schema";
import { generatePdf } from "./pdf-generator";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB size limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication
  setupAuth(app);

  // API prefix
  const apiPrefix = "/api";
  
  // Add session debugging middleware
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`${req.method} ${req.path} - Session ID: ${req.sessionID || 'none'} - Authenticated: ${req.isAuthenticated()}`);
      console.log(`Session data:`, req.session);
    }
    next();
  });

  // Certificates routes
  app.get(`${apiPrefix}/certificates`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const certificates = await storage.getUserCertificates((req.user as User).id);
      res.json(certificates);
    } catch (error) {
      console.error("Error fetching certificates:", error);
      res.status(500).json({ message: "Error fetching certificates" });
    }
  });

  app.post(`${apiPrefix}/certificates`, upload.single('file'), async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    try {
      const { title } = req.body;
      if (!title) return res.status(400).json({ message: "Certificate title is required" });

      const fileBuffer = req.file.buffer;
      const fileType = req.file.mimetype;
      const fileName = req.file.originalname;
      
      // Validate file type (PDF, JPG, PNG)
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(fileType)) {
        return res.status(400).json({ message: "Invalid file type. Only PDF, JPG, and PNG are supported." });
      }

      // Convert file to base64
      const fileData = fileBuffer.toString('base64');

      const certificate = await storage.addCertificate({
        userId: (req.user as User).id,
        title,
        fileName,
        fileType,
        fileData
      });

      res.status(201).json(certificate);
    } catch (error) {
      console.error("Error uploading certificate:", error);
      res.status(500).json({ message: "Error uploading certificate" });
    }
  });

  app.delete(`${apiPrefix}/certificates/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const certificateId = parseInt(req.params.id);
      if (isNaN(certificateId)) return res.status(400).json({ message: "Invalid certificate ID" });

      const certificate = await storage.getCertificate(certificateId);
      if (!certificate) return res.status(404).json({ message: "Certificate not found" });
      
      if (certificate.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to delete this certificate" });
      }

      await storage.deleteCertificate(certificateId);
      res.status(200).json({ message: "Certificate deleted successfully" });
    } catch (error) {
      console.error("Error deleting certificate:", error);
      res.status(500).json({ message: "Error deleting certificate" });
    }
  });

  app.get(`${apiPrefix}/certificates/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const certificateId = parseInt(req.params.id);
      if (isNaN(certificateId)) return res.status(400).json({ message: "Invalid certificate ID" });

      const certificate = await storage.getCertificate(certificateId);
      if (!certificate) return res.status(404).json({ message: "Certificate not found" });
      
      if (certificate.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to view this certificate" });
      }

      res.json(certificate);
    } catch (error) {
      console.error("Error fetching certificate:", error);
      res.status(500).json({ message: "Error fetching certificate" });
    }
  });

  // Education routes
  app.get(`${apiPrefix}/education`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const education = await storage.getUserEducation((req.user as User).id);
      res.json(education);
    } catch (error) {
      console.error("Error fetching education:", error);
      res.status(500).json({ message: "Error fetching education" });
    }
  });

  app.post(`${apiPrefix}/education`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const education = await storage.addEducation({
        ...req.body,
        userId: (req.user as User).id
      });
      res.status(201).json(education);
    } catch (error) {
      console.error("Error adding education:", error);
      res.status(500).json({ message: "Error adding education" });
    }
  });

  app.put(`${apiPrefix}/education/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const educationId = parseInt(req.params.id);
      if (isNaN(educationId)) return res.status(400).json({ message: "Invalid education ID" });

      const education = await storage.getEducation(educationId);
      if (!education) return res.status(404).json({ message: "Education record not found" });
      
      if (education.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to update this education record" });
      }

      const updatedEducation = await storage.updateEducation(educationId, req.body);
      res.json(updatedEducation);
    } catch (error) {
      console.error("Error updating education:", error);
      res.status(500).json({ message: "Error updating education" });
    }
  });

  app.delete(`${apiPrefix}/education/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const educationId = parseInt(req.params.id);
      if (isNaN(educationId)) return res.status(400).json({ message: "Invalid education ID" });

      const education = await storage.getEducation(educationId);
      if (!education) return res.status(404).json({ message: "Education record not found" });
      
      if (education.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to delete this education record" });
      }

      await storage.deleteEducation(educationId);
      res.status(200).json({ message: "Education record deleted successfully" });
    } catch (error) {
      console.error("Error deleting education:", error);
      res.status(500).json({ message: "Error deleting education" });
    }
  });

  // Skills routes
  app.get(`${apiPrefix}/skills`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const skills = await storage.getUserSkills((req.user as User).id);
      res.json(skills);
    } catch (error) {
      console.error("Error fetching skills:", error);
      res.status(500).json({ message: "Error fetching skills" });
    }
  });

  app.post(`${apiPrefix}/skills`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const skill = await storage.addSkill({
        ...req.body,
        userId: (req.user as User).id
      });
      res.status(201).json(skill);
    } catch (error) {
      console.error("Error adding skill:", error);
      res.status(500).json({ message: "Error adding skill" });
    }
  });

  app.delete(`${apiPrefix}/skills/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const skillId = parseInt(req.params.id);
      if (isNaN(skillId)) return res.status(400).json({ message: "Invalid skill ID" });

      const skill = await storage.getSkill(skillId);
      if (!skill) return res.status(404).json({ message: "Skill not found" });
      
      if (skill.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to delete this skill" });
      }

      await storage.deleteSkill(skillId);
      res.status(200).json({ message: "Skill deleted successfully" });
    } catch (error) {
      console.error("Error deleting skill:", error);
      res.status(500).json({ message: "Error deleting skill" });
    }
  });

  // Experience routes
  app.get(`${apiPrefix}/experience`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const experience = await storage.getUserExperience((req.user as User).id);
      res.json(experience);
    } catch (error) {
      console.error("Error fetching experience:", error);
      res.status(500).json({ message: "Error fetching experience" });
    }
  });

  app.post(`${apiPrefix}/experience`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const experience = await storage.addExperience({
        ...req.body,
        userId: (req.user as User).id
      });
      res.status(201).json(experience);
    } catch (error) {
      console.error("Error adding experience:", error);
      res.status(500).json({ message: "Error adding experience" });
    }
  });

  app.put(`${apiPrefix}/experience/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const experienceId = parseInt(req.params.id);
      if (isNaN(experienceId)) return res.status(400).json({ message: "Invalid experience ID" });

      const experience = await storage.getExperience(experienceId);
      if (!experience) return res.status(404).json({ message: "Experience record not found" });
      
      if (experience.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to update this experience record" });
      }

      const updatedExperience = await storage.updateExperience(experienceId, req.body);
      res.json(updatedExperience);
    } catch (error) {
      console.error("Error updating experience:", error);
      res.status(500).json({ message: "Error updating experience" });
    }
  });

  app.delete(`${apiPrefix}/experience/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const experienceId = parseInt(req.params.id);
      if (isNaN(experienceId)) return res.status(400).json({ message: "Invalid experience ID" });

      const experience = await storage.getExperience(experienceId);
      if (!experience) return res.status(404).json({ message: "Experience record not found" });
      
      if (experience.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to delete this experience record" });
      }

      await storage.deleteExperience(experienceId);
      res.status(200).json({ message: "Experience record deleted successfully" });
    } catch (error) {
      console.error("Error deleting experience:", error);
      res.status(500).json({ message: "Error deleting experience" });
    }
  });

  // Resume routes
  app.get(`${apiPrefix}/resumes`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const resumes = await storage.getUserResumes((req.user as User).id);
      res.json(resumes);
    } catch (error) {
      console.error("Error fetching resumes:", error);
      res.status(500).json({ message: "Error fetching resumes" });
    }
  });

  app.post(`${apiPrefix}/resumes`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const resume = await storage.addResume({
        ...req.body,
        userId: (req.user as User).id
      });
      res.status(201).json(resume);
    } catch (error) {
      console.error("Error adding resume:", error);
      res.status(500).json({ message: "Error adding resume" });
    }
  });

  app.get(`${apiPrefix}/resumes/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const resumeId = parseInt(req.params.id);
      if (isNaN(resumeId)) return res.status(400).json({ message: "Invalid resume ID" });

      const resume = await storage.getResume(resumeId);
      if (!resume) return res.status(404).json({ message: "Resume not found" });
      
      if (resume.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to view this resume" });
      }

      res.json(resume);
    } catch (error) {
      console.error("Error fetching resume:", error);
      res.status(500).json({ message: "Error fetching resume" });
    }
  });

  app.delete(`${apiPrefix}/resumes/:id`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const resumeId = parseInt(req.params.id);
      if (isNaN(resumeId)) return res.status(400).json({ message: "Invalid resume ID" });

      const resume = await storage.getResume(resumeId);
      if (!resume) return res.status(404).json({ message: "Resume not found" });
      
      if (resume.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to delete this resume" });
      }

      await storage.deleteResume(resumeId);
      res.status(200).json({ message: "Resume deleted successfully" });
    } catch (error) {
      console.error("Error deleting resume:", error);
      res.status(500).json({ message: "Error deleting resume" });
    }
  });

  // Generate PDF resume
  app.get(`${apiPrefix}/resumes/:id/pdf`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const resumeId = parseInt(req.params.id);
      if (isNaN(resumeId)) return res.status(400).json({ message: "Invalid resume ID" });

      const resume = await storage.getResume(resumeId);
      if (!resume) return res.status(404).json({ message: "Resume not found" });
      
      if (resume.userId !== (req.user as User).id) {
        return res.status(403).json({ message: "Not authorized to access this resume" });
      }

      // Gather all resume data
      const user = await storage.getUser(resume.userId);
      const education = await storage.getUserEducation(resume.userId);
      const skills = await storage.getUserSkills(resume.userId);
      const experience = await storage.getUserExperience(resume.userId);
      const certificates = await storage.getUserCertificates(resume.userId);

      // Generate PDF
      const pdfBuffer = await generatePdf(resume, user, education, skills, experience, certificates);

      // Send PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${resume.title.replace(/\s+/g, '_')}.pdf`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Error generating PDF" });
    }
  });

  // Profile update route
  app.put(`${apiPrefix}/profile`, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    try {
      const userId = (req.user as User).id;
      const updatedUser = await storage.updateUser(userId, req.body);
      
      // Update the session user data
      req.user = updatedUser;
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Error updating profile" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
