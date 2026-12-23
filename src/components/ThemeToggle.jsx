import { useTheme } from '../context/ThemeContext'

function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === 'dark'
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

    return (
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {isDark ? (
                    <>
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
                    </>
                ) : (
                    <path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" />
                )}
            </svg>
        </button>
    )
}

export default ThemeToggle