import type { UserResponseDto } from "./user.dto.js";

export interface CoffeeBagResponseDto {
    id: number;
    beanId: number;
    bean: string;
    roaster: string;
    grams: number;
    dayOfArrival: string;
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
    beanId: number;
    grams: number;
    dayOfArrival: string;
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

    if (!Number.isInteger(dto?.beanId) || dto.beanId <= 0) {
        errors.push("Bean ID must be a positive integer");
    }

    if (!Number.isInteger(dto?.grams) || dto.grams <= 0) {
        errors.push("Grams must be a positive integer");
    }

    if (
        typeof dto?.dayOfArrival !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dto.dayOfArrival)
    ) {
        errors.push("Day of arrival must have the format YYYY-MM-DD");
    } else {
        const date = new Date(dto.dayOfArrival);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dto.dayOfArrival
        ) {
            errors.push("Day of arrival must be a valid date");
        }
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

    if (!dto || typeof dto !== "object" || Array.isArray(dto)) {
        return {
            isValid: false,
            errors: ["Request body must be a JSON object"]
        };
    }

    if (
        dto.finished !== undefined &&
        typeof dto.finished !== "boolean"
    ) {
        errors.push("Finished must be a boolean");
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}