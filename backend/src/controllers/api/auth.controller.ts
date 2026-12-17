import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../../data-source.js";
import { User, UserRole } from "../../models/User.js";import { hashPassword, comparePasswords } from "../../utils/password.js";

import {
    type CreateUserDto,
    type LoginUserDto,
    type UserResponseDto,
    validateCreateUser,
    validateLoginUser
} from "../../dtos/user.dto.js";

const userRepository = AppDataSource.getRepository(User);

export async function createNewUser(req: Request, res: Response) {

  // Validate the incoming request body
  const validation = validateCreateUser(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      errors: validation.errors
    });
  }

  // Use the DTO to define the expected input structure
  const dto: CreateUserDto = req.body;

  // Normalize email to prevent case-sensitive duplicate accounts
  const normalizedEmail = dto.email.trim().toLowerCase();

  // Check if a user with this email already exists
  const existingUser = await userRepository.findOneBy({
    email: normalizedEmail
  });

  if (existingUser) {
    return res.status(409).json({
      message: "Email is already registered"
    });
  }

  // Hash the plaintext password with a unique random salt before storing
  const hashedPassword = await hashPassword(dto.password);

  // Create and save the new user with the default 'user' role
  const newUser = new User(
    dto.name.trim(),
    normalizedEmail,
    hashedPassword,
    UserRole.USER
  );

  const savedUser = await userRepository.save(newUser);

  // Map the saved entity to a response DTO to exclude sensitive data
  const response: UserResponseDto = {
    id: savedUser.id,
    name: savedUser.name,
    email: savedUser.email,
    role: savedUser.role
  };

  // Respond with 201 Created without exposing the password hash
  return res.status(201).json(response);
}

export async function loginUser(req: Request, res: Response) {

  // Validate the incoming login credentials
  const validation = validateLoginUser(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      errors: validation.errors
    });
  }

  // Use the DTO to define the expected login structure
  const dto: LoginUserDto = req.body;

  // Look up the user by normalized email
  const user = await userRepository.findOneBy({
    email: dto.email.trim().toLowerCase()
  });

  // Return a generic 401 message to avoid revealing whether the email exists
  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password"
    });
  }

  // Verify the entered password against the stored salted hash
  const passwordsMatch = await comparePasswords(
    dto.password,
    user.password_hash
  );

  if (!passwordsMatch) {
    return res.status(401).json({
      message: "Invalid email or password"
    });
  }

  // Sign a JWT containing non-sensitive user identity and role (valid for 1 hour)
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    process.env.JWT_SECRET as string,
    { expiresIn: "1h" }
  );

  // Map the user entity to a response DTO to exclude sensitive data
  const userResponse: UserResponseDto = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  // Return the JWT alongside public user profile data
  return res.json({
    token,
    user: userResponse
  });
}