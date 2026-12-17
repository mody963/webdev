export interface CreateUserDto {
    name: string;
    email: string;
    password: string;
}

export interface LoginUserDto {
    email: string;
    password: string;
}

export interface UpdateUserDto {
    name?: string;
    email?: string;
}

export interface UserResponseDto {
    id: number;
    name: string;
    email: string;
    role: string;
}

export function validateCreateUser(dto: any): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (!dto || typeof dto !== "object") {
        return {
            isValid: false,
            errors: ["Request body must be a JSON object"]
        };
    }

    if (typeof dto.name !== "string" || dto.name.trim().length < 2) {
        errors.push("Name must be at least 2 characters long");
    }

    if (typeof dto.email !== "string" || !dto.email.includes("@")) {
        errors.push("Email must contain an @ symbol");
    }

    if (typeof dto.password !== "string" || dto.password.length < 6) {
        errors.push("Password must be at least 6 characters long");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

export function validateLoginUser(dto: any): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (!dto || typeof dto !== "object") {
        return {
            isValid: false,
            errors: ["Request body must be a JSON object"]
        };
    }

    if (!dto.email || typeof dto.email !== "string") {
        errors.push("Email is required and must be a string");
    }

    if (!dto.password || typeof dto.password !== "string") {
        errors.push("Password is required and must be a string");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

export function validateUpdateUser(dto: any): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    if (!dto || typeof dto !== "object") {
        return {
            isValid: false,
            errors: ["Request body must be a JSON object"]
        };
    }

    if (dto.name !== undefined) {
        if (typeof dto.name !== "string" || dto.name.trim().length < 2) {
            errors.push("Name must be at least 2 characters long");
        }
    }

    if (dto.email !== undefined) {
        if (typeof dto.email !== "string" || !dto.email.includes("@")) {
            errors.push("Email must contain an @ symbol");
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}