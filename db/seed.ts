import { db } from "./index";
import * as schema from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seed() {
  try {
    console.log("Seeding database...");
    
    // Check if we already have users
    const existingUsers = await db.select().from(schema.users);
    if (existingUsers.length > 0) {
      console.log("Database already has users, skipping seed.");
      return;
    }
    
    // Create a demo user
    const password = await hashPassword("password123");
    const [user] = await db.insert(schema.users).values({
      username: "demo",
      password,
      fullName: "John Doe",
      email: "john.doe@example.com",
      phone: "555-123-4567"
    }).returning();
    
    console.log(`Created demo user with ID: ${user.id}`);
    
    // Add education
    await db.insert(schema.education).values([
      {
        userId: user.id,
        institution: "University of Technology",
        degree: "Bachelor of Computer Science",
        fieldOfStudy: "Software Engineering",
        startDate: "2015",
        endDate: "2019",
        description: "Graduated with honors. Specialized in web development and machine learning."
      },
      {
        userId: user.id,
        institution: "Tech Academy",
        degree: "Full Stack Web Development",
        fieldOfStudy: "Web Development",
        startDate: "2020",
        endDate: "2020",
        description: "Intensive 12-week bootcamp covering modern web technologies."
      }
    ]);
    
    // Add skills
    await db.insert(schema.skills).values([
      {
        userId: user.id,
        name: "JavaScript",
        level: "Expert"
      },
      {
        userId: user.id,
        name: "React",
        level: "Advanced"
      },
      {
        userId: user.id,
        name: "Node.js",
        level: "Intermediate"
      },
      {
        userId: user.id,
        name: "SQL",
        level: "Advanced"
      },
      {
        userId: user.id,
        name: "TypeScript",
        level: "Intermediate"
      }
    ]);
    
    // Add experience
    await db.insert(schema.experience).values([
      {
        userId: user.id,
        company: "Tech Solutions Inc.",
        position: "Senior Web Developer",
        location: "New York, NY",
        startDate: "2021",
        endDate: "Present",
        description: "Lead developer for client projects. Managed a team of 4 developers. Implemented CI/CD pipelines."
      },
      {
        userId: user.id,
        company: "Digital Innovations",
        position: "Frontend Developer",
        location: "Boston, MA",
        startDate: "2019",
        endDate: "2021",
        description: "Developed responsive web applications using React. Collaborated with UX designers and backend developers."
      }
    ]);
    
    // Create a sample PDF certificate as base64 (mock data for demo)
    const mockCertificateData = "JVBERi0xLjcKJeLjz9MKNSAwIG9iago8PAovRmlsdGVyIC9GbGF0ZURlY29kZQovTGVuZ3RoIDM4Cj4+CnN0cmVhbQp4nCvkMlAwUDC1NNUzNVMwMDJTCOQqVDBUMDFU0DUzVQjlCgQAoe0FTQAKZW5kc3RyZWFtCmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9NZWRpYUJveCBbMCAwIDU5NS4yOCA4NDEuODldCi9SZXNvdXJjZXMgPDwKL0ZvbnQgPDwKL0YxIDEgMCBSCj4+Cj4+Ci9Db250ZW50cyA1IDAgUgovUGFyZW50IDIgMCBSCj4+CmVuZG9iagozIDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9NZWRpYUJveCBbMCAwIDU5NS4yOCA4NDEuODldCi9SZXNvdXJjZXMgPDwKL0ZvbnQgPDwKL0YxIDEgMCBSCj4+Cj4+Ci9Db250ZW50cyBbNSAwIFJdCi9QYXJlbnQgMiAwIFIKPj4KZW5kb2JqCjEgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovS2lkcyBbMyAwIFIgNCAwIFJdCi9Db3VudCAyCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9UeXBlIC9DYXRhbG9nCi9QYWdlcyAyIDAgUgo+PgplbmRvYmoKNyAwIG9iago8PAovUHJvZHVjZXIgKFBERkt5cmllIFBERktpdC5ORVQpCi9DcmVhdGlvbkRhdGUgKEQ6MjAyMzEyMTYwMDAwMDBaKQo+PgplbmRvYmoKeHJlZgowIDgKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMjc5IDAwMDAwIG4gCjAwMDAwMDAzNTIgMDAwMDAgbiAKMDAwMDAwMDE0MyAwMDAwMCBuIAowMDAwMDAwMDY5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDQxNSAwMDAwMCBuIAowMDAwMDAwNDYwIDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgOAovUm9vdCA2IDAgUgovSW5mbyA3IDAgUgo+PgpzdGFydHhyZWYKNTM3CiUlRU9GCg==";
    
    // Add sample certificate
    await db.insert(schema.certificates).values({
      userId: user.id,
      title: "Web Development Certification",
      fileName: "web_dev_cert.pdf",
      fileType: "application/pdf",
      fileData: mockCertificateData
    });
    
    // Add sample resume
    await db.insert(schema.resumes).values({
      userId: user.id,
      title: "Software Developer Resume",
      data: {
        summary: "Experienced software developer with a focus on web technologies.",
        highlights: ["5+ years of experience", "Led multiple project teams", "Strong communication skills"]
      }
    });
    
    console.log("Database seeded successfully");
  }
  catch (error) {
    console.error("Error seeding database:", error);
  }
}

seed();
