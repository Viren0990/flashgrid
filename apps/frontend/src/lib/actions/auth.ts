"use server"

import { SigninInput, signinSchema } from "@repo/types/schemas/auth"
import { RegisterSchema, type RegisterInput } from "@repo/types/schemas/auth"
import { cookies } from "next/headers"

export async function registerUser(data: RegisterInput) {
    const result = RegisterSchema.safeParse(data)

    if (!result.success) {
        return { success: false, error: "Invalid data format" }
    }


    try {
        const response = await fetch("http://localhost:4000/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(result.data),
        })

        const responseData = await response.json()
        console.log(responseData)
        if (!response.ok) {
            // 👇 NEW: Handle Rate Limiting for Registration
            if (response.status === 429) {
                return { success: false, error: "Too many attempts. Please wait a minute." };
            }

            return {
                success: false,
                error: responseData.message || responseData.error || "Failed to create account."
            }
        }

        return { success: true, data: responseData }

    } catch (error) {
        console.error("Registration Error:", error)
        return { success: false, error: "Connection to server failed. Is the backend running?" }
    }
}

export async function loginUser(data: SigninInput) {
    const result = signinSchema.safeParse(data)

    if (!result.success) {
        return { success: false, error: "Invalid input data" }
    }

    try {
        const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const response = await fetch(`${BACKEND_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.data),
        })

        const responseData = await response.json()

        if (!response.ok) {
            // ... (your existing error handling)
            return { success: false, error: "Login failed" }
        }

        // NOW this works because the backend is returning these fields in the body
        const { accessToken } = responseData
        const cookieStore = await cookies()

        // This sets the cookie in the BROWSER
        cookieStore.set("session", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 10,
            path: "/",
            sameSite: "lax",
        })



        return { success: true }

    } catch (error) {
        console.error("Login Error:", error)
        return { success: false, error: "Connection failed" }
    }
}