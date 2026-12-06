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