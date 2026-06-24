export interface SafeUser {
    _id: string;
    name: string;
    email: string;
    createdAt: Date;
}
export interface LoginResult {
    accessToken: string;
    refreshToken: string;
    user: SafeUser;
}
export declare const registerUser: (name: string, email: string, password: string) => Promise<SafeUser>;
export declare const loginUser: (email: string, password: string) => Promise<LoginResult>;
export declare const getProfile: (userId: string) => Promise<SafeUser>;
export declare const refreshAccessToken: (refreshToken: string) => Promise<string>;
export declare const logoutUser: (userId: string) => Promise<void>;
