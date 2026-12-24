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