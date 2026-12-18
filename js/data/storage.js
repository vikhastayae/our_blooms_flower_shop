const FAVORITES_KEY = "ourBlooms:v1:favorites";

export function loadFavoriteIds() {
    let savedValue;

    try {
        savedValue = localStorage.getItem(FAVORITES_KEY);
    } catch {
        return { ids: [], available: false };
    }

    if (savedValue === null) {
        return { ids: [], available: true };
    }

    let parsedValue;

    try {
        parsedValue = JSON.parse(savedValue);
    } catch {
        try {
            localStorage.removeItem(FAVORITES_KEY);
            return { ids: [], available: true };
        } catch {
            return { ids: [], available: false };
        }
    }

    if (!Array.isArray(parsedValue)) {
        try {
            localStorage.removeItem(FAVORITES_KEY);
            return { ids: [], available: true };
        } catch {
            return { ids: [], available: false };
        }
    }

    const ids = [
        ...new Set(
            parsedValue.filter(
                (id) => typeof id === "string" && id.trim() !== ""
            )
        ),
    ];

    return { ids, available: true };
}

export function saveFavoriteIds(ids) {
    try {
        const validIds = [
            ...new Set(
                ids.filter(
                    (id) => typeof id === "string" && id.trim() !== ""
                )
            ),
        ];

        localStorage.setItem(FAVORITES_KEY, JSON.stringify(validIds));
        return true;
    } catch {
        return false;
    }
}