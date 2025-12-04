import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth.config'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { getEstudianteStats, getAvailableSchedules, getMyReservations, getAsignaturas } from '@/lib/actions/estudiante-actions'
import { AvailableSchedules } from '@/components/estudiante/AvailableSchedules'
import { MyReservations } from '@/components/estudiante/MyReservations'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, ClipboardList, BookOpen, Sparkles, TrendingUp, Star } from 'lucide-react'

export default async function EstudiantePage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.rol !== 'estudiante') {
        redirect('/login')
    }

    const stats = await getEstudianteStats()
    const schedules = await getAvailableSchedules()
    const reservations = await getMyReservations()
    const asignaturas = await getAsignaturas()

    if (!stats) {
        return (
            <DashboardLayout rol="estudiante" userName={session.user.name || ''}>
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Error al cargar los datos del estudiante</p>
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout rol="estudiante" userName={session.user.name || ''}>
            <div className="space-y-8 fade-in">
                {/* Hero Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 rounded-3xl p-8 shadow-2xl">
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                            <h1 className="text-4xl font-bold text-white">
                                Panel de Estudiante
                            </h1>
                        </div>
                        <p className="text-white/90 text-lg font-medium">
                            Reserva y gestiona tus monitorías
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-3">
                    <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Calendar className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Monitorías Activas</p>
                            <p className="text-5xl font-bold text-white">{stats.monitoriasActivas}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <ClipboardList className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Asistencias</p>
                            <p className="text-5xl font-bold text-white">{stats.asistencias}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Star className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Evaluaciones Pendientes</p>
                            <p className="text-5xl font-bold text-white">{stats.evaluacionesPendientes}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                    <Tabs defaultValue="available" className="p-6">
                        <TabsList className="grid w-full grid-cols-2 bg-gray-100 p-1 rounded-xl">
                            <TabsTrigger value="available" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <BookOpen className="h-4 w-4" />
                                <span className="font-semibold">Horarios Disponibles</span>
                            </TabsTrigger>
                            <TabsTrigger value="reservations" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <ClipboardList className="h-4 w-4" />
                                <span className="font-semibold">Mis Reservas</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="available" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
                                Horarios Disponibles
                            </h2>
                            <AvailableSchedules schedules={schedules as any} asignaturas={asignaturas} />
                        </TabsContent>

                        <TabsContent value="reservations" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
                                Mis Reservas
                            </h2>
                            <MyReservations reservations={reservations as any} />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </DashboardLayout>
    )
}
