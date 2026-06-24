import { createAsyncThunk } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import api from "@/services/axios";
import { normalizeUser } from "./authUtils";
import type {
  ApiSuccessResponse,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "./authTypes";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export const loginUser = createAsyncThunk<AuthResponse, LoginPayload, { rejectValue: string }>(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiSuccessResponse<AuthResponse>>("/auth/login", credentials);
      const { accessToken, user } = response.data.data;
      return {
        accessToken,
        user: normalizeUser(user as unknown as Record<string, unknown>),
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Login failed"));
    }
  }
);

export const registerUser = createAsyncThunk<User, RegisterPayload, { rejectValue: string }>(
  "auth/register",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiSuccessResponse<{ user: User }>>("/auth/register", data);
      return normalizeUser(response.data.data.user as unknown as Record<string, unknown>);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Registration failed"));
    }
  }
);

export const fetchProfile = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/profile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiSuccessResponse<{ user: User }>>("/auth/profile");
      return normalizeUser(response.data.data.user as unknown as Record<string, unknown>);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch profile"));
    }
  }
);
