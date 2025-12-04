'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { markAttendance } from '@/lib/actions/monitor-actions'
import { toast } from '@/hooks/use-toast'
import { CheckCircle, XCircle, Users } from 'lucide-react'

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
        presente: 'si' | 'no'
        observacion?: string
    }>
}

interface Props {
    horarios: Horario[]
}

export function AttendanceManager({ horarios }: Props) {
    const [isPending, startTransition] = useTransition()
    const [selectedHorario, setSelectedHorario] = useState<number | null>(null)
    const [attendanceData, setAttendanceData] = useState<Record<number, {
        presente: 'si' | 'no'
        observacion: string
    }>>({})

    const currentHorario = horarios.find(h => h.id === selectedHorario)

    // Filter only past schedules with reservations
    const eligibleHorarios = horarios.filter(h =>
        new Date(h.fecha) <= new Date() && h.reservas.length > 0
    )

    const handleAttendanceChange = (estudianteId: number, presente: 'si' | 'no') => {
        setAttendanceData(prev => ({
            ...prev,
            [estudianteId]: {
                presente,
                observacion: prev[estudianteId]?.observacion || ''
            }
        }))
    }

    const handleObservationChange = (estudianteId: number, observacion: string) => {
        setAttendanceData(prev => ({
            ...prev,
            [estudianteId]: {
                presente: prev[estudianteId]?.presente || 'si',
                observacion
            }
        }))
    }

    const handleSaveAttendance = () => {
        if (!currentHorario) return

        const promises = currentHorario.reservas.map(reserva => {
            const data = attendanceData[reserva.estudiante.id]
            if (!data) return null

            return markAttendance({
                id_estudiantes: reserva.estudiante.id,
                id_horarios: currentHorario.id,
                presente: data.presente,
                observacion: data.observacion || undefined
            })
        }).filter(Boolean)

        startTransition(async () => {
            try {
                await Promise.all(promises)
                toast({
                    title: '¡Asistencia guardada!',
                    description: 'La asistencia ha sido registrada exitosamente.',
                })
                setAttendanceData({})
            } catch (error: any) {
                toast({
                    title: 'Error',
                    description: error.message || 'Error al guardar asistencia',
                    variant: 'destructive'
                })
            }
        })
    }

    if (eligibleHorarios.length === 0) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="text-center py-8 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="font-medium">No hay horarios para marcar asistencia</p>
                        <p className="text-sm mt-2">Solo puedes marcar asistencia en horarios pasados con reservas</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Seleccionar Horario</CardTitle>
                    <CardDescription>Elige un horario para marcar la asistencia</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-2">
                        {eligibleHorarios.map(horario => {
                            const fecha = new Date(horario.fecha)
                            const horaInicio = new Date(horario.hora_inicio)
                            const horaFin = new Date(horario.hora_fin)

                            return (
                                <button
                                    key={horario.id}
                                    onClick={() => setSelectedHorario(horario.id)}
                                    className={`p-4 border rounded-lg text-left transition-all hover:shadow-md ${selectedHorario === horario.id
                                            ? 'border-primary bg-primary/5 shadow-md'
                                            : 'hover:border-primary/50'
                                        }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium">
                                                {fecha.toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {horaInicio.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} -
                                                {horaFin.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <Badge variant="secondary">
                                            {horario.reservas.length} estudiante{horario.reservas.length !== 1 ? 's' : ''}
                                        </Badge>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </CardContent>
            </Card>

            {currentHorario && (
                <Card className="fade-in">
                    <CardHeader>
                        <CardTitle>Marcar Asistencia</CardTitle>
                        <CardDescription>
                            Registra la asistencia de los estudiantes para este horario
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {currentHorario.reservas.map(reserva => {
                            const existingAttendance = currentHorario.asistencias.find(
                                a => a.id_estudiantes === reserva.estudiante.id
                            )
                            const currentData = attendanceData[reserva.estudiante.id] || {
                                presente: existingAttendance?.presente || 'si',
                                observacion: existingAttendance?.observacion || ''
                            }

                            return (
                                <div key={reserva.id} className="p-4 border rounded-lg space-y-3">
                                    <div className="flex justify-between items-center">
                                        <p className="font-medium">
                                            {reserva.estudiante.usuario.nombre} {reserva.estudiante.usuario.apellido}
                                        </p>
                                        {existingAttendance && (
                                            <Badge variant="outline" className="text-xs">
                                                Ya registrado
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant={currentData.presente === 'si' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => handleAttendanceChange(reserva.estudiante.id, 'si')}
                                            className={currentData.presente === 'si' ? 'bg-success hover:bg-success/90' : ''}
                                        >
                                            <CheckCircle className="h-4 w-4 mr-1" />
                                            Presente
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={currentData.presente === 'no' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => handleAttendanceChange(reserva.estudiante.id, 'no')}
                                            className={currentData.presente === 'no' ? 'bg-destructive hover:bg-destructive/90' : ''}
                                        >
                                            <XCircle className="h-4 w-4 mr-1" />
                                            Ausente
                                        </Button>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={`obs-${reserva.id}`} className="text-sm">
                                            Observación (opcional)
                                        </Label>
                                        <Textarea
                                            id={`obs-${reserva.id}`}
                                            value={currentData.observacion}
                                            onChange={(e) => handleObservationChange(reserva.estudiante.id, e.target.value)}
                                            placeholder="Agregar nota sobre la asistencia..."
                                            rows={2}
                                            maxLength={30}
                                            className="text-sm"
                                        />
                                    </div>
                                </div>
                            )
                        })}

                        <Button
                            onClick={handleSaveAttendance}
                            disabled={isPending || Object.keys(attendanceData).length === 0}
                            className="w-full gradient-unal text-white"
                        >
                            {isPending ? 'Guardando...' : 'Guardar Asistencia'}
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
