import { SigninForm } from "@/components/forms/SigninForm";
import { bodoni } from "@/app/fonts/fonts"

const Page = () => {
    return (
        <div className="flex min-h-screen">
            {/* Left Side - Brand Section (60%) */}
            <div className={`hidden lg:flex lg:w-[55%] bg-[#0D0D0D] flex-col justify-center items-center p-12 text-white relative overflow-hidden ${bodoni.className}`}>
                {/* Very subtle overlay */}
                <div className="absolute inset-0 bg-linear-to-br from-black/30 via-transparent to-black/20" />

                {/* Decorative elements - more subtle */}
                <div className="absolute top-20 left-20 w-32 h-32 border border-white/5 rounded-full" />
                <div className="absolute bottom-32 right-32 w-48 h-48 border border-white/3" />

                {/* Main content */}
                <div className="relative z-10 text-center space-y-8">
                    {/* Logo/Brand name */}
                    <div className="space-y-6">
                        <h1 className="text-7xl md:text-8xl font-bold tracking-wider text-white">
                            CONTENT
                        </h1>
                        <div className="flex items-center justify-center gap-4">
                            <div className="h-0.5 w-24 bg-white/70" />
                            <span className="text-5xl md:text-6xl font-light tracking-[0.3em] text-white/95">
                                FORGE
                            </span>
                            <div className="h-0.5 w-24 bg-white/70" />
                        </div>

                        {/* Decorative underline */}
                        <div className="flex justify-center mt-8">
                            <div className="w-64 h-px bg-linear-to-r from-transparent via-white/50 to-transparent" />
                        </div>
                    </div>

                    {/* Tagline */}
                    <p className="text-lg md:text-xl font-light tracking-wide text-white/60 max-w-md mx-auto mt-12">
                        Where ideas transform into exceptional content
                    </p>

                    {/* Small decorative accent */}
                    <div className="pt-8">
                        <div className="inline-block w-2 h-2 bg-white/30 rotate-45" />
                    </div>
                </div>

                {/* Bottom accent */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
                    <div className="flex gap-2">
                        <div className="w-12 h-px bg-white/20" />
                        <div className="w-12 h-px bg-white/40" />
                        <div className="w-12 h-px bg-white/20" />
                    </div>
                </div>
            </div>

            {/* Right Side - Signup Form (40%) */}
            <div className="flex w-full lg:w-[45%] min-h-screen bg-linear-to-br from-zinc-900 via-zinc-800 to-neutral-900">
                <SigninForm />
            </div>
        </div>
    )
}

export default Page;
