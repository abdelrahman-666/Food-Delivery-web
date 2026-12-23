import lightLogo from '../assets/Logo.png'
import { useTheme } from '../context/ThemeContext'

// Picks up src/assets/Logo-dark.(png|svg|webp) when present.
const darkLogos = import.meta.glob('../assets/DarkLogo.png', {
    eager: true,
    import: 'default',
})
const darkLogo = Object.values(darkLogos)[0] ?? lightLogo

export function useLogo() {
    return useTheme().theme === 'dark' ? darkLogo : lightLogo
}