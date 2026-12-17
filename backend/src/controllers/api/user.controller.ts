import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";
import {
  type UserResponseDto,
  type UpdateUserDto,
  validateUpdateUser
} from "../../dtos/user.dto.js";

const userRepository = AppDataSource.getRepository(User);

// Map a User entity to a response DTO to exclude sensitive data
function toUserResponseDto(user: User): UserResponseDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

// GET /api/users (Admin only - enforced by requireAdmin middleware)
export async function getAllUsers(req: Request, res: Response) {

  // Retrieve users without selecting sensitive password hashes
  const users = await userRepository.find({
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });

  // Map all users to response DTOs
  const response: UserResponseDto[] = users.map(toUserResponseDto);

  return res.json(response);
}

// GET /api/users/:id (Admin or the user themselves)
export async function getUserById(req: Request, res: Response) {

  const targetId = Number(req.params.id);

  // Validate the requested user ID
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return res.status(400).json({
      message: "Invalid user ID"
    });
  }

  // Only admins or the account owner can access the user profile
  if (req.user?.role !== "admin" && req.user?.id !== targetId) {
    return res.status(403).json({
      message: "Access denied"
    });
  }

  // Retrieve the user without sensitive password information
  const user = await userRepository.findOne({
    where: { id: targetId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  // Return the user as a response DTO
  return res.json(toUserResponseDto(user));
}

// PUT /api/users/:id (Admin or the user themselves)
export async function updateUser(req: Request, res: Response) {

  const targetId = Number(req.params.id);

  // Validate the requested user ID
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return res.status(400).json({
      message: "Invalid user ID"
    });
  }

  // Only admins or the account owner can update the user profile
  if (req.user?.role !== "admin" && req.user?.id !== targetId) {
    return res.status(403).json({
      message: "Access denied"
    });
  }

  // Validate the incoming update data
  const validation = validateUpdateUser(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      errors: validation.errors
    });
  }

  const dto: UpdateUserDto = req.body;

  // Retrieve the existing user
  const user = await userRepository.findOneBy({
    id: targetId
  });

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  // Update the name only if provided
  if (dto.name !== undefined) {
    user.name = dto.name.trim();
  }

  // Normalize and check the new email before updating
  //Omdat de eigenschappen in UpdateUserDto optioneel zijn: Een gebruiker hoeft dus niet beide eigenschappen tegelijkertijd aan te passen.
  if (dto.email !== undefined) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const existingUser = await userRepository.findOneBy({
      email: normalizedEmail
    });

    if (existingUser && existingUser.id !== targetId) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    user.email = normalizedEmail;
  }

  // Save the updated user
  const updatedUser = await userRepository.save(user);

  // Return the updated user without sensitive data
  return res.json(toUserResponseDto(updatedUser));
}

// DELETE /api/users/:id (Admin or the user themselves)
export async function deleteUser(req: Request, res: Response) {

  const targetId = Number(req.params.id);

  // Validate the requested user ID
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return res.status(400).json({
      message: "Invalid user ID"
    });
  }

  // Ensure the request is authenticated
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  // Only admins or the account owner can delete the user
  if (req.user.role !== "admin" && req.user.id !== targetId) {
    return res.status(403).json({
      message: "Access denied"
    });
  }

  // Check if the user exists
  const user = await userRepository.findOneBy({
    id: targetId
  });

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  // Delete the user from the database
  await userRepository.remove(user);

  // Respond with 204 No Content after successful deletion
  return res.status(204).send();
}