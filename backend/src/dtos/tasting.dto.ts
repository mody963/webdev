// De DTO-validatiefunctie controleert dus de invoer
// De controller controleert daarnaast de gegevens in de database en de domeinregels.

import type { UserResponseDto } from "./user.dto.js";
import type { TastingStatus } from "../models/Tasting.js";
import type { AttendeeStatus } from "../models/TastingAttendee.js";

// Defines the required input for creating a tasting
export interface CreateTastingDto {
  title: string;
  dateTime: string;
  capacity: number;
  beanIds: number[];
}

// Defines the input for updating a tasting lineup
export interface UpdateTastingDto {
  beanIds: number[];
}

// Defines the bean information returned by the API
export interface BeanResponseDto {
  id: number;
  name: string;
  roaster: string;
  origin: string;
  roastLevel: string;
  freshnessWindow: number;
}

// Defines a bean and its position within a tasting
export interface TastingLineupItemResponseDto {
  id: number;
  position: number;
  bean: BeanResponseDto;
}

// Defines a bean and its position within a tasting
export interface TastingLineupItemResponseDto {
  id: number;
  position: number;
  bean: BeanResponseDto;
}

// Defines signup information without exposing sensitive user data
export interface TastingAttendeeResponseDto {
  id: number;
  status: AttendeeStatus;
  signedUpAt: string;
  user: UserResponseDto;
}

// Defines a score and its related attendee and lineup item
export interface CuppingScoreResponseDto {
  id: number;
  points: number;
  remark: string;
  attendee: TastingAttendeeResponseDto;
  lineupItem: TastingLineupItemResponseDto;
}

// Defines the complete tasting response returned by the API
export interface TastingResponseDto {
  id: number;
  title: string;
  host: UserResponseDto;
  dateTime: string;
  capacity: number;
  status: TastingStatus;
  attendees: TastingAttendeeResponseDto[];
  scores: CuppingScoreResponseDto[];
  lineupItems: TastingLineupItemResponseDto[];
}

// Validate the incoming data for creating a tasting
export function validateCreateTasting(dto: any): {
  isValid: boolean;
  errors: string[];
} {

  const errors: string[] = [];

  // Ensure the request body is a JSON object
  if (!dto || typeof dto !== "object" || Array.isArray(dto)) {
    return {
      isValid: false,
      errors: ["Request body must be a JSON object"]
    };
  }

  // Validate the tasting title
  if (typeof dto.title !== "string" || !dto.title.trim()) {
    errors.push("Title is required and must be a string");
  }

  // Validate the tasting date and time
  if (
    typeof dto.dateTime !== "string" ||
    Number.isNaN(Date.parse(dto.dateTime))
  ) {
    errors.push("A valid dateTime is required");
  }

  // Validate capacity as an integer between 2 and 12
  if (
    typeof dto.capacity !== "number" ||
    !Number.isInteger(dto.capacity) ||
    dto.capacity < 2 ||
    dto.capacity > 12
  ) {
    errors.push("Capacity must be an integer between 2 and 12");
  }

  // Validate the bean IDs
  if (!Array.isArray(dto.beanIds) || dto.beanIds.length === 0) {
    errors.push("At least one bean ID is required");
  } else {

    // All bean IDs must be positive integers
    if (!dto.beanIds.every((id: number) =>
      Number.isInteger(id) && id > 0
    )) {
      errors.push("Bean IDs must be positive integers");
    }

    // Prevent duplicate beans within the same tasting
    if (new Set(dto.beanIds).size !== dto.beanIds.length) {
      errors.push("Duplicate bean IDs are not allowed");
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
// Validate the incoming data for updating a tasting lineup
export function validateUpdateTasting(dto: any): {
  isValid: boolean;
  errors: string[];
} {

  const errors: string[] = [];

  // Ensure the request body is a JSON object
  if (!dto || typeof dto !== "object" || Array.isArray(dto)) {
    return {
      isValid: false,
      errors: ["Request body must be a JSON object"]
    };
  }

  // Validate the bean IDs
  if (!Array.isArray(dto.beanIds) || dto.beanIds.length === 0) {
    errors.push("At least one bean ID is required");
  } else {

    // All bean IDs must be positive integers
    if (!dto.beanIds.every((id: number) =>
      Number.isInteger(id) && id > 0
    )) {
      errors.push("Bean IDs must be positive integers");
    }

    // Prevent duplicate beans within the same tasting
    if (new Set(dto.beanIds).size !== dto.beanIds.length) {
      errors.push("Duplicate bean IDs are not allowed");
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}