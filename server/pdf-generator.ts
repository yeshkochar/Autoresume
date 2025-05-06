import PDFDocument from 'pdfkit';
import { 
  Certificate, 
  Education, 
  Experience, 
  Resume, 
  Skill, 
  User 
} from '@shared/schema';

export async function generatePdf(
  resume: Resume,
  user: User,
  education: Education[],
  skills: Skill[],
  experience: Experience[],
  certificates: Certificate[]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];
    
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    
    // Set fonts
    doc.font('Helvetica-Bold');
    
    // Header with name and contact info
    doc.fontSize(25).text(user.fullName || "Resume", { align: 'center' });
    doc.moveDown();
    
    // Contact information
    doc.fontSize(10);
    if (user.email) doc.text(`Email: ${user.email}`, { align: 'center' });
    if (user.phone) doc.text(`Phone: ${user.phone}`, { align: 'center' });
    doc.moveDown();
    
    // Horizontal line
    doc.moveTo(50, doc.y)
       .lineTo(doc.page.width - 50, doc.y)
       .stroke();
    doc.moveDown();
    
    // Education Section
    doc.font('Helvetica-Bold').fontSize(16).text('Education', { underline: true });
    doc.moveDown();
    
    if (education.length > 0) {
      education.forEach(edu => {
        doc.font('Helvetica-Bold').fontSize(12)
           .text(`${edu.institution} - ${edu.degree}`);
        
        if (edu.startDate || edu.endDate) {
          doc.font('Helvetica-Oblique').fontSize(10)
             .text(`${edu.startDate || ''} - ${edu.endDate || 'Present'}`);
        }
        
        if (edu.fieldOfStudy) {
          doc.font('Helvetica').fontSize(10)
             .text(`Field of Study: ${edu.fieldOfStudy}`);
        }
        
        if (edu.description) {
          doc.font('Helvetica').fontSize(10).text(edu.description);
        }
        
        doc.moveDown();
      });
    } else {
      doc.font('Helvetica').fontSize(10).text('No education entries.');
      doc.moveDown();
    }
    
    // Experience Section
    doc.font('Helvetica-Bold').fontSize(16).text('Experience', { underline: true });
    doc.moveDown();
    
    if (experience.length > 0) {
      experience.forEach(exp => {
        doc.font('Helvetica-Bold').fontSize(12)
           .text(`${exp.position} at ${exp.company}`);
        
        if (exp.location) {
          doc.font('Helvetica').fontSize(10).text(`Location: ${exp.location}`);
        }
        
        if (exp.startDate || exp.endDate) {
          doc.font('Helvetica-Oblique').fontSize(10)
             .text(`${exp.startDate || ''} - ${exp.endDate || 'Present'}`);
        }
        
        if (exp.description) {
          doc.font('Helvetica').fontSize(10).text(exp.description);
        }
        
        doc.moveDown();
      });
    } else {
      doc.font('Helvetica').fontSize(10).text('No experience entries.');
      doc.moveDown();
    }
    
    // Skills Section
    doc.font('Helvetica-Bold').fontSize(16).text('Skills', { underline: true });
    doc.moveDown();
    
    if (skills.length > 0) {
      const skillsText = skills.map(skill => {
        if (skill.level) {
          return `${skill.name} (${skill.level})`;
        }
        return skill.name;
      }).join(', ');
      
      doc.font('Helvetica').fontSize(10).text(skillsText);
      doc.moveDown();
    } else {
      doc.font('Helvetica').fontSize(10).text('No skills listed.');
      doc.moveDown();
    }
    
    // Certificates Section
    doc.font('Helvetica-Bold').fontSize(16).text('Certificates', { underline: true });
    doc.moveDown();
    
    if (certificates.length > 0) {
      certificates.forEach(cert => {
        doc.font('Helvetica-Bold').fontSize(12).text(cert.title);
        doc.font('Helvetica').fontSize(10).text(`File: ${cert.fileName}`);
        doc.moveDown(0.5);
      });
    } else {
      doc.font('Helvetica').fontSize(10).text('No certificates uploaded.');
    }
    
    // Footer with page number
    const pageCount = doc.pages.length;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      
      // Footer with page numbers
      doc.fontSize(8)
         .text(
           `Page ${i + 1} of ${pageCount}`,
           50,
           doc.page.height - 50,
           { align: 'center' }
         );
    }
    
    doc.end();
  });
}
