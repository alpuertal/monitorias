'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { assignDocenteToAsignatura, assignMonitorToAsignatura, removeDocenteFromAsignatura, removeMonitorFromAsignatura } from '@/lib/actions/admin-actions'
import { toast } from '@/hooks/use-toast'
import { X, UserPlus } from 'lucide-react'

interface Asignatura {
    id: number
    nombre: string
    codigo: string
    creditos: number
    asignaturas_docentes: Array<{
        id: number
        docente: {
            id: number
            usuario: {
                nombre: string
                apellido: string
            }
        }
    }>
    asignaturas_monitores: Array<{
        id: number
        monitor: {
            id: number
            usuario: {
                nombre: string
                apellido: string
            }
        }
    }>
}

interface Docente {
    id: number
    usuario: {
        nombre: string
        apellido: string
    }
}

interface Monitor {
    id: number
    usuario: {
        nombre: string
        apellido: string
    }
}

interface Props {
    asignaturas: Asignatura[]
    docentes: Docente[]
    monitores: Monitor[]
}

export function AssignmentsManager({ asignaturas, docentes, monitores }: Props) {
    const [isPending, startTransition] = useTransition()
    const [selectedAsignatura, setSelectedAsignatura] = useState<number | null>(null)
    const [selectedDocente, setSelectedDocente] = useState<string>('')
    const [selectedMonitor, setSelectedMonitor] = useState<string>('')

    const currentAsignatura = asignaturas.find(a => a.id === selectedAsignatura)

    const handleAssignDocente = () => {
        if (!selectedAsignatura || !selectedDocente) return

        startTransition(async () => {
            const result = await assignDocenteToAsignatura(parseInt(selectedDocente), selectedAsignatura)
            if (result.success) {
                toast({
                    title: '¡Docente asignado!',
                    description: 'El docente ha sido asignado a la asignatura exitosamente.',
                })
                setSelectedDocente('')
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'No se pudo asignar el docente',
                    variant: 'destructive'
                })
            }
        })
    }

    const handleAssignMonitor = () => {
        if (!selectedAsignatura || !selectedMonitor) return

        startTransition(async () => {
            const result = await assignMonitorToAsignatura(parseInt(selectedMonitor), selectedAsignatura)
            if (result.success) {
                toast({
                    title: '¡Monitor asignado!',
                    description: 'El monitor ha sido asignado a la asignatura exitosamente.',
                })
                setSelectedMonitor('')
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'No se pudo asignar el monitor',
                    variant: 'destructive'
                })
            }
        })
    }

    const handleRemoveDocente = (assignmentId: number) => {
        startTransition(async () => {
            const result = await removeDocenteFromAsignatura(assignmentId)
            if (result.success) {
                toast({
                    title: 'Docente removido',
                    description: 'El docente ha sido removido de la asignatura.',
                })
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'No se pudo remover el docente',
                    variant: 'destructive'
                })
            }
        })
    }

    const handleRemoveMonitor = (assignmentId: number) => {
        startTransition(async () => {
            const result = await removeMonitorFromAsignatura(assignmentId)
            if (result.success) {
                toast({
                    title: 'Monitor removido',
                    description: 'El monitor ha sido removido de la asignatura.',
                })
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'No se pudo remover el monitor',
                    variant: 'destructive'
                })
            }
        })
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Seleccionar Asignatura</CardTitle>
                    <CardDescription>Elige una asignatura para gestionar sus asignaciones</CardDescription>
                </CardHeader>
                <CardContent>
                    <Select value={selectedAsignatura?.toString()} onValueChange={(v) => setSelectedAsignatura(parseInt(v))}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona una asignatura" />
                        </SelectTrigger>
                        <SelectContent>
                            {asignaturas.map(asig => (
                                <SelectItem key={asig.id} value={asig.id.toString()}>
                                    {asig.codigo} - {asig.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {currentAsignatura && (
                <div className="grid md:grid-cols-2 gap-6 fade-in">
                    {/* Docentes */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Docentes Asignados</CardTitle>
                            <CardDescription>Gestiona los docentes de esta asignatura</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Select value={selectedDocente} onValueChange={setSelectedDocente}>
                                    <SelectTrigger className="flex-1">
                                        <SelectValue placeholder="Seleccionar docente" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {docentes.map(doc => (
                                            <SelectItem key={doc.id} value={doc.id.toString()}>
                                                {doc.usuario.nombre} {doc.usuario.apellido}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignDocente}
                                    disabled={!selectedDocente || isPending}
                                    className="gradient-unal text-white"
                                >
                                    <UserPlus className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {currentAsignatura.asignaturas_docentes.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No hay docentes asignados
                                    </p>
                                ) : (
                                    currentAsignatura.asignaturas_docentes.map(ad => (
                                        <div key={ad.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <span className="font-medium">
                                                {ad.docente.usuario.nombre} {ad.docente.usuario.apellido}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveDocente(ad.id)}
                                                disabled={isPending}
                                            >
                                                <X className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Monitores */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Monitores Asignados</CardTitle>
                            <CardDescription>Gestiona los monitores de esta asignatura</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Select value={selectedMonitor} onValueChange={setSelectedMonitor}>
                                    <SelectTrigger className="flex-1">
                                        <SelectValue placeholder="Seleccionar monitor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {monitores.map(mon => (
                                            <SelectItem key={mon.id} value={mon.id.toString()}>
                                                {mon.usuario.nombre} {mon.usuario.apellido}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignMonitor}
                                    disabled={!selectedMonitor || isPending}
                                    className="gradient-gold text-white"
                                >
                                    <UserPlus className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {currentAsignatura.asignaturas_monitores.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No hay monitores asignados
                                    </p>
                                ) : (
                                    currentAsignatura.asignaturas_monitores.map(am => (
                                        <div key={am.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <span className="font-medium">
                                                {am.monitor.usuario.nombre} {am.monitor.usuario.apellido}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveMonitor(am.id)}
                                                disabled={isPending}
                                            >
                                                <X className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
