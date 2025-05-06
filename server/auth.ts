import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  try {
    const [hashed, salt] = stored.split(".");
    
    // Validate the parts to avoid Buffer errors
    if (!hashed || !salt) {
      console.error("Invalid password format in database. Expected format: 'hash.salt'");
      return false;
    }
    
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    
    // For MacOS compatibility: if timing-safe equal fails, try direct string comparison
    // as a fallback (only in development mode)
    try {
      return timingSafeEqual(hashedBuf, suppliedBuf);
    } catch (err) {
      console.warn("Warning: timingSafeEqual failed, falling back to string comparison");
      if (process.env.NODE_ENV !== 'production') {
        // This is less secure but helps with local development
        return hashedBuf.toString('hex') === suppliedBuf.toString('hex');
      } else {
        throw err; // In production, propagate the error
      }
    }
  } catch (error) {
    console.error("Password comparison error:", error);
    return false; // Fail securely
  }
}

export function setupAuth(app: Express) {
  // Add a short session secret directly in the code for development
  // In production, this should come from environment variables
  const SESSION_SECRET = process.env.SESSION_SECRET || "certistore-dev-secret-longer-and-more-secure-key-12345";
  
  const sessionSettings: session.SessionOptions = {
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    name: 'certistore.sid', // Custom name to avoid default name
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      sameSite: 'lax',
      path: '/'
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await storage.createUser({
        ...req.body,
        password: await hashPassword(req.body.password),
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/login", (req, res, next) => {
    console.log("Login attempt for username:", req.body.username);
    
    // Enhanced debug logging
    if (!req.body.username || !req.body.password) {
      console.error("Login missing credentials:", {
        username: !!req.body.username,
        password: !!req.body.password
      });
      return res.status(400).json({ message: "Username and password are required" });
    }
    
    passport.authenticate("local", (err: any, user: SelectUser | false, info: any) => {
      if (err) {
        console.error("Login error:", err);
        // Provide more details about database errors for easier debugging
        return res.status(500).json({ 
          message: "Authentication error occurred",
          details: process.env.NODE_ENV !== 'production' ? err.message : undefined
        });
      }
      
      if (!user) {
        console.log("Login failed: Invalid credentials for", req.body.username);
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      req.login(user, (err: any) => {
        if (err) {
          console.error("Session creation error:", err);
          // Enhanced error for session creation
          return res.status(500).json({ 
            message: "Session creation failed", 
            details: process.env.NODE_ENV !== 'production' ? err.message : undefined
          });
        }
        
        console.log("Login successful for user ID:", user.id);
        // Don't expose password hash to frontend
        const userResponse: any = { ...user };
        if (userResponse.password) {
          delete userResponse.password;
        }
        
        res.status(200).json(userResponse);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err: any) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    console.log("GET /api/user - Auth status:", req.isAuthenticated());
    
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      // Don't expose password hash to frontend
      const userResponse: any = { ...req.user };
      if (userResponse && userResponse.password) {
        delete userResponse.password;
      }
      
      res.json(userResponse);
    } catch (error) {
      console.error("Error fetching user data:", error);
      res.status(500).json({ message: "Error fetching user data" });
    }
  });
}
