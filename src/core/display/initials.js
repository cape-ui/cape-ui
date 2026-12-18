export function initials(name, count = 2) {
    return name.trim().split(/\s+/).slice(0, count).map((part) => part.charAt(0)).join('').toUpperCase();
}
