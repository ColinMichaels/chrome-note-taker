/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./*.html",
        "./*.js"
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    300: '#d8b4fe',
                    400: '#c084ff',
                    500: '#bb86fc',
                    600: '#9c6ae3',
                    700: '#3700b3'
                },
                secondary: {
                    400: '#26d0ce',
                    500: '#03dac6',
                    600: '#029c8a'
                },
                danger: {
                    500: '#cf6679'
                }
            }
        },
    },
    plugins: [],
}
