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


  //Controleert of Winter Cupping al bestaat.
  const existingTasting = await tastingRepository.findOne({
  where: { title: "Winter Cupping 2026" },
  relations: { lineupItems: true }
});


if (existingTasting) {
  //Controleert of deze tasting al line-up-items heeft.
  //Koppelt de vier beans als er nog geen line-up-items zijn.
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

  const host = await userRepository.findOneBy({
  email: "member@zetsel.club"
});

if (!host) return;
  const winterCupping = new Tasting(
  "Winter Cupping 2026",
  host,
  "2026-11-28T19:30",
  6
);
  const savedTasting = await tastingRepository.save(winterCupping);

  const beans = await beanRepository.find({
  order: { id: "ASC" },
  take: 4 // number of entities/ beans
});
// map maakt voor elke bean een tasting line up 
const lineupItems = beans.map((bean, index) =>
  new TastingLineupItem(savedTasting, bean, index + 1) // positie bij 1 beginnen
);

await lineupRepository.save(lineupItems);

  const sampleScore = new CuppingScore(
    "Mo (Host)",
    "Geisha",
    9.1,
    "Bergamot and jasmine notes",
    savedTasting
  );
  await scoreRepository.save(sampleScore);

  // Link the first available user as a confirmed attendee
  const [firstUser] = await userRepository.find({
    order: { id: "ASC" },
    take: 1,
  });

  if (firstUser) {
    const attendee = new TastingAttendee(
      firstUser,
      savedTasting,
      AttendeeStatus.CONFIRMED
    );
    await attendeeRepository.save(attendee);
  }

  console.log("Seeded Tastings, CuppingScores, and TastingAttendees");
}