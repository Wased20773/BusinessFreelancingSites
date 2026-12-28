import axios from "axios";
import { planLimitAction } from "./planLimitAction";

export function getErrorMessage(error: unknown, fallback: string): string {
  return axios.isAxiosError<{ error?: string }>(error)
    ? (error.response?.data?.error ?? fallback)
    : fallback;
}

// A toast's error text, with an upgrade button when the plan's limit is hit.
export function errorToast(title: string, businessId: string) {
  return (error: unknown) => ({
    message: title,
    description: getErrorMessage(error, "Something went wrong. Try again."),
    ...planLimitAction(error, businessId),
  });
}
