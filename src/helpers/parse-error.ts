import { AxiosError } from "axios";
import { ZodError } from "zod";
import { fromError } from "zod-validation-error";

const parseError = (error: unknown): string => {
  // Default fallback message
  let message = "Something went wrong";

  // Handle raw strings (common in some manual throws)
  if (typeof error === "string") {
    message = error;
  }

  // Handle native JS errors
  else if (error instanceof Error) {
    message = error.message;
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    message = fromError(error, {
      prefix: null,
      maxIssuesInMessage: 1,
    }).toString();
  }

  // Handle Axios errors (structured backend messages)
  if (error instanceof AxiosError) {
    const responseMessage =
      error.response?.data?.message ||
      error.response?.data?.error || // sometimes it's called 'error'
      error.message;

    if (typeof responseMessage === "string") {
      message = responseMessage;
    }
  }

  // Cleanup: trim + capitalize
  message = message.trim();
  message = message.charAt(0).toUpperCase() + message.slice(1);

  return message;
};

export default parseError;
