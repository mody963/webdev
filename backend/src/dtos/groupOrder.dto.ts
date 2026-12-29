import type { GroupOrderStatus } from "../models/GroupOrder.js";
import type { UserResponseDto } from "./user.dto.js";

export interface CreateGroupOrderDto {
    beanId: number;
    minimumGrams: number;
    closingDate: string;
}

export interface GroupOrderShareDto {
    grams: number;
}


export interface BeanResponseDto {
    id: number;
    name: string;
    roaster: string; 
    origin: string;
    roastLevel: string;
    freshnessWindow: number;
} 

 

export type GroupOrderUserDto = Pick<UserResponseDto, "id" | "name">;

 
export interface GroupOrderShareResponseDto {
    id: number;
    grams: number;
    member: GroupOrderUserDto;
}

// v
export interface GroupOrderResponseDto {
    id: number;
    bean: BeanResponseDto;
    starter: GroupOrderUserDto;
    minimumGrams: number;
    closingDate: string;
    status: GroupOrderStatus;
    shares: GroupOrderShareResponseDto[];
}

// controleren of de reqbody object is
function isBody(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

// controleren of t we positief of geheleel is
function isPositiveInteger(value: unknown) {
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
export function validateCreateGroupOrder(dto: unknown): 
    {isValid: boolean; errors: string[];} 
{
    const errors: string[] = [];

    if (!isBody(dto)) {return {isValid: false, errors: ["Request body must be a JSON object"]}; }  


    if (!isPositiveInteger(dto.beanId)){errors.push("Invalid bean ID");}

    if (!isPositiveInteger(dto.minimumGrams)) { errors.push("Invalid minimum grams");}

    const closingDate = dto.closingDate;

    // controleren of de datum juiste is 
    if (typeof closingDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(closingDate)) {
        errors.push("Closing date must be in YYYY-MM-DD format");
    } else {
        const date = new Date(closingDate);

        // kijken datum niet in verleden
        if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== closingDate) {
            errors.push("Invalid closing date");
        } else if (closingDate <= new Date().toISOString().slice(0, 10)) {
            errors.push("Closing date must be in the future");
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

export function validateGroupOrderShare(dto: unknown): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (!isBody(dto)) {return {isValid: false, errors: ["Request body must be a JSON object"]};}
    // controleren of het aantal gram kan
    if (!isPositiveInteger(dto.grams)) { errors.push("Invalid grams");}

    return {
        isValid: errors.length === 0,
        errors};
}