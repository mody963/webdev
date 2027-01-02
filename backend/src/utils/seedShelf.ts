// src/utils/seedshelf.ts
import { AppDataSource } from "../data-source.js";
import { User, UserRole } from "../models/User.js";
import { CoffeeBag } from "../models/CoffeeBag.js";
import { Bean } from "../models/Bean.js";
import { hashPassword } from "./password.js";

export async function seedShelf() {
  const userRepository = AppDataSource.getRepository(User);
  const coffeeBagRepository = AppDataSource.getRepository(CoffeeBag);
  const beanRepository = AppDataSource.getRepository(Bean);

  const bagCount = await coffeeBagRepository.count();
  if (bagCount > 0) return;

  const geisha = await beanRepository.findOneBy({
    name: "Geisha",
    roaster: "Sample Roaster"
  });

  const worka = await beanRepository.findOneBy({
    name: "Worka",
    roaster: "Sample Roaster"
  });

  if (!geisha || !worka) {
    throw new Error("Required beans not found");
  }

  let willem = await userRepository.findOneBy({
    email: "willem@zetsel.club"
  });

  if (!willem) {
    const willemPassword = await hashPassword("Password123!");

    willem = await userRepository.save({
      name: "Willem",
      email: "willem@zetsel.club",
      password_hash: willemPassword,
      role: UserRole.USER,
    });
  }

  let sara = await userRepository.findOneBy({
    email: "sara@zetsel.club"
  });

  if (!sara) {
    const saraPassword = await hashPassword("Password123!");

    sara = await userRepository.save({
      name: "Sara",
      email: "sara@zetsel.club",
      password_hash: saraPassword,
      role: UserRole.USER,
    });
  }

  const dayOfArrival = new Date().toISOString().slice(0, 10);

  const bag1 = new CoffeeBag(
      willem,
      geisha,
      250,
      dayOfArrival
  );

  const bag2 = new CoffeeBag(
      sara,
      worka,
      500,
      dayOfArrival
  );

  await coffeeBagRepository.save([bag1, bag2]);

  console.log("Seeded Shelf users and coffee bags");
}