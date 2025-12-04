'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GraduationCap, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react'

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const result = await signIn('credentials', {
                correo_electronico: email,
                contrasena: password,
                redirect: false,
            })

            if (result?.error) {
                setError('Credenciales inválidas')
            } else {
                router.push('/')
                router.refresh()
            }
        } catch (err) {
            setError('Error al iniciar sesión')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-unal-green via-emerald-600 to-unal-gold relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10 px-6">
                {/* Logo y Header */}
                <div className="text-center mb-8 fade-in">
                    <div className="inline-flex items-center justify-center p-4 bg-white/20 backdrop-blur-md rounded-3xl mb-6 shadow-2xl border border-white/30">
                        <GraduationCap className="w-16 h-16 text-white" strokeWidth={2} />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                        Sistema de Monitorías
                    </h1>
                    <p className="text-white/90 text-lg font-medium flex items-center justify-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Universidad Nacional de Colombia
                        <Sparkles className="w-4 h-4" />
                    </p>
                </div>

                {/* Card de Login */}
                <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50 scale-in">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-unal-green to-unal-gold bg-clip-text text-transparent mb-2">
                            Iniciar Sesión
                        </h2>
                        <p className="text-gray-600 text-sm">Ingresa tus credenciales para continuar</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg text-sm flex items-start gap-3 slide-down">
                            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-white text-xs font-bold">!</span>
                            </div>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                                Correo Electrónico
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-unal-green focus:border-transparent transition-all outline-none hover:border-gray-300 bg-white"
                                    placeholder="usuario@unal.edu.co"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                                Contraseña
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-unal-green focus:border-transparent transition-all outline-none hover:border-gray-300 bg-white"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-unal-green to-emerald-600 hover:from-unal-green-dark hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-2xl hover:scale-[1.02] flex items-center justify-center gap-2 group relative overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                {loading ? (
                                    <>
                                        <div className="spinner"></div>
                                        Iniciando sesión...
                                    </>
                                ) : (
                                    <>
                                        Iniciar Sesión
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                        </button>
                    </form>

                    {/* Información de prueba */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <p className="text-xs text-gray-500 text-center mb-3 font-medium">
                            👤 Usuarios de Prueba
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2 bg-blue-50 rounded-lg text-center">
                                <p className="font-semibold text-blue-900">Admin</p>
                                <p className="text-blue-700">admin@unal.edu.co</p>
                            </div>
                            <div className="p-2 bg-green-50 rounded-lg text-center">
                                <p className="font-semibold text-green-900">Monitor</p>
                                <p className="text-green-700">crodriguez@unal.edu.co</p>
                            </div>
                            <div className="p-2 bg-purple-50 rounded-lg text-center">
                                <p className="font-semibold text-purple-900">Docente</p>
                                <p className="text-purple-700">jperez@unal.edu.co</p>
                            </div>
                            <div className="p-2 bg-orange-50 rounded-lg text-center">
                                <p className="font-semibold text-orange-900">Estudiante</p>
                                <p className="text-orange-700">pgarcia@unal.edu.co</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 text-center mt-3">
                            Contraseñas: admin123, monitor123, docente123, estudiante123
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-white/80 mt-6 font-medium">
                    © 2024 Universidad Nacional de Colombia
                </p>
            </div>
        </div>
    )
}
