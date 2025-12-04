import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth.config'
import { redirect } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { getStats, getUsers, getAsignaturas, getDocentes, getMonitores, getMonitorPerformanceReport } from '@/lib/actions/admin-actions'
import { StatsCards } from '@/components/admin/StatsCards'
import { UsersTable } from '@/components/admin/UsersTable'
import { CreateUserDialog } from '@/components/admin/CreateUserDialog'
import { CreateAsignaturaDialog } from '@/components/admin/CreateAsignaturaDialog'
import { AssignmentsManager } from '@/components/admin/AssignmentsManager'
import { MonitorPerformanceTable } from '@/components/admin/MonitorPerformanceTable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, BookOpen, Settings, Sparkles, TrendingUp, BarChart3 } from 'lucide-react'

export default async function AdminPage() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.rol !== 'admin') {
        redirect('/login')
    }

    const [stats, users, asignaturas, docentes, monitores, monitorReport] = await Promise.all([
        getStats(),
        getUsers(),
        getAsignaturas(),
        getDocentes(),
        getMonitores(),
        getMonitorPerformanceReport()
    ])

    return (
        <DashboardLayout rol="admin" userName={session.user.name || ''}>
            <div className="space-y-8 fade-in">
                {/* Hero Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-unal-green via-emerald-600 to-unal-gold rounded-3xl p-8 shadow-2xl">
                    <div className="absolute inset-0 bg-black/5"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                    <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                                    <h1 className="text-4xl font-bold text-white">
                                        Panel de Administración
                                    </h1>
                                </div>
                                <p className="text-white/90 text-lg font-medium">
                                    Gestión completa del sistema de monitorías
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <CreateUserDialog />
                                <CreateAsignaturaDialog />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Total Usuarios</p>
                            <p className="text-5xl font-bold text-white">{stats.totalUsuarios}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Monitores Activos</p>
                            <p className="text-5xl font-bold text-white">{stats.monitoresActivos}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <BookOpen className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Total Asignaturas</p>
                            <p className="text-5xl font-bold text-white">{stats.totalAsignaturas}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Estudiantes</p>
                            <p className="text-5xl font-bold text-white">{stats.totalEstudiantes}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <Users className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Docentes</p>
                            <p className="text-5xl font-bold text-white">{stats.totalDocentes}</p>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <BookOpen className="w-12 h-12 text-white/80" strokeWidth={2} />
                                <TrendingUp className="w-6 h-6 text-white/60" />
                            </div>
                            <p className="text-white/80 text-sm font-medium mb-1">Monitorías Totales</p>
                            <p className="text-5xl font-bold text-white">{stats.totalMonitorias}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                    <Tabs defaultValue="users" className="p-6">
                        <TabsList className="grid w-full grid-cols-4 bg-gray-100 p-1 rounded-xl">
                            <TabsTrigger value="users" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <Users className="h-4 w-4" />
                                <span className="font-semibold">Usuarios</span>
                            </TabsTrigger>
                            <TabsTrigger value="subjects" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <BookOpen className="h-4 w-4" />
                                <span className="font-semibold">Asignaturas</span>
                            </TabsTrigger>
                            <TabsTrigger value="assignments" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <Settings className="h-4 w-4" />
                                <span className="font-semibold">Asignaciones</span>
                            </TabsTrigger>
                            <TabsTrigger value="reports" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg" suppressHydrationWarning>
                                <BarChart3 className="h-4 w-4" />
                                <span className="font-semibold">Reportes</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="users" className="mt-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-unal-green to-unal-gold bg-clip-text text-transparent">
                                    Gestión de Usuarios
                                </h2>
                                <p className="text-sm text-gray-600 font-medium">
                                    Total: {users.length} usuarios
                                </p>
                            </div>
                            <UsersTable users={users as any} />
                        </TabsContent>

                        <TabsContent value="subjects" className="mt-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-unal-green to-unal-gold bg-clip-text text-transparent">
                                    Asignaturas
                                </h2>
                                <p className="text-sm text-gray-600 font-medium">
                                    Total: {asignaturas.length} asignaturas
                                </p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {asignaturas.map((asig) => (
                                    <div
                                        key={asig.id}
                                        className="group relative overflow-hidden p-6 border-2 border-gray-200 rounded-2xl hover:border-primary transition-all duration-300 bg-white hover:shadow-xl hover:scale-105"
                                    >
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-3">
                                                <h3 className="font-bold text-lg text-gray-900">{asig.nombre}</h3>
                                                <span className="text-xs bg-gradient-to-r from-unal-green to-emerald-600 text-white px-3 py-1 rounded-full font-semibold">
                                                    {asig.creditos} créditos
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-4 font-medium">
                                                Código: {asig.codigo}
                                            </p>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg">
                                                    <span className="text-gray-700 font-medium">Docentes:</span>
                                                    <span className="font-bold text-blue-600">
                                                        {asig.asignaturas_docentes.length}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center p-2 bg-green-50 rounded-lg">
                                                    <span className="text-gray-700 font-medium">Monitores:</span>
                                                    <span className="font-bold text-green-600">
                                                        {asig.asignaturas_monitores.length}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="assignments" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-unal-green to-unal-gold bg-clip-text text-transparent">
                                Gestión de Asignaciones
                            </h2>
                            <AssignmentsManager
                                asignaturas={asignaturas as any}
                                docentes={docentes as any}
                                monitores={monitores as any}
                            />
                        </TabsContent>

                        <TabsContent value="reports" className="mt-6 space-y-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-unal-green to-unal-gold bg-clip-text text-transparent">
                                Reporte de Desempeño de Monitores
                            </h2>
                            <p className="text-gray-600">
                                Visualiza las horas reales trabajadas y calificaciones de cada monitor
                            </p>
                            <MonitorPerformanceTable monitors={monitorReport as any} />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </DashboardLayout>
    )
}
