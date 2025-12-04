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
import { cancelReservation } from "@/lib/actions/estudiante-actions"
import { useState, useTransition } from "react"
import { toast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { X, Star, Calendar, Clock } from "lucide-react"
import { EvaluationDialog } from "./EvaluationDialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Reserva {
    id: number
    fecha_reserva: Date
    horario: {
        id: number
        fecha: Date
        hora_inicio: Date
        hora_fin: Date
        monitor: {
            usuario: {
                nombre: string
                apellido: string
            }
            asignaturas_monitores: Array<{
                asignatura: {
                    nombre: string
                }
            }>
        }
    }
    evaluaciones: any[]
}

interface MyReservationsProps {
    reservations: Reserva[]
}

export function MyReservations({ reservations }: MyReservationsProps) {
    const [isPending, startTransition] = useTransition()
    const [evaluationDialog, setEvaluationDialog] = useState<{
        open: boolean
        reservaId: number | null
        monitorName: string
    }>({
        open: false,
        reservaId: null,
        monitorName: ''
    })
    const [cancelDialog, setCancelDialog] = useState<{
        open: boolean
        reservaId: number | null
    }>({
        open: false,
        reservaId: null
    })

    const handleCancel = () => {
        if (!cancelDialog.reservaId) return

        startTransition(async () => {
            try {
                await cancelReservation(cancelDialog.reservaId!)
                toast({
                    title: "Reserva cancelada",
                    description: "La reserva ha sido cancelada exitosamente."
                })
                setCancelDialog({ open: false, reservaId: null })
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error.message || "No se pudo cancelar la reserva.",
                    variant: "destructive"
                })
            }
        })
    }

    const canCancel = (reserva: Reserva) => {
        return new Date(reserva.horario.fecha) > new Date()
    }

    const canEvaluate = (reserva: Reserva) => {
        return new Date(reserva.horario.fecha) < new Date() && reserva.evaluaciones.length === 0
    }

    const getStatusBadge = (reserva: Reserva) => {
        const isPast = new Date(reserva.horario.fecha) < new Date()
        const hasEvaluation = reserva.evaluaciones.length > 0

        if (hasEvaluation) {
            return <Badge variant="success" className="bg-green-100 text-green-800">Evaluada</Badge>
        }
        if (isPast) {
            return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pendiente evaluación</Badge>
        }
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Próxima</Badge>
    }

    return (
        <>
            <div className="rounded-lg border shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead>Monitor</TableHead>
                            <TableHead>Asignatura</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Hora</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {reservations.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12">
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-12 w-12 opacity-50" />
                                        <p className="font-medium">No tienes reservas</p>
                                        <p className="text-sm">Busca horarios disponibles para reservar una monitoría</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            reservations.map((reserva) => {
                                const monitorName = `${reserva.horario.monitor.usuario.nombre} ${reserva.horario.monitor.usuario.apellido}`

                                return (
                                    <TableRow key={reserva.id} className="hover:bg-muted/50 transition-colors">
                                        <TableCell className="font-medium">
                                            {monitorName}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {reserva.horario.monitor.asignaturas_monitores[0]?.asignatura.nombre || 'N/A'}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                {format(new Date(reserva.horario.fecha), 'PPP', { locale: es })}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                {format(new Date(reserva.horario.hora_inicio), 'HH:mm')} - {format(new Date(reserva.horario.hora_fin), 'HH:mm')}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getStatusBadge(reserva)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                {canCancel(reserva) && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={isPending}
                                                        onClick={() => setCancelDialog({ open: true, reservaId: reserva.id })}
                                                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    >
                                                        <X className="h-4 w-4 mr-1" />
                                                        Cancelar
                                                    </Button>
                                                )}
                                                {canEvaluate(reserva) && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setEvaluationDialog({
                                                            open: true,
                                                            reservaId: reserva.id,
                                                            monitorName
                                                        })}
                                                        className="gradient-gold text-white border-0"
                                                    >
                                                        <Star className="h-4 w-4 mr-1" />
                                                        Evaluar
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Evaluation Dialog */}
            {evaluationDialog.reservaId && (
                <EvaluationDialog
                    open={evaluationDialog.open}
                    onOpenChange={(open) => setEvaluationDialog({ open, reservaId: null, monitorName: '' })}
                    reservaId={evaluationDialog.reservaId}
                    monitorName={evaluationDialog.monitorName}
                />
            )}

            {/* Cancel Confirmation Dialog */}
            <AlertDialog open={cancelDialog.open} onOpenChange={(open) => setCancelDialog({ open, reservaId: null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Cancelar reserva?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. La reserva será cancelada y el horario quedará disponible para otros estudiantes.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>No, mantener</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleCancel}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Sí, cancelar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
