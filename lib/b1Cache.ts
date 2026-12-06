const CACHE_PREFIX = "eightracer_b1_cache:";

export function getB1Cache<T>(key: string): T | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
        if (!raw) return null;
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function setB1Cache<T>(key: string, data: T): void {
    if (typeof window === "undefined") return;
    try {
        window.sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(data));
    } catch {
        
    }
}

export function invalidateB1Cache(prefix: string): void {
    if (typeof window === "undefined") return;
    try {
        const fullPrefix = `${CACHE_PREFIX}${prefix}`;
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.sessionStorage.length; i += 1) {
            const k = window.sessionStorage.key(i);
            if (k && k.startsWith(fullPrefix)) {
                keysToRemove.push(k);
            }
        }
        for (const k of keysToRemove) {
            window.sessionStorage.removeItem(k);
        }
    } catch {
        // Ignore storage errors
    }
}

