export interface CreateUserDto {
 name: string;
 email: string;
 password: string;
}


export interface LoginUserDto {
 email: string;
 password: string;
}


export interface UserResponseDto {
 id: number;
 name: string;
 email: string;
 role: string;
}


export interface UpdateUserDto {
 name: string;
 email: string;
}

export function validateCreateUser(n: string, e: string, p: string ){
    var validateUser: string[] = []
    validateUser = validateName(n, validateUser)

}

function validateName(n: string,validateUser: string[]) : string[] {
    if (n == null)
        validateUser.push("Name is required")
    if (typeof n !== 'string')
        validateUser.push("Name must be a string")
    if (n.length < 2)
        validateUser.push("Name must be longer than 2")
    return validateUser
}


function validateEmail(e: string, validateUser: string[]): string[]{
    if (e == null)
        validateUser.push("Email is required")
    if (typeof e !== 'string')
        validateUser.push("Email must be a string")
    if (e.)
}


function validatePassword(){}