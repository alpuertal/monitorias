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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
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
import { createReservation } from "@/lib/actions/estudiante-actions"
import { useState, useTransition } from "react"
import { toast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Clock, BookOpen } from "lucide-react"

interface Horario {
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
                id: number
                nombre: string
            }
        }>
    }
}

interface Asignatura {
    id: number
    nombre: string
}

interface AvailableSchedulesProps {
    schedules: Horario[]
    asignaturas: Asignatura[]
}

export function AvailableSchedules({ schedules, asignaturas }: AvailableSchedulesProps) {
    const [isPending, startTransition] = useTransition()
    const [selectedAsignatura, setSelectedAsignatura] = useState<string>('all')
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean
        horarioId: number | null
        monitorName: string
    }>({
        open: false,
        horarioId: null,
        monitorName: ''
    })

    const handleReserve = () => {
        if (!confirmDialog.horarioId) return

        startTransition(async () => {
            try {
                await createReservation(confirmDialog.horarioId!)
                toast({
                    title: "¡Reserva exitosa!",
                    description: "La monitoría ha sido reservada correctamente."
                })
                setConfirmDialog({ open: false, horarioId: null, monitorName: '' })
            } catch (error: any) {
                toast({
                    title: "Error",
                    description: error.message || "No se pudo realizar la reserva.",
                    variant: "destructive"
                })
            }
        })
    }

    const filteredSchedules = selectedAsignatura === 'all'
        ? schedules
        : schedules.filter(h =>
            h.monitor.asignaturas_monitores.some(am => am.asignatura.id === parseInt(selectedAsignatura))
        )

    return (
        <>
            <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <label className="text-sm font-medium">Filtrar por asignatura:</label>
                    <Select value={selectedAsignatura} onValueChange={setSelectedAsignatura}>
                        <SelectTrigger className="w-[250px]">
                            <SelectValue placeholder="Todas las asignaturas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas las asignaturas</SelectItem>
                            {asignaturas.map((asig) => (
                                <SelectItem key={asig.id} value={asig.id.toString()}>
                                    {asig.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <span className="ml-auto text-sm text-muted-foreground">
                        {filteredSchedules.length} horarios disponibles
                    </span>
                </div>

                <div className="rounded-lg border shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50">
                                <TableHead>Monitor</TableHead>
                                <TableHead>Asignatura</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Hora</TableHead>
                                <TableHead className="text-right">Acción</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredSchedules.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12">
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Calendar className="h-12 w-12 opacity-50" />
                                            <p className="font-medium">No hay horarios disponibles</p>
                                            <p className="text-sm">
                                                {selectedAsignatura !== 'all'
                                                    ? 'Intenta seleccionar otra asignatura'
                                                    : 'Los monitores aún no han creado horarios'
                                                }
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredSchedules.map((horario) => {
                                    const monitorName = `${horario.monitor.usuario.nombre} ${horario.monitor.usuario.apellido}`

                                    return (
                                        <TableRow key={horario.id} className="hover:bg-muted/50 transition-colors">
                                            <TableCell className="font-medium">
                                                {monitorName}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {horario.monitor.asignaturas_monitores.map((am) => (
                                                        <Badge key={am.asignatura.id} variant="secondary" className="bg-primary/10 text-primary">
                                                            {am.asignatura.nombre}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    {format(new Date(horario.fecha), 'PPP', { locale: es })}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                                    {format(new Date(horario.hora_inicio), 'HH:mm')} - {format(new Date(horario.hora_fin), 'HH:mm')}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    size="sm"
                                                    disabled={isPending}
                                                    onClick={() => setConfirmDialog({
                                                        open: true,
                                                        horarioId: horario.id,
                                                        monitorName
                                                    })}
                                                    className="gradient-unal text-white btn-premium"
                                                >
                                                    Reservar
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Confirmation Dialog */}
            <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog({ open, horarioId: null, monitorName: '' })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Reserva</AlertDialogTitle>
                        <AlertDialogDescription>
                            ¿Deseas reservar esta monitoría con <span className="font-semibold">{confirmDialog.monitorName}</span>?
                            <br /><br />
                            Podrás cancelarla antes de la fecha programada si es necesario.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleReserve}
                            className="gradient-unal text-white"
                        >
                            Confirmar Reserva
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
