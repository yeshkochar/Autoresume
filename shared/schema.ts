import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name"),
  email: text("email"),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileData: text("file_data").notNull(), // Base64 encoded file data
  uploadDate: timestamp("upload_date").defaultNow().notNull()
});

export const education = pgTable("education", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  institution: text("institution").notNull(),
  degree: text("degree").notNull(),
  fieldOfStudy: text("field_of_study"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  description: text("description")
});

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  level: text("level")
});

export const experience = pgTable("experience", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  company: text("company").notNull(),
  position: text("position").notNull(),
  location: text("location"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  description: text("description")
});

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  data: jsonb("data").notNull(), // Stores resume data
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  certificates: many(certificates),
  education: many(education),
  skills: many(skills),
  experience: many(experience),
  resumes: many(resumes)
}));

export const certificatesRelations = relations(certificates, ({ one }) => ({
  user: one(users, { fields: [certificates.userId], references: [users.id] })
}));

export const educationRelations = relations(education, ({ one }) => ({
  user: one(users, { fields: [education.userId], references: [users.id] })
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  user: one(users, { fields: [skills.userId], references: [users.id] })
}));

export const experienceRelations = relations(experience, ({ one }) => ({
  user: one(users, { fields: [experience.userId], references: [users.id] })
}));

export const resumesRelations = relations(resumes, ({ one }) => ({
  user: one(users, { fields: [resumes.userId], references: [users.id] })
}));

// Validation Schemas
export const insertUserSchema = createInsertSchema(users, {
  username: (schema) => schema.min(3, "Username must be at least 3 characters"),
  password: (schema) => schema.min(6, "Password must be at least 6 characters"),
  email: (schema) => schema.email("Please provide a valid email").optional()
}).omit({ id: true, createdAt: true });

export const insertCertificateSchema = createInsertSchema(certificates, {
  title: (schema) => schema.min(2, "Title must be at least 2 characters")
}).omit({ id: true, uploadDate: true });

export const insertEducationSchema = createInsertSchema(education, {
  institution: (schema) => schema.min(2, "Institution name must be at least 2 characters"),
  degree: (schema) => schema.min(2, "Degree must be at least 2 characters")
}).omit({ id: true });

export const insertSkillSchema = createInsertSchema(skills, {
  name: (schema) => schema.min(2, "Skill name must be at least 2 characters")
}).omit({ id: true });

export const insertExperienceSchema = createInsertSchema(experience, {
  company: (schema) => schema.min(2, "Company name must be at least 2 characters"),
  position: (schema) => schema.min(2, "Position must be at least 2 characters")
}).omit({ id: true });

export const insertResumeSchema = createInsertSchema(resumes, {
  title: (schema) => schema.min(2, "Title must be at least 2 characters")
}).omit({ id: true, createdAt: true, updatedAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificates.$inferSelect;

export type InsertEducation = z.infer<typeof insertEducationSchema>;
export type Education = typeof education.$inferSelect;

export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skills.$inferSelect;

export type InsertExperience = z.infer<typeof insertExperienceSchema>;
export type Experience = typeof experience.$inferSelect;

export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;
