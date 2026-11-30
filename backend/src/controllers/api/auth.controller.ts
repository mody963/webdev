import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import { hashPassword, comparePasswords } from "../../utils/password.js";

const userRepository = AppDataSource.getRepository(User);

export async function createNewUser(req: Request, res: Response) {
  const { name, email, password } = req.body;

  // Basic input validation
  if (!name?.trim() || !email?.trim() || !password) {
    res.status(400).json({ message: "Name, email, and password are required" });
    return;
  }

  // Normalize email to prevent case-sensitive duplicate accounts
  const normalizedEmail = String(email).trim().toLowerCase();

  // Check if a user with this email already exists
  const existingUser = await userRepository.findOneBy({ email: normalizedEmail });
  if (existingUser) {
    res.status(409).json({ message: "Email is already registered" });
    return;
  }

  // Hash the plaintext password with a unique random salt before storing
  const hashedPassword = await hashPassword(password);

  // Create and save the new user with the default 'user' role
  const newUser = new User(
    name.trim(),
    normalizedEmail,
    hashedPassword,
    "user"
  );

  const savedUser = await userRepository.save(newUser);

  // Respond with 201 Created and omit password_hash for security
  res.status(201).json({
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role,
  });
}

export async function loginUser(req: Request, res: Response) {
  const { email, password } = req.body;

  // Ensure both credentials were provided
  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  // Look up the user by normalized email
  const user = await userRepository.findOneBy({
    email: String(email).trim().toLowerCase(),
  });

  // Return a generic 401 message so attackers cannot tell if the email exists
  if (!user) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  // Verify the entered password against the stored salted hash
  const passwordsMatch = await comparePasswords(password, user.password_hash);

  if (!passwordsMatch) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  // Sign a JWT containing non-sensitive user identity & role (valid for 1 hour)
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    "my_temporary_secret_123", // Temporary hardcoded secret (move to .env in Lesson 7)
    { expiresIn: "1h" }
  );

  // Return the token alongside public user profile data (never include password_hash)
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}