import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth.config'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { getDocenteStats, getAssignedSubjects } from '@/lib/actions/docente-actions'
import { BookOpen, Users, Star, TrendingUp, Sparkles } from 'lucide-react'

export default async function DocentePage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.rol !== 'docente') {
        redirect('/login')
    }

    const stats = await getDocenteStats()
    const subjects = await getAssignedSubjects()

    if (!stats) {
        return (
            <DashboardLayout rol="docente" userName={session.user.name || ''}>
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Error al cargar los datos del docente</p>
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout rol="docente" userName={session.user.name || ''}>
            <div className="space-y-8 fade-in">
                {/* Hero Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 rounded-3xl p-8 shadow-2xl">
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                            <h1 className="text-4xl font-bold text-white">
                                Panel de Docente
                            </h1>
                        </div>
                        <p className="text-white/90 text-lg font-medium">
                            Supervisa tus asignaturas y monitores
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-3">
                    <div className="group relative overflow-hidden bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <BookOpen className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Asignaturas</p>
                            <p className="text-5xl font-bold text-white">{stats.asignaturas}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Monitores Asignados</p>
                            <p className="text-5xl font-bold text-white">{stats.monitoresAsignados}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Star className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Calificación Promedio</p>
                            <p className="text-5xl font-bold text-white">{stats.calificacionPromedio}</p>
                        </div>
                    </div>
                </div>

                {/* Subjects Section */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden p-6">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent mb-6">
                        Mis Asignaturas
                    </h2>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {subjects.map((subject) => (
                            <div
                                key={subject.id}
                                className="group relative overflow-hidden p-6 border-2 border-gray-200 rounded-2xl hover:border-primary transition-all duration-300 bg-white hover:shadow-xl hover:scale-105"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-bold text-lg text-gray-900">{subject.asignatura.nombre}</h3>
                                        <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full font-semibold">
                                            {subject.asignatura.creditos} créditos
                                        </span>
                                    </div>

                                    <p className="text-sm text-gray-600 mb-4 font-medium">
                                        Código: {subject.asignatura.codigo}
                                    </p>

                                    <div className="space-y-3">
                                        <div className="p-3 bg-purple-50 rounded-xl">
                                            <p className="text-xs text-gray-600 mb-1">Monitores Asignados</p>
                                            <p className="font-bold text-purple-600 text-lg">
                                                {subject.asignatura.asignaturas_monitores.length}
                                            </p>
                                        </div>

                                        {subject.asignatura.asignaturas_monitores.length > 0 && (
                                            <div className="space-y-2">
                                                <p className="text-xs font-semibold text-gray-700">Monitores:</p>
                                                {subject.asignatura.asignaturas_monitores.map((am: any) => {
                                                    const avgRating = am.monitor.evaluaciones.length > 0
                                                        ? (am.monitor.evaluaciones.reduce((sum: number, e: any) => sum + e.calificacion, 0) / am.monitor.evaluaciones.length).toFixed(1)
                                                        : 'N/A'

                                                    return (
                                                        <div key={am.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                                            <span className="text-sm font-medium text-gray-700">
                                                                {am.monitor.usuario.nombre} {am.monitor.usuario.apellido}
                                                            </span>
                                                            <div className="flex items-center gap-1">
                                                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                                                <span className="text-sm font-bold text-gray-900">{avgRating}</span>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {subjects.length === 0 && (
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 font-medium">No tienes asignaturas asignadas</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    )
}
