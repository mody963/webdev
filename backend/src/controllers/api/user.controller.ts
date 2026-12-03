import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { User } from "../../models/User.js";

const userRepository = AppDataSource.getRepository(User);

// GET /api/users (Admin only - enforced by requireAdmin middleware)
export async function getAllUsers(req: Request, res: Response) {
  const users = await userRepository.find({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  res.json(
    users.map(({ id, name, email, role }) => ({
      id,
      name,
      email,
      role,
    }))
  );
}

// GET /api/users/:id (Admin or the user themselves)
export async function getUserById(req: Request, res: Response) {
  const targetId = Number(req.params.id);

  if (req.user?.role !== "admin" && req.user?.id !== targetId) {
    return res.status(403).json({ message: "Access denied" });
  }

  const user = await userRepository.findOne({
    where: { id: targetId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
}

// PUT /api/users/:id (Admin or the user themselves)
export async function updateUser(req: Request, res: Response) {
  const targetId = Number(req.params.id);

  if (req.user?.role !== "admin" && req.user?.id !== targetId) {
    return res.status(403).json({ message: "Access denied" });
  }

  const user = await userRepository.findOneBy({ id: targetId });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, email } = req.body;
  if (name?.trim()) user.name = name.trim();
  if (email?.trim()) user.email = String(email).trim().toLowerCase();

  const updated = await userRepository.save(user);

  res.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
  });
}