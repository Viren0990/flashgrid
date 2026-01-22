"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react"

// Import generic UI
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { bodoni } from "@/app/fonts/fonts"

// Import your new separated logic
import { RegisterSchema, type RegisterInput } from "@repo/types/schemas/auth"
import { registerUser } from "@/lib/actions/auth"
import { GoogleButton } from "@/components/common/GoogleButton"

export const SignupForm = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<RegisterInput>({
        resolver: zodResolver(RegisterSchema),
    })

    const onSubmit = async (data: RegisterInput) => {
        setServerError(null)
        setSuccess(false)

        try {
            const result = await registerUser(data)

            if (!result.success && result.error) {
                setServerError(result.error)
                return
            }

            setSuccess(true)
            reset()
            setTimeout(() => {
                router.push("/auth/signin");
            }, 2000);
        } catch (err) {
            setServerError("Something went wrong. Please try again.")
        }
    }

    const handleGoogleSignup = () => {
        const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        globalThis.location.href = `${BACKEND_URL}/auth/google`;
    }

    return (
        <div className={`flex h-screen w-full items-center justify-center px-4 bg-linear-to-br from-stone-50 via-neutral-50 to-zinc-50 ${bodoni.className}`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(0_0_0/0.04)_1px,transparent_0)] bg-size-[32px_32px]" />
            <div className="absolute inset-y-0 left-0 w-32 bg-linear-to-r from-zinc-900/5 to-transparent" />

            <Card className="px-3 py-6 relative w-full max-w-sm bg-white/95 shadow-2xl shadow-zinc-900/15 backdrop-blur-sm border-l border-zinc-300 rounded-xl">
                <CardHeader className="space-y-1 pb-4">
                    <CardTitle className="text-2xl font-semibold tracking-tight text-neutral-900">
                        Welcome
                    </CardTitle>
                    <CardDescription className="text-sm text-neutral-600">
                        Create your account to continue
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    {success && (
                        <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2 text-xs text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>Account created successfully!</span>
                        </div>
                    )}

                    {serverError && (
                        <div className="p-2.5 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-xs text-red-800">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{serverError}</span>
                        </div>
                    )}

                    {/* Google Sign Up Button */}
                    <GoogleButton onClick={handleGoogleSignup} />

                    {/* Divider */}
                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-stone-300/60" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white/95 px-2 text-neutral-500 font-medium tracking-wide">
                                Or continue with email
                            </span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                        {/* Email Group */}
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-sm font-medium text-neutral-700">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                {...register("email")}
                                className={`h-10 bg-white transition-colors focus:ring-neutral-900 ${errors.email ? "border-red-500 focus:border-red-500" : "border-stone-300/80 focus:border-neutral-900"}`}
                            />
                            {errors.email && <p className="text-xs text-red-500 font-medium mt-1">{errors.email.message}</p>}
                        </div>

                        {/* Username Group */}
                        <div className="space-y-1.5">
                            <Label htmlFor="username" className="text-sm font-medium text-neutral-700">Username</Label>
                            <Input
                                id="username"
                                type="text"
                                placeholder="Choose a username"
                                {...register("name")}
                                className={`h-10 bg-white transition-colors focus:ring-neutral-900 ${errors.name ? "border-red-500 focus:border-red-500" : "border-stone-300/80 focus:border-neutral-900"}`}
                            />
                            {errors.name && <p className="text-xs text-red-500 font-medium mt-1">{errors.name.message}</p>}
                        </div>

                        {/* Password Group */}
                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-sm font-medium text-neutral-700">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a strong password"
                                    {...register("password")}
                                    className={`h-10 pr-10 bg-white transition-colors focus:ring-neutral-900 ${errors.password ? "border-red-500 focus:border-red-500" : "border-stone-300/80 focus:border-neutral-900"}`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-0 top-0 h-10 px-3 text-neutral-500 hover:text-neutral-700 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.password && <p className="text-xs text-red-500 font-medium mt-1">{errors.password.message}</p>}
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full h-10 bg-neutral-900 hover:bg-neutral-800 text-white font-medium transition-all duration-200 shadow-lg shadow-neutral-900/25 disabled:opacity-70 mt-4"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Creating...
                                </div>
                            ) : (
                                "Create Account"
                            )}
                        </Button>

                        <p className="text-center text-xs text-neutral-600 pt-2">
                            Already have an account?{" "}
                            <a href="/auth/signin" className="font-medium text-neutral-900 hover:underline underline-offset-4 transition-all">
                                Sign in
                            </a>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
