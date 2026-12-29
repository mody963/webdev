import type { UserResponseDto } from "./user.dto.js";

export interface CoffeeBagResponseDto {
    id: number;
    bean: string;
    roaster: string;
    grams: number;
    bagFreshness: string;
    finished: boolean;
    owner?: UserResponseDto | undefined;
}

export interface CreateTransferRequestDto {
    bagId: number;
    recipientId: number;
}

export interface TransferRequestResponseDto {
    id: number;
    bag: CoffeeBagResponseDto;
    sender: UserResponseDto;
    recipient: UserResponseDto;
}

export interface CreateCoffeeBagDto {
    bean: string;
    roaster: string;
    grams: number;
    bagFreshness: string;
}

export interface UpdateCoffeeBagDto {
    finished?: boolean;
}

export function validateCreateTransferRequest(dto: any): { isValid: boolean; errors: string[];} 
{
    const errors: string[] = [];

    if (!Number.isInteger(dto?.bagId) || dto.bagId <= 0) {
        errors.push("Bag ID must be a positive integer");
    }

    if (!Number.isInteger(dto?.recipientId) || dto.recipientId <= 0) {
        errors.push("Recipient ID must be a positive integer");
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

export function validateCreateCoffeeBag(dto: any): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (!dto?.bean || typeof dto.bean !== "string") {
        errors.push("Bean is required and must be a string");
    }

    if (!dto?.roaster || typeof dto.roaster !== "string") {
        errors.push("Roaster is required and must be a string");
    }

    if (!Number.isInteger(dto?.grams) || dto.grams <= 0) {
        errors.push("Grams must be a positive integer");
    }

    if (!dto?.bagFreshness || typeof dto.bagFreshness !== "string") {
        errors.push("Bag freshness is required and must be a string");
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

export function validateUpdateCoffeeBag(dto: any): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (
        dto?.finished !== undefined &&
        typeof dto.finished !== "boolean"
    ) {
        errors.push("Finished must be a boolean");
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}