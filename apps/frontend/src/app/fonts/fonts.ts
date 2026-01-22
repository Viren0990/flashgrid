import { Bodoni_Moda } from "next/font/google"

export const bodoni = Bodoni_Moda({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    display: "swap",
    variable: "--font-bodoni", // CSS variable for flexibility
})