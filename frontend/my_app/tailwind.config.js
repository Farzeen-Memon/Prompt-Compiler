/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#bf7d4a",
                "primary-hover": "#a66a3d",
                "bg-light": "#f8f7f6",
                "bg-dark": "#141414",
                "surface-dark": "#1c1c1c",
                "border-light": "#e5e1de",
                "border-dark": "#35302c",
                "text-muted": "#b3aaa2",
            },
            fontFamily: {
                mono: ['"JetBrains Mono"', "monospace"],
                display: ["Inter", "sans-serif"],
            },
            keyframes: {
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
            animation: {
                fadeUp: 'fadeUp 0.4s ease-out forwards',
                shimmer: 'shimmer 1.5s infinite linear',
            },
        },
    },
    plugins: [],
}
