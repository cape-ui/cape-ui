export function firstError(error, fallback) {
    const errors = error?.payload?.errors;

    if (errors) {
        return Object.values(errors).flat()[0] ?? fallback;
    }

    return error?.payload?.message ?? fallback;
}
