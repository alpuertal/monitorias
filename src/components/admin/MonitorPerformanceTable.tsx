'use client'

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Star, Clock, CheckCircle, TrendingUp } from "lucide-react"
import { useState } from "react"

interface MonitorPerformance {
    id: number
    nombre: string
    apellido: string
    correo: string
    estado: string
    horasTrabajadas: number
    sesionesCompletadas: number
    calificacionPromedio: number
    totalEvaluaciones: number
}

interface MonitorPerformanceTableProps {
    monitors: MonitorPerformance[]
}

export function MonitorPerformanceTable({ monitors }: MonitorPerformanceTableProps) {
    const [sortBy, setSortBy] = useState<'horas' | 'calificacion' | 'sesiones'>('horas')
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

    const sortedMonitors = [...monitors].sort((a, b) => {
        let comparison = 0

        switch (sortBy) {
            case 'horas':
                comparison = a.horasTrabajadas - b.horasTrabajadas
                break
            case 'calificacion':
                comparison = a.calificacionPromedio - b.calificacionPromedio
                break
            case 'sesiones':
                comparison = a.sesionesCompletadas - b.sesionesCompletadas
                break
        }

        return sortOrder === 'asc' ? comparison : -comparison
    })

    const handleSort = (column: 'horas' | 'calificacion' | 'sesiones') => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
        } else {
            setSortBy(column)
            setSortOrder('desc')
        }
    }

    const renderStars = (rating: number) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${star <= rating
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-300'
                            }`}
                    />
                ))}
                <span className="ml-2 text-sm font-semibold text-gray-700">
                    {rating.toFixed(1)}
                </span>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white shadow-lg">
                    <div className="flex items-center gap-3">
                        <Clock className="w-8 h-8" />
                        <div>
                            <p className="text-sm opacity-90">Total Horas Trabajadas</p>
                            <p className="text-2xl font-bold">
                                {monitors.reduce((sum, m) => sum + m.horasTrabajadas, 0).toFixed(1)}h
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="w-8 h-8" />
                        <div>
                            <p className="text-sm opacity-90">Sesiones Completadas</p>
                            <p className="text-2xl font-bold">
                                {monitors.reduce((sum, m) => sum + m.sesionesCompletadas, 0)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl p-4 text-white shadow-lg">
                    <div className="flex items-center gap-3">
                        <Star className="w-8 h-8" />
                        <div>
                            <p className="text-sm opacity-90">Calificación Promedio</p>
                            <p className="text-2xl font-bold">
                                {(monitors.reduce((sum, m) => sum + m.calificacionPromedio, 0) / monitors.length || 0).toFixed(1)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-50">
                            <TableHead className="font-bold">Monitor</TableHead>
                            <TableHead className="font-bold">Correo</TableHead>
                            <TableHead className="font-bold">Estado</TableHead>
                            <TableHead
                                className="font-bold cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => handleSort('horas')}
                            >
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Horas Trabajadas
                                    {sortBy === 'horas' && (
                                        <TrendingUp className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                                    )}
                                </div>
                            </TableHead>
                            <TableHead
                                className="font-bold cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => handleSort('sesiones')}
                            >
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" />
                                    Sesiones
                                    {sortBy === 'sesiones' && (
                                        <TrendingUp className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                                    )}
                                </div>
                            </TableHead>
                            <TableHead
                                className="font-bold cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => handleSort('calificacion')}
                            >
                                <div className="flex items-center gap-2">
                                    <Star className="w-4 h-4" />
                                    Calificación
                                    {sortBy === 'calificacion' && (
                                        <TrendingUp className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                                    )}
                                </div>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedMonitors.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                    No hay monitores con datos de desempeño
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedMonitors.map((monitor, index) => (
                                <TableRow
                                    key={monitor.id}
                                    className={`hover:bg-gray-50 transition-colors ${index === 0 ? 'bg-green-50' : ''
                                        }`}
                                >
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            {index === 0 && (
                                                <span className="text-2xl">🏆</span>
                                            )}
                                            {monitor.nombre} {monitor.apellido}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-600">
                                        {monitor.correo}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={monitor.estado === 'activo' ? 'success' : 'secondary'}
                                        >
                                            {monitor.estado === 'activo' ? 'Activo' : 'Inactivo'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-bold text-blue-600">
                                                {monitor.horasTrabajadas}h
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-lg font-semibold text-green-600">
                                            {monitor.sesionesCompletadas}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {monitor.totalEvaluaciones > 0 ? (
                                            <div>
                                                {renderStars(monitor.calificacionPromedio)}
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {monitor.totalEvaluaciones} evaluación(es)
                                                </p>
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-400">Sin evaluaciones</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Legend */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                    <strong>ℹ️ Nota:</strong> Las horas trabajadas se calculan únicamente de monitorías con asistencia confirmada,
                    garantizando que reflejen trabajo real y no solo horarios creados.
                </p>
            </div>
        </div>
    )
}
