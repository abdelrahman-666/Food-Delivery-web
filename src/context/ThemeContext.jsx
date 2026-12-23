import { createContext, useContext, useLayoutEffect, useState } from 'react'

const THEME_KEY = 'talabat_theme'
const ThemeContext = createContext(null)

function readStoredTheme() {
    try {
        return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
    } catch {
        return 'light'
    }
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(readStoredTheme)

    useLayoutEffect(() => {
        document.documentElement.setAttribute('data-bs-theme', theme)
        try {
            localStorage.setItem(THEME_KEY, theme)
        } catch {
            // Storage can be blocked; the theme still works for this visit.
        }
    }, [theme])

    useLayoutEffect(() => {
        const sync = (event) => {
            if (event.key === THEME_KEY) setTheme(readStoredTheme())
        }
        window.addEventListener('storage', sync)
        return () => window.removeEventListener('storage', sync)
    }, [])

    const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext)