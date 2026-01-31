import axios from "axios";

const BE_URL =
  process.env.NEXT_PUBLIC_BE_URL ??
  process.env.BE_URL ??
  "http://localhost:8080/";

const api = axios.create({
  baseURL: BE_URL,
  withCredentials: true,
  responseType: "json",
});

export interface ApiResponse<T> {
  message: string;
  error?: string;
  data?: T;
}

export interface ApiError {
  message: string;
}

export { api };
