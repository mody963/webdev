// src/controllers/api/tasting.controller.ts
import type { Request, Response } from "express";
import { Like } from "typeorm";
import { AppDataSource } from "../../data-source.js";
import { Tasting, TastingStatus } from "../../models/Tasting.js";
import { TastingAttendee, AttendeeStatus } from "../../models/TastingAttendee.js";
import { User } from "../../models/User.js";

const tastingRepository = AppDataSource.getRepository(Tasting);
const attendeeRepository = AppDataSource.getRepository(TastingAttendee);
const userRepository = AppDataSource.getRepository(User);

export async function getAllTastings(req: Request, res: Response) {
  const filters: any = {};

  if (req.query.status) {
    const requestedStatus = String(req.query.status) as TastingStatus;
    if (!Object.values(TastingStatus).includes(requestedStatus)) {
      res.status(400).json({
        message: `Invalid status. Allowed values: ${Object.values(TastingStatus).join(", ")}`,
      });
      return;
    }
    filters.status = requestedStatus;
  }
  if (req.query.title) {
    filters.title = Like(`%${String(req.query.title)}%`);
  }

  const tastings = await tastingRepository.find({
    where: filters,
    relations: {
    scores: true,
    attendees: { user: true },
  },
  });

  res.json(tastings);
}

export async function getSingleTasting(req: Request, res: Response) {
  const tastingId = Number(req.params.id);

  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: {
    scores: true,
    attendees: { user: true },
  },
  });

  if (!tasting) {
    res.status(404).json({ message: "Tasting not found" });
    return;
  }

  res.json(tasting);
}

export async function createTasting(req: Request, res: Response) {
  const { title, dateTime, capacity, lineup } = req.body;
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  const host = await userRepository.findOneBy({
    id: userId
  });

  if (!host) {
    return res.status(404).json({
      message: "User not found"
    });
  }
  const parsedCapacity = Number(capacity);

  if (
    !title?.trim() ||
    !dateTime ||
    !lineup?.trim() ||
    !Number.isFinite(parsedCapacity) ||
    parsedCapacity < 2 ||
    parsedCapacity > 12
  ) {
    res.status(400).json({
      message: "Invalid tasting data: title, host, dateTime, lineup, and capacity (2–12) are required.",
    });
    return;
  }

  const newTasting = new Tasting(
    title.trim(),
    host,
    dateTime,
    parsedCapacity,
    lineup.trim()
  );

  const savedTasting = await tastingRepository.save(newTasting);
  res.status(201).json(savedTasting);
}

export async function signUpMember(req: Request, res: Response) {
  const tastingId = Number(req.params.id);
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: { attendees: { user: true } },
  });
  if (!tasting) {
    return res.status(404).json({ message: "Tasting not found" });
  }

  const user = await userRepository.findOneBy({ id: userId });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const attendees = tasting.attendees ?? [];
  const alreadySignedUp = attendees.some((a) => a.user?.id === user.id);
  if (alreadySignedUp) {
    return res.status(400).json({ message: "Member is already signed up for this tasting" });
  }

  const confirmedCount = attendees.filter(
    (a) => a.status === AttendeeStatus.CONFIRMED
  ).length;

  const status =
    confirmedCount < tasting.capacity
      ? AttendeeStatus.CONFIRMED
      : AttendeeStatus.WAITING;

  const newAttendee = new TastingAttendee(user, tasting, status);
  await attendeeRepository.save(newAttendee);

  res.status(201).json({
    message: status === AttendeeStatus.CONFIRMED ? "Seat confirmed" : "Added to waiting list",
    status,
  });
}