// src/controllers/api/tasting.controller.ts
import type { Request, Response } from "express";
import { Like, In } from "typeorm";
import { AppDataSource } from "../../data-source.js";
import { Tasting, TastingStatus } from "../../models/Tasting.js";
import { TastingAttendee, AttendeeStatus } from "../../models/TastingAttendee.js";
import { User } from "../../models/User.js";

import { Bean } from "../../models/Bean.js";
import { TastingLineupItem } from "../../models/TastingLineupItem.js";

import type {
  TastingResponseDto,
  TastingAttendeeResponseDto,
  TastingLineupItemResponseDto,
  CuppingScoreResponseDto,
  BeanResponseDto
} from "../../dtos/tasting.dto.js";

import type { UserResponseDto } from "../../dtos/user.dto.js";
import { CuppingScore } from "../../models/CuppingScore.js";

const tastingRepository = AppDataSource.getRepository(Tasting);
const attendeeRepository = AppDataSource.getRepository(TastingAttendee);
const userRepository = AppDataSource.getRepository(User);
const beanRepository = AppDataSource.getRepository(Bean);
const lineupRepository = AppDataSource.getRepository(TastingLineupItem);

// Map a User entity to a response DTO to exclude sensitive data
function toUserResponseDto(user: User): UserResponseDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

// Map a Bean entity to a response DTO
function toBeanResponseDto(bean: Bean): BeanResponseDto {
  return {
    id: bean.id,
    name: bean.name,
    roaster: bean.roaster,
    origin: bean.origin,
    roastLevel: bean.roastLevel,
    freshnessWindow: bean.freshnessWindow
  };
}

// Map a lineup item including its related bean
function toLineupItemResponseDto(
  item: TastingLineupItem
): TastingLineupItemResponseDto {

  return {
    id: item.id,
    position: item.position,
    bean: toBeanResponseDto(item.bean)
  };
}

// Map an attendee and exclude sensitive user information
function toAttendeeResponseDto(
  attendee: TastingAttendee
): TastingAttendeeResponseDto {

  return {
    id: attendee.id,
    status: attendee.status,
    signedUpAt: attendee.signedUpAt.toISOString(),
    user: toUserResponseDto(attendee.user)
  };
}

// Map a score including its attendee and lineup item
function toCuppingScoreResponseDto(
  score: CuppingScore
): CuppingScoreResponseDto {

  return {
    id: score.id,
    points: score.points,
    remark: score.remark,
    attendee: toAttendeeResponseDto(score.attendee),
    lineupItem: toLineupItemResponseDto(score.lineupItem)
  };
}

// Map a tasting and all related entities to response DTOs
function toTastingResponseDto(
  tasting: Tasting
): TastingResponseDto {

  return {
    id: tasting.id,
    title: tasting.title,
    host: toUserResponseDto(tasting.host),
    dateTime: tasting.dateTime,
    capacity: tasting.capacity,
    status: tasting.status,

    attendees: (tasting.attendees ?? [])
      .map(toAttendeeResponseDto),

    scores: (tasting.scores ?? [])
      .map(toCuppingScoreResponseDto),

    lineupItems: (tasting.lineupItems ?? [])
      .map(toLineupItemResponseDto)
      .sort((a, b) => a.position - b.position)
  };
}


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
      host: true,
      scores: {
        attendee: { user: true },
        lineupItem: { bean: true }
      },
      attendees: { user: true },
      lineupItems: { bean: true },
    },
  });

  // Map all tastings to response DTOs
  const response: TastingResponseDto[] = tastings.map(
    toTastingResponseDto
  );

  return res.json(response);
}

export async function getSingleTasting(req: Request, res: Response) {
  const tastingId = Number(req.params.id);

  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: {
      host: true,
      scores: {
        attendee: { user: true },
        lineupItem: { bean: true }
      },
      attendees: { user: true },
      lineupItems: { bean: true },
    },
  });

  if (!tasting) {
    res.status(404).json({ message: "Tasting not found" });
    return;
  }

  // Return the tasting as a response DTO
  return res.json(toTastingResponseDto(tasting));
}

export async function createTasting(req: Request, res: Response) {
  const { title, dateTime, capacity, beanIds } = req.body;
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
    !Array.isArray(beanIds) || //beanIds daadwerkelijk een array is.
    beanIds.length === 0 || // Er minimaal één bean is opgegeven.
    !beanIds.every(id => Number.isInteger(id) && id > 0) || //Alle ID's positieve gehele getallen zijn.
    new Set(beanIds).size !== beanIds.length || // Dezelfde bean niet meerdere keren voorkomt.
    parsedCapacity < 2 ||
    parsedCapacity > 12
  ) {
    res.status(400).json({
      message: "Invalid tasting data: title, dateTime, beansID, and capacity (2–12) are required.",
    });
    return;
  }

  const beans = await beanRepository.findBy({
    id: In(beanIds) // We controleren hiermee of alle opgegeven beans daadwerkelijk bestaan.
  });

  if (beans.length !== beanIds.length) {
    return res.status(400).json({
      message: "One or more beans do not exist"
    });
  }
  const newTasting = new Tasting(
    title.trim(),
    host,
    dateTime,
    parsedCapacity
  );

  const savedTasting = await tastingRepository.save(newTasting);
  const lineupItems = beanIds.map((beanId: number, index: number) => {
    const bean = beans.find(b => b.id === beanId)!;

    return new TastingLineupItem(
      savedTasting,
      bean,
      index + 1
    );
  });

  await lineupRepository.save(lineupItems);
  const result = await tastingRepository.findOne({
    where: { id: savedTasting.id },
    relations: {
      lineupItems: { bean: true }
    }
  });

  res.status(201).json(result);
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