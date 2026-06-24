import { NextFunction, Request, Response } from "express";
import type { HttpError } from "../types/index.d";
export declare const errorHandler: (err: HttpError, _req: Request, res: Response, _next: NextFunction) => void;
