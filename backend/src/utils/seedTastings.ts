import { AppDataSource } from "../data-source.js";
import { Tasting } from "../models/Tasting.js";
import { CuppingScore } from "../models/CuppingScore.js";
import { TastingAttendee, AttendeeStatus } from "../models/TastingAttendee.js";
import { User } from "../models/User.js";

export async function seedTastings() {
  const tastingRepository = AppDataSource.getRepository(Tasting);
  const scoreRepository = AppDataSource.getRepository(CuppingScore);
  const attendeeRepository = AppDataSource.getRepository(TastingAttendee);
  const userRepository = AppDataSource.getRepository(User);

  const count = await tastingRepository.count();
  if (count > 0) return;

  const host = await userRepository.findOneBy({
  email: "member@zetsel.club"
});

if (!host) return;
  const winterCupping = new Tasting(
    "Winter Cupping 2026",
    host,
    "2026-11-28T19:30",
    6,
    "Geisha, Worka, Chelbesa, Finca Betulia"
  );
  const savedTasting = await tastingRepository.save(winterCupping);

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