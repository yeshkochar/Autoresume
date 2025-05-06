import { db } from "@db";
import { 
  users, 
  certificates, 
  education, 
  skills, 
  experience, 
  resumes,
  InsertUser,
  InsertCertificate,
  InsertEducation,
  InsertSkill,
  InsertExperience,
  InsertResume
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "@db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<any>;
  getUserByUsername(username: string): Promise<any>;
  createUser(data: InsertUser): Promise<any>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<any>;
  
  // Certificate methods
  getCertificate(id: number): Promise<any>;
  getUserCertificates(userId: number): Promise<any[]>;
  addCertificate(data: InsertCertificate): Promise<any>;
  deleteCertificate(id: number): Promise<void>;
  
  // Education methods
  getEducation(id: number): Promise<any>;
  getUserEducation(userId: number): Promise<any[]>;
  addEducation(data: InsertEducation): Promise<any>;
  updateEducation(id: number, data: Partial<InsertEducation>): Promise<any>;
  deleteEducation(id: number): Promise<void>;
  
  // Skill methods
  getSkill(id: number): Promise<any>;
  getUserSkills(userId: number): Promise<any[]>;
  addSkill(data: InsertSkill): Promise<any>;
  deleteSkill(id: number): Promise<void>;
  
  // Experience methods
  getExperience(id: number): Promise<any>;
  getUserExperience(userId: number): Promise<any[]>;
  addExperience(data: InsertExperience): Promise<any>;
  updateExperience(id: number, data: Partial<InsertExperience>): Promise<any>;
  deleteExperience(id: number): Promise<void>;
  
  // Resume methods
  getResume(id: number): Promise<any>;
  getUserResumes(userId: number): Promise<any[]>;
  addResume(data: InsertResume): Promise<any>;
  deleteResume(id: number): Promise<void>;
  
  sessionStore: session.SessionStore;
}

class PostgresStorage implements IStorage {
  sessionStore: session.SessionStore;
  
  constructor() {
    // Create connect-pg-simple session store
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true,
      tableName: 'user_sessions',
      pruneSessionInterval: 60 * 15, // Prune expired sessions every 15 minutes
      errorLog: console.error.bind(console) // Log errors to console
    });
    
    console.log('PostgreSQL session store initialized');
  }
  
  // User methods
  async getUser(id: number) {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0] || null;
  }
  
  async getUserByUsername(username: string) {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0] || null;
  }
  
  async createUser(data: InsertUser) {
    const result = await db.insert(users).values(data).returning();
    return result[0];
  }
  
  async updateUser(id: number, data: Partial<InsertUser>) {
    const result = await db.update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }
  
  // Certificate methods
  async getCertificate(id: number) {
    const result = await db.select().from(certificates).where(eq(certificates.id, id));
    return result[0] || null;
  }
  
  async getUserCertificates(userId: number) {
    return await db.select().from(certificates).where(eq(certificates.userId, userId));
  }
  
  async addCertificate(data: InsertCertificate) {
    const result = await db.insert(certificates).values(data).returning();
    return result[0];
  }
  
  async deleteCertificate(id: number) {
    await db.delete(certificates).where(eq(certificates.id, id));
  }
  
  // Education methods
  async getEducation(id: number) {
    const result = await db.select().from(education).where(eq(education.id, id));
    return result[0] || null;
  }
  
  async getUserEducation(userId: number) {
    return await db.select().from(education).where(eq(education.userId, userId));
  }
  
  async addEducation(data: InsertEducation) {
    const result = await db.insert(education).values(data).returning();
    return result[0];
  }
  
  async updateEducation(id: number, data: Partial<InsertEducation>) {
    const result = await db.update(education)
      .set(data)
      .where(eq(education.id, id))
      .returning();
    return result[0];
  }
  
  async deleteEducation(id: number) {
    await db.delete(education).where(eq(education.id, id));
  }
  
  // Skill methods
  async getSkill(id: number) {
    const result = await db.select().from(skills).where(eq(skills.id, id));
    return result[0] || null;
  }
  
  async getUserSkills(userId: number) {
    return await db.select().from(skills).where(eq(skills.userId, userId));
  }
  
  async addSkill(data: InsertSkill) {
    const result = await db.insert(skills).values(data).returning();
    return result[0];
  }
  
  async deleteSkill(id: number) {
    await db.delete(skills).where(eq(skills.id, id));
  }
  
  // Experience methods
  async getExperience(id: number) {
    const result = await db.select().from(experience).where(eq(experience.id, id));
    return result[0] || null;
  }
  
  async getUserExperience(userId: number) {
    return await db.select().from(experience).where(eq(experience.userId, userId));
  }
  
  async addExperience(data: InsertExperience) {
    const result = await db.insert(experience).values(data).returning();
    return result[0];
  }
  
  async updateExperience(id: number, data: Partial<InsertExperience>) {
    const result = await db.update(experience)
      .set(data)
      .where(eq(experience.id, id))
      .returning();
    return result[0];
  }
  
  async deleteExperience(id: number) {
    await db.delete(experience).where(eq(experience.id, id));
  }
  
  // Resume methods
  async getResume(id: number) {
    const result = await db.select().from(resumes).where(eq(resumes.id, id));
    return result[0] || null;
  }
  
  async getUserResumes(userId: number) {
    return await db.select().from(resumes).where(eq(resumes.userId, userId));
  }
  
  async addResume(data: InsertResume) {
    const result = await db.insert(resumes).values(data).returning();
    return result[0];
  }
  
  async deleteResume(id: number) {
    await db.delete(resumes).where(eq(resumes.id, id));
  }
}

export const storage = new PostgresStorage();
