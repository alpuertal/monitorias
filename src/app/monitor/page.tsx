import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth.config'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { getMonitorStats, getMonitorSchedules, getMonitorEvaluations } from '@/lib/actions/monitor-actions'
import { CreateScheduleForm } from '@/components/monitor/CreateScheduleForm'
import { MonitorSchedules } from '@/components/monitor/MonitorSchedules'
import { MonitorEvaluations } from '@/components/monitor/MonitorEvaluations'
import { AttendanceManager } from '@/components/monitor/AttendanceManager'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Users, Star, ClipboardCheck, Sparkles, TrendingUp } from 'lucide-react'

export default async function MonitorPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.rol !== 'monitor') {
        redirect('/login')
    }

    const stats = await getMonitorStats()
    const schedules = await getMonitorSchedules()
    const evaluations = await getMonitorEvaluations()

    if (!stats) {
        return (
            <DashboardLayout rol="monitor" userName={session.user.name || ''}>
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Error al cargar los datos del monitor</p>
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout rol="monitor" userName={session.user.name || ''}>
            <div className="space-y-8 fade-in">
                {/* Hero Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 rounded-3xl p-8 shadow-2xl">
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                            <h1 className="text-4xl font-bold text-white">
                                Panel de Monitor
                            </h1>
                        </div>
                        <p className="text-white/90 text-lg font-medium">
                            Gestiona tus horarios y monitorías
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Calendar className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Monitorías Hoy</p>
                            <p className="text-5xl font-bold text-white">{stats.monitoriasHoy}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Estudiantes Atendidos</p>
                            <p className="text-5xl font-bold text-white">{stats.estudiantesAtendidos}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Star className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Calificación</p>
                            <p className="text-5xl font-bold text-white">{stats.calificacionPromedio}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <TrendingUp className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Tasa Asistencia</p>
                            <p className="text-5xl font-bold text-white">{stats.tasaAsistencia}%</p>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                    <Tabs defaultValue="schedules" className="p-6">
                        <TabsList className="grid w-full grid-cols-4 bg-gray-100 p-1 rounded-xl">
                            <TabsTrigger value="schedules" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <Calendar className="h-4 w-4" />
                                <span className="font-semibold hidden sm:inline">Horarios</span>
                            </TabsTrigger>
                            <TabsTrigger value="create" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <Calendar className="h-4 w-4" />
                                <span className="font-semibold hidden sm:inline">Crear</span>
                            </TabsTrigger>
                            <TabsTrigger value="attendance" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <ClipboardCheck className="h-4 w-4" />
                                <span className="font-semibold hidden sm:inline">Asistencia</span>
                            </TabsTrigger>
                            <TabsTrigger value="evaluations" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <Star className="h-4 w-4" />
                                <span className="font-semibold hidden sm:inline">Evaluaciones</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="schedules" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                                Mis Horarios
                            </h2>
                            <MonitorSchedules schedules={schedules as any} />
                        </TabsContent>

                        <TabsContent value="create" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                                Crear Nuevo Horario
                            </h2>
                            <CreateScheduleForm />
                        </TabsContent>

                        <TabsContent value="attendance" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                                Marcar Asistencia
                            </h2>
                            <AttendanceManager horarios={schedules as any} />
                        </TabsContent>

                        <TabsContent value="evaluations" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                                Mis Evaluaciones
                            </h2>
                            <MonitorEvaluations evaluations={evaluations as any} />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </DashboardLayout>
    )
}
