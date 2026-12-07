import { AppDataSource } from "../data-source.js";
import { Bean } from "../models/Bean.js";

export async function seedBeans() {
  const beanRepository = AppDataSource.getRepository(Bean);

  const count = await beanRepository.count();
  if (count > 0) return;

  const beans = [
    new Bean("Geisha", "Sample Roaster", "Panama", "Light", 4),
    new Bean("Worka", "Sample Roaster", "Ethiopia", "Light", 5),
    new Bean("Chelbesa", "Sample Roaster", "Ethiopia", "Medium", 4),
    new Bean("Finca Betulia", "Sample Roaster", "Colombia", "Medium", 6)
  ];

  await beanRepository.save(beans);

  console.log("Seeded Beans");
}