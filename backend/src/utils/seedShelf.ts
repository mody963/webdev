// src/utils/seedshelf.ts
import { AppDataSource } from "../data-source.js";
import { User, UserRole } from "../models/User.js";
import { CoffeeBag } from "../models/CoffeeBag.js";
import { hashPassword } from "./password.js";

export async function seedShelf() {
  const userRepository = AppDataSource.getRepository(User);
  const coffeeBagRepository = AppDataSource.getRepository(CoffeeBag);

  const bagCount = await coffeeBagRepository.count();
  if (bagCount > 0) return;

  const willemPassword = await hashPassword("Password123!");
  const saraPassword = await hashPassword("Password123!");

  const willem = await userRepository.save({
    name: "Willem",
    email: "willem@zetsel.club",
    password_hash: willemPassword,
    role: UserRole.USER,
  });

  const sara = await userRepository.save({
    name: "Sara",
    email: "sara@zetsel.club",
    password_hash: saraPassword,
    role: UserRole.USER,
  });

  const bag1 = new CoffeeBag(
    willem,
    "Geisha",
    "Manhattan Coffee",
    250,
    "Fresh"
  );

  const bag2 = new CoffeeBag(
    sara,
    "Bourbon",
    "Bocca",
    500,
    "Fresh"
  );

  await coffeeBagRepository.save([bag1, bag2]);

  console.log("Seeded Shelf users and coffee bags");
}