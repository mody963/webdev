// src/controllers/api/tasting.controller.ts
import type { Request, Response } from "express";
import { Like, In } from "typeorm";
import { AppDataSource } from "../../data-source.js";
import { Tasting, TastingStatus } from "../../models/Tasting.js";
import { TastingAttendee, AttendeeStatus } from "../../models/TastingAttendee.js";
import { User, UserRole } from "../../models/User.js";

import { Bean } from "../../models/Bean.js";
import { TastingLineupItem } from "../../models/TastingLineupItem.js";

import type {
  TastingResponseDto,
  TastingAttendeeResponseDto,
  TastingLineupItemResponseDto,
  CuppingScoreResponseDto,
  BeanResponseDto
} from "../../dtos/tasting.dto.js";

import {
  type CreateTastingDto,
  type UpdateTastingDto,
  validateCreateTasting,
  validateUpdateTasting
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

  // Validate the incoming request body
  const validation = validateCreateTasting(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      errors: validation.errors
    });
  }

  // Use the DTO to define the expected input structure
  const dto: CreateTastingDto = req.body;

  // Retrieve the authenticated user's ID from the JWT
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  // Retrieve the authenticated user as the tasting host
  const host = await userRepository.findOneBy({
    id: userId
  });

  if (!host) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  // Retrieve all selected beans from the database
  const beans = await beanRepository.findBy({
    id: In(dto.beanIds)
  });

  // Ensure that all requested beans exist
  if (beans.length !== dto.beanIds.length) {
    return res.status(400).json({
      message: "One or more beans do not exist"
    });
  }

  // Create a tasting with the authenticated user as host
  const newTasting = new Tasting(
    dto.title.trim(),
    host,
    dto.dateTime,
    dto.capacity
  );

  const savedTasting = await tastingRepository.save(newTasting);

  // Create lineup items in the order specified by the bean IDs
  const lineupItems = dto.beanIds.map((beanId, index) => {
    const bean = beans.find(b => b.id === beanId)!;

    return new TastingLineupItem(
      savedTasting,
      bean,
      index + 1
    );
  });

  // Save the lineup items
  await lineupRepository.save(lineupItems);

  // Reload the tasting with all required relations
  const result = await tastingRepository.findOne({
    where: { id: savedTasting.id },
    relations: {
      host: true,
      scores: {
        attendee: { user: true },
        lineupItem: { bean: true }
      },
      attendees: { user: true },
      lineupItems: { bean: true }
    }
  });

  if (!result) {
    return res.status(500).json({
      message: "Could not retrieve the created tasting"
    });
  }

  // Return a response DTO without exposing sensitive data
  return res.status(201).json(toTastingResponseDto(result));
}
export async function signUpMember(req: Request, res: Response) {
  const tastingId = Number(req.params.id);
    // Validate the tasting ID before querying the database
  if (!Number.isInteger(tastingId) || tastingId <= 0) {
    return res.status(400).json({
      message: "Invalid tasting ID"
    });
    
  }
  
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
  // Only active tastings accept new signups
  if (tasting.status !== TastingStatus.ACTIVE) {
    return res.status(409).json({
      message: "Tasting is not active"
    });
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

export async function cancelSignup(req: Request, res: Response) {
  const tastingId = Number(req.params.id);

  // Validate the tasting ID before querying the database
  if (!Number.isInteger(tastingId) || tastingId <= 0) {
    return res.status(400).json({
      message: "Invalid tasting ID"
    });
  }

  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: { attendees: { user: true } }
  });

  if (!tasting) {
    return res.status(404).json({
      message: "Tasting not found"
    });
  }

  // Find the authenticated member's signup
  const attendee = tasting.attendees?.find(
    a => a.user.id === userId
  );

  if (!attendee) {
    return res.status(404).json({
      message: "Signup not found"
    });
  }

  // Keep existing scores and their relations intact
  const existingScore = await AppDataSource
    .getRepository(CuppingScore)
    .findOneBy({ attendee: { id: attendee.id } });

  if (existingScore) {
    return res.status(409).json({
      message: "Cannot remove a signup with existing scores"
    });
  }

  const wasConfirmed = attendee.status === AttendeeStatus.CONFIRMED;
  // Verwijderen en doorschuiven samen uitvoeren
  await AppDataSource.transaction(async (manager) => {
    const repository = manager.getRepository(TastingAttendee);

    await repository.remove(attendee);

    // Promote the earliest waiting member when a seat becomes free
    if (wasConfirmed) {
      const nextAttendee = await repository.findOne({
        where: {
          tasting: { id: tastingId },
          status: AttendeeStatus.WAITING
        },
        order: {
          signedUpAt: "ASC",
          id: "ASC"
        }
      });

      if (nextAttendee) {
        nextAttendee.status = AttendeeStatus.CONFIRMED;
        await repository.save(nextAttendee);
      }
    }
  });

  res.status(204).send();
}

// PATCH/PUT /api/tastings/:id (Host only)
export async function updateTasting(req: Request, res: Response) {

  const tastingId = Number(req.params.id);
  const userId = req.user?.id;

  // Validate the requested tasting ID
  if (!Number.isInteger(tastingId) || tastingId <= 0) {
    return res.status(400).json({
      message: "Invalid tasting ID"
    });
  }

  // Ensure the request is authenticated
  if (!userId) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  // Validate the incoming update data
  const validation = validateUpdateTasting(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      errors: validation.errors
    });
  }

  const dto: UpdateTastingDto = req.body;

  // Retrieve the tasting and its required relations
  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: {
      host: true,
      lineupItems: true,
      scores: true
    }
  });

  if (!tasting) {
    return res.status(404).json({
      message: "Tasting not found"
    });
  }

  // Only the host can update the lineup
  if (tasting.host.id !== userId) {
    return res.status(403).json({
      message: "Only the host can update the lineup"
    });
  }

  // Only active tastings can be updated
  if (tasting.status !== TastingStatus.ACTIVE) {
    return res.status(409).json({
      message: "Only active tastings can be updated"
    });
  }

  // Prevent changes to a lineup that already has scores
  if ((tasting.scores ?? []).length > 0) {
    return res.status(409).json({
      message: "Cannot update a lineup that already has scores"
    });
  }

  // Retrieve the selected beans
  const beans = await beanRepository.findBy({
    id: In(dto.beanIds)
  });

  // Ensure all requested beans exist
  if (beans.length !== dto.beanIds.length) {
    return res.status(400).json({
      message: "One or more beans do not exist"
    });
  }

  // Replace the lineup within a single database transaction
  const updatedTasting = await AppDataSource.transaction(
    async manager => {

      const transactionLineupRepository =
        manager.getRepository(TastingLineupItem);

      // Remove the existing lineup items
      if (tasting.lineupItems.length > 0) {
        await transactionLineupRepository.remove(
          tasting.lineupItems
        );
      }

      // Create the new lineup in the requested order
      const newLineupItems = dto.beanIds.map((beanId, index) => {
        const bean = beans.find(b => b.id === beanId)!;

        return new TastingLineupItem(
          tasting,
          bean,
          index + 1
        );
      });

      // Save the updated lineup
      await transactionLineupRepository.save(newLineupItems);

      // Retrieve the updated tasting with all required relations
      return manager.getRepository(Tasting).findOne({
        where: { id: tastingId },
        relations: {
          host: true,
          scores: {
            attendee: { user: true },
            lineupItem: { bean: true }
          },
          attendees: { user: true },
          lineupItems: { bean: true }
        }
      });
    }
  );

  if (!updatedTasting) {
    return res.status(500).json({
      message: "Could not retrieve the updated tasting"
    });
  }

  // Return the updated tasting as a response DTO
  return res.json(toTastingResponseDto(updatedTasting));
}
export async function cancelTasting(req: Request, res: Response) {
  const tastingId = Number(req.params.id);
  const user = req.user;

  if (!user) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  if (!Number.isInteger(tastingId) || tastingId <= 0) {
    return res.status(400).json({
      message: "Invalid tasting ID"
    });
  }

  const tasting = await tastingRepository.findOne({
    where: { id: tastingId },
    relations: { host: true }
  });

  if (!tasting) {
    return res.status(404).json({
      message: "Tasting not found"
    });
  }

  // Only the host or committee can cancel a tasting
  if (tasting.host.id !== user.id && user.role !== UserRole.ADMIN) {
    return res.status(403).json({
      message: "Only the host or committee can cancel this tasting"
    });
  }

  // Only active tastings can be cancelled
  if (tasting.status !== TastingStatus.ACTIVE) {
    return res.status(409).json({
      message: "Tasting is not active"
    });
  }

  tasting.status = TastingStatus.CANCELLED;

  await tastingRepository.save(tasting);

  res.status(204).send();
}