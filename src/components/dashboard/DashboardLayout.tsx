'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    LogOut,
    GraduationCap,
    Sparkles
} from 'lucide-react'

interface DashboardLayoutProps {
    children: React.ReactNode
    rol: 'estudiante' | 'monitor' | 'docente' | 'admin'
    userName: string
}

const rolNames = {
    estudiante: 'Estudiante',
    monitor: 'Monitor',
    docente: 'Docente',
    admin: 'Administrador',
}

const rolColors = {
    estudiante: 'from-blue-500 via-cyan-500 to-teal-500',
    monitor: 'from-green-500 via-emerald-500 to-teal-500',
    docente: 'from-purple-500 via-pink-500 to-rose-500',
    admin: 'from-unal-green via-emerald-600 to-unal-gold',
}

const rolBgPatterns = {
    estudiante: 'bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50',
    monitor: 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50',
    docente: 'bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50',
    admin: 'bg-gradient-to-br from-green-50 via-emerald-50 to-yellow-50',
}

export default function DashboardLayout({ children, rol, userName }: DashboardLayoutProps) {
    const pathname = usePathname()

    return (
        <div className={`min-h-screen ${rolBgPatterns[rol]} relative overflow-hidden`}>
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-primary/10 to-transparent rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/5 to-transparent rounded-full blur-3xl"></div>
            </div>

            {/* Top Navbar */}
            <header className="relative z-50 bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-lg">
                <div className="max-w-[1800px] mx-auto px-8 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo and Title */}
                        <div className="flex items-center space-x-4">
                            <div className={`p-3 bg-gradient-to-br ${rolColors[rol]} rounded-2xl shadow-lg`}>
                                <GraduationCap className="w-8 h-8 text-white" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h1 className={`text-2xl font-bold bg-gradient-to-r ${rolColors[rol]} bg-clip-text text-transparent flex items-center gap-2`}>
                                    <Sparkles className="w-5 h-5" />
                                    Sistema de Monitorías UNAL
                                </h1>
                                <p className="text-sm text-gray-600 font-medium">
                                    {rolNames[rol]} - {userName}
                                </p>
                            </div>
                        </div>

                        {/* Right side actions */}
                        <div className="flex items-center space-x-4">
                            <Link
                                href={`/${rol}`}
                                className={`flex items-center space-x-2 px-6 py-3 bg-gradient-to-r ${rolColors[rol]} text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group`}
                            >
                                <LayoutDashboard className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                <span>Dashboard</span>
                            </Link>

                            <button
                                onClick={() => signOut({ callbackUrl: '/login' })}
                                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                            >
                                <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                <span>Salir</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative z-10 max-w-[1800px] mx-auto p-8">
                {children}
            </main>

            {/* Footer decorative element */}
            <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
        </div>
    )
}
