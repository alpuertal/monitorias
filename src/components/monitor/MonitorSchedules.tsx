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
import { Button } from "@/components/ui/button"
import { deleteSchedule, markAttendance } from "@/lib/actions/monitor-actions"
import { useState, useTransition, Fragment } from "react"
import { toast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Trash2, Check, X } from "lucide-react"

interface Horario {
    id: number
    fecha: Date
    hora_inicio: Date
    hora_fin: Date
    reservas: Array<{
        id: number
        estudiante: {
            id: number
            usuario: {
                nombre: string
                apellido: string
            }
        }
    }>
    asistencias: Array<{
        id_estudiantes: number
        presente: string
    }>
}

interface MonitorSchedulesProps {
    schedules: Horario[]
}

export function MonitorSchedules({ schedules }: MonitorSchedulesProps) {
    const [isPending, startTransition] = useTransition()
    const [expandedRow, setExpandedRow] = useState<number | null>(null)

    const handleDelete = (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este horario?')) return

        startTransition(async () => {
            try {
                await deleteSchedule(id)
                toast({
                    title: "Horario eliminado",
                    description: "El horario ha sido eliminado exitosamente."
                })
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error.message || "No se pudo eliminar el horario.",
                    variant: "destructive"
                })
            }
        })
    }

    const handleAttendance = (estudianteId: number, horarioId: number, presente: 'si' | 'no') => {
        startTransition(async () => {
            try {
                await markAttendance({
                    id_estudiantes: estudianteId,
                    id_horarios: horarioId,
                    presente
                })
                toast({
                    title: "Asistencia registrada",
                    description: `Asistencia marcada como ${presente === 'si' ? 'presente' : 'ausente'}.`
                })
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error.message || "No se pudo registrar la asistencia.",
                    variant: "destructive"
                })
            }
        })
    }

    const getAttendanceStatus = (horario: Horario, estudianteId: number) => {
        const asistencia = horario.asistencias.find(a => a.id_estudiantes === estudianteId)
        return asistencia?.presente
    }

    // Helper to check attendance marking windows
    const getAttendanceWindows = (horario: Horario) => {
        const now = new Date()
        const sessionDate = new Date(horario.fecha)
        const startTime = new Date(horario.hora_inicio)
        const endTime = new Date(horario.hora_fin)

        // Combine date with times
        const sessionStart = new Date(sessionDate)
        sessionStart.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0)

        const sessionEnd = new Date(sessionDate)
        sessionEnd.setHours(endTime.getHours(), endTime.getMinutes(), 0, 0)

        // Grace period: 10 minutes after session end
        const gracePeriodEnd = new Date(sessionEnd)
        gracePeriodEnd.setMinutes(gracePeriodEnd.getMinutes() + 10)

        // Present button: available 30 minutes after start until grace period end
        const presentWindowStart = new Date(sessionStart)
        presentWindowStart.setMinutes(presentWindowStart.getMinutes() + 30)

        // Absent button: available from session start until grace period end
        const canMarkAbsent = now >= sessionStart && now <= gracePeriodEnd
        const canMarkPresent = now >= presentWindowStart && now <= gracePeriodEnd

        return {
            canMarkAbsent,
            canMarkPresent,
            isBeforePresent: now < presentWindowStart && now >= sessionStart,
            isAfterGrace: now > gracePeriodEnd
        }
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Hora</TableHead>
                        <TableHead>Reservas</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {schedules.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                                No hay horarios creados
                            </TableCell>
                        </TableRow>
                    ) : (
                        schedules.map((horario) => {
                            const sessionStart = new Date(horario.fecha)
                            const startTime = new Date(horario.hora_inicio)
                            sessionStart.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0)

                            const isPast = sessionStart < new Date()
                            const windows = getAttendanceWindows(horario)
                            const hasReservations = horario.reservas.length > 0

                            return (
                                <Fragment key={horario.id}>
                                    <TableRow className="cursor-pointer" onClick={() => setExpandedRow(expandedRow === horario.id ? null : horario.id)}>
                                        <TableCell className="font-medium">
                                            {format(new Date(horario.fecha), 'PPP', { locale: es })}
                                        </TableCell>
                                        <TableCell>
                                            {format(new Date(horario.hora_inicio), 'HH:mm')} - {format(new Date(horario.hora_fin), 'HH:mm')}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={hasReservations ? "default" : "secondary"}>
                                                {horario.reservas.length} reserva(s)
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={isPast ? "outline" : "success"}>
                                                {isPast ? 'Pasado' : 'Próximo'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {!hasReservations && !isPast && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={isPending}
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleDelete(horario.id)
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                    {expandedRow === horario.id && hasReservations && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="bg-muted/50">
                                                <div className="p-4 space-y-2">
                                                    <h4 className="font-semibold mb-2">Estudiantes Reservados:</h4>
                                                    {horario.reservas.map((reserva) => {
                                                        const attendanceStatus = getAttendanceStatus(horario, reserva.estudiante.id)
                                                        return (
                                                            <div key={reserva.id} className="flex items-center justify-between p-2 bg-background rounded">
                                                                <span>
                                                                    {reserva.estudiante.usuario.nombre} {reserva.estudiante.usuario.apellido}
                                                                </span>
                                                                <div className="flex gap-2">
                                                                    {attendanceStatus ? (
                                                                        <Badge variant={attendanceStatus === 'si' ? 'success' : 'destructive'}>
                                                                            {attendanceStatus === 'si' ? 'Presente' : 'Ausente'}
                                                                        </Badge>
                                                                    ) : windows.isAfterGrace ? (
                                                                        <span className="text-xs text-gray-500 italic">
                                                                            Tiempo expirado
                                                                        </span>
                                                                    ) : windows.isBeforePresent ? (
                                                                        <div className="flex gap-2 items-center">
                                                                            <Button
                                                                                size="sm"
                                                                                variant="outline"
                                                                                disabled={isPending}
                                                                                onClick={() => handleAttendance(reserva.estudiante.id, horario.id, 'no')}
                                                                                className="border-red-300 hover:bg-red-50"
                                                                            >
                                                                                <X className="h-4 w-4 mr-1 text-red-600" />
                                                                                No Asistió
                                                                            </Button>
                                                                            <span className="text-xs text-amber-600 italic">
                                                                                Esperando 30 min para marcar presente
                                                                            </span>
                                                                        </div>
                                                                    ) : (
                                                                        <>
                                                                            <Button
                                                                                size="sm"
                                                                                variant="outline"
                                                                                disabled={isPending || !windows.canMarkPresent}
                                                                                onClick={() => handleAttendance(reserva.estudiante.id, horario.id, 'si')}
                                                                                className="border-green-300 hover:bg-green-50"
                                                                            >
                                                                                <Check className="h-4 w-4 mr-1 text-green-600" />
                                                                                Presente
                                                                            </Button>
                                                                            <Button
                                                                                size="sm"
                                                                                variant="outline"
                                                                                disabled={isPending || !windows.canMarkAbsent}
                                                                                onClick={() => handleAttendance(reserva.estudiante.id, horario.id, 'no')}
                                                                                className="border-red-300 hover:bg-red-50"
                                                                            >
                                                                                <X className="h-4 w-4 mr-1 text-red-600" />
                                                                                No Asistió
                                                                            </Button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </Fragment>
                            )
                        })
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
