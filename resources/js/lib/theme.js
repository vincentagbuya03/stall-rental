import { useCallback, useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'basista-theme';

const VALID_THEMES = ['light', 'dark', 'system'];

function isBrowser() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function getStoredTheme() {
    if (!isBrowser()) {
        return 'light';
    }

    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        return VALID_THEMES.includes(stored) ? stored : 'light';
    } catch {
        return 'light';
    }
}

export function resolveTheme(theme) {
    if (theme === 'dark') {
        return 'dark';
    }

    if (theme === 'system' && isBrowser()) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    return 'light';
}

export function applyTheme(theme) {
    if (!isBrowser()) {
        return 'light';
    }

    const resolved = resolveTheme(theme);
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    return resolved;
}

export function setTheme(theme) {
    const next = VALID_THEMES.includes(theme) ? theme : 'light';

    if (isBrowser()) {
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors when site data is restricted.
        }
        applyTheme(next);
    }

    return next;
}

export function useTheme() {
    const [theme, setThemeState] = useState(() => getStoredTheme());
    const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(getStoredTheme()));

    const updateTheme = useCallback((nextTheme) => {
        const normalized = setTheme(nextTheme);
        setThemeState(normalized);
        setResolvedTheme(resolveTheme(normalized));
    }, []);

    useEffect(() => {
        setResolvedTheme(applyTheme(theme));
    }, [theme]);

    useEffect(() => {
        if (!isBrowser()) {
            return undefined;
        }

        const media = window.matchMedia('(prefers-color-scheme: dark)');

        const handleSystemChange = () => {
            if (theme === 'system') {
                setResolvedTheme(applyTheme('system'));
            }
        };

        const handleStorage = (event) => {
            if (event.key === THEME_STORAGE_KEY) {
                const stored = getStoredTheme();
                setThemeState(stored);
                setResolvedTheme(applyTheme(stored));
            }
        };

        media.addEventListener('change', handleSystemChange);
        window.addEventListener('storage', handleStorage);

        return () => {
            media.removeEventListener('change', handleSystemChange);
            window.removeEventListener('storage', handleStorage);
        };
    }, [theme]);

    return {
        theme,
        resolvedTheme,
        setTheme: updateTheme,
    };
}
