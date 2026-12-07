import { AppDataSource } from "../data-source.js";
import { User, UserRole } from "../models/User.js";
import { hashPassword } from "./password.js";


// Add this function to src/utils/seed.ts
export async function seedUsers() {
  const userRepository = AppDataSource.getRepository(User);

  // 1. Seed an Admin account for testing role-based routes
  const adminEmail = "admin@zetsel.club";
  const existingAdmin = await userRepository.findOneBy({ email: adminEmail });
  if (!existingAdmin) {
    const adminHash = await hashPassword("admin123");
    const admin = userRepository.create({
      name: "Club Admin",
      email: adminEmail,
      password_hash: adminHash,
      role: UserRole.ADMIN,
    });
    await userRepository.save(admin);
    console.log("Seeded admin user (admin@zetsel.club)");
  }

  // 2. Seed a regular club member account
  const memberEmail = "member@zetsel.club";
  const existingMember = await userRepository.findOneBy({ email: memberEmail });
  if (!existingMember) {
    const memberHash = await hashPassword("member123");
    const regularMember = userRepository.create({
      name: "Club Member",
      email: memberEmail,
      password_hash: memberHash,
      role: UserRole.USER,
    });
    await userRepository.save(regularMember);
    console.log("Seeded regular member (member@zetsel.club)");
  }
}