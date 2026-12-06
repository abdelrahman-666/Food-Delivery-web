
import { toast } from 'react-toastify';

export const notifySuccess = (message) => {
    toast.success(message, {
        toastId: message,
    });
};

export const notifyError = (error) => {
    const message =
        typeof error === "string"
            ? error
            : error?.response?.data?.detail ||
            Object.values(error?.response?.data?.errors || {}).flat().join(" ") ||
            error?.response?.data?.title ||
            error?.message ||
            "Something went wrong";

    toast.error(message, {
        toastId: message,
    });
};

// Keep old function names for backward compatibility
export const showSuccess = notifySuccess;
export const showError = notifyError;

export const showInfo = (message) => {
    toast.info(message);
};

export const showWarning = (message) => {
    toast.warning(message);
};

// Handles validation errors returned by ASP.NET Core
export const showValidationErrors = (errors) => {
    const message = Object.values(errors || {}).flat().join(" ");

    if (message) {
        notifyError(message);
    }
};
