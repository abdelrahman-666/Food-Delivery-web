import { toast } from 'react-toastify'

export const showSuccess = (message) => {
    toast.success(message)
}

export const showError = (message) => {
    toast.error(message)
}

export const showInfo = (message) => {
    toast.info(message)
}

export const showWarning = (message) => {
    toast.warning(message)
}

// Handles validation errors returned by ASP.NET Core
export const showValidationErrors = (error) => {
    const errors = error?.response?.data?.errors

    if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach((message) => {
            showError(message)
        })
        return
    }

    const message =
        error?.response?.data?.detail ||
        error?.response?.data?.title ||
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.'

    showError(message)
}
