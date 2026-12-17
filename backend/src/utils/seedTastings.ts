import { AppDataSource } from "../data-source.js";
import { Tasting } from "../models/Tasting.js";
import { CuppingScore } from "../models/CuppingScore.js";
import { TastingAttendee, AttendeeStatus } from "../models/TastingAttendee.js";
import { User } from "../models/User.js";
import { Bean } from "../models/Bean.js";
import { TastingLineupItem } from "../models/TastingLineupItem.js";

export async function seedTastings() {
  const tastingRepository = AppDataSource.getRepository(Tasting);
  const scoreRepository = AppDataSource.getRepository(CuppingScore);
  const attendeeRepository = AppDataSource.getRepository(TastingAttendee);
  const userRepository = AppDataSource.getRepository(User);
  const beanRepository = AppDataSource.getRepository(Bean);
  const lineupRepository = AppDataSource.getRepository(TastingLineupItem);

  // Controleert of Winter Cupping al bestaat.
  const existingTasting = await tastingRepository.findOne({
    where: { title: "Winter Cupping 2026" },
    relations: { lineupItems: true }
  });

  if (existingTasting) {

    // Voeg een line-up toe als deze nog ontbreekt.
    if (existingTasting.lineupItems.length === 0) {
      const beans = await beanRepository.find({
        order: { id: "ASC" },
        take: 4
      });

      const lineupItems = beans.map((bean, index) =>
        new TastingLineupItem(existingTasting, bean, index + 1)
      );

      await lineupRepository.save(lineupItems);
    }

    return;
  }

  // 1. Host ophalen.
  const host = await userRepository.findOneBy({
    email: "member@zetsel.club"
  });

  if (!host) return;

  // 2. Tasting aanmaken.
  const winterCupping = new Tasting(
    "Winter Cupping 2026",
    host,
    "2026-11-28T19:30",
    6
  );

  const savedTasting = await tastingRepository.save(winterCupping);

  // 3. Beans ophalen.
  const beans = await beanRepository.find({
    order: { id: "ASC" },
    take: 4
  });

  // 4. Line-up aanmaken.
  const lineupItems = beans.map((bean, index) =>
    new TastingLineupItem(savedTasting, bean, index + 1)
  );

  await lineupRepository.save(lineupItems);

  // 5. Host als confirmed attendee toevoegen.
  const attendee = new TastingAttendee(
    host,
    savedTasting,
    AttendeeStatus.CONFIRMED
  );

  const savedAttendee = await attendeeRepository.save(attendee);

  // 6. Geisha ophalen uit de line-up.
  const geishaItem = lineupItems.find(
    item => item.bean.name === "Geisha"
  );

  // 7. Voorbeeldscore aanmaken.
  if (geishaItem) {
    const sampleScore = new CuppingScore(
      savedAttendee,
      geishaItem,
      9.1,
      "Bergamot and jasmine notes",
      savedTasting
    );

    await scoreRepository.save(sampleScore);
  }
}