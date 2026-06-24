import { Document, Model } from "mongoose";
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    refreshToken?: string;
    createdAt: Date;
    comparePassword(plain: string): Promise<boolean>;
}
export declare const User: Model<IUser>;
