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
    const data = error?.response?.data

    if (data?.detail) {
        showError(data.detail)
        return
    }

    const errors = data?.errors

    if (errors && typeof errors === 'object') {
        const messages = Object.values(errors).flat()

        if (messages.length > 0) {
            messages.forEach((message) => showError(message))
            return
        }
    }

    showError(
        data?.title ||
        data?.message ||
        error?.message ||
        'Something went wrong. Please try again.'
    )
}
