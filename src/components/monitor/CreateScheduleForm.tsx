'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createSchedule } from '@/lib/actions/monitor-actions'
import { toast } from '@/hooks/use-toast'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export function CreateScheduleForm() {
    const [date, setDate] = useState<Date>()
    const [horaInicio, setHoraInicio] = useState('')
    const [horaFin, setHoraFin] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!date || !horaInicio || !horaFin) {
            toast({
                title: 'Error',
                description: 'Por favor completa todos los campos',
                variant: 'destructive'
            })
            return
        }

        setLoading(true)
        try {
            // Create Date objects for times
            const [horaI, minI] = horaInicio.split(':')
            const [horaF, minF] = horaFin.split(':')

            const inicio = new Date(date)
            inicio.setHours(parseInt(horaI), parseInt(minI), 0, 0)

            const fin = new Date(date)
            fin.setHours(parseInt(horaF), parseInt(minF), 0, 0)

            if (fin <= inicio) {
                toast({
                    title: 'Error',
                    description: 'La hora de fin debe ser posterior a la hora de inicio',
                    variant: 'destructive'
                })
                return
            }

            await createSchedule({
                fecha: date,
                hora_inicio: inicio,
                hora_fin: fin
            })

            toast({
                title: 'Éxito',
                description: 'Horario creado correctamente'
            })

            // Reset form
            setDate(undefined)
            setHoraInicio('')
            setHoraFin('')
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'No se pudo crear el horario',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg">
            <h3 className="font-semibold text-lg">Crear Nuevo Horario</h3>

            <div className="space-y-2">
                <Label>Fecha</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className={cn(
                                'w-full justify-start text-left font-normal',
                                !date && 'text-muted-foreground'
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, 'PPP', { locale: es }) : 'Selecciona una fecha'}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            disabled={(date) => date < new Date()}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="hora-inicio">Hora Inicio</Label>
                    <Input
                        id="hora-inicio"
                        type="time"
                        value={horaInicio}
                        onChange={(e) => setHoraInicio(e.target.value)}
                        required
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="hora-fin">Hora Fin</Label>
                    <Input
                        id="hora-fin"
                        type="time"
                        value={horaFin}
                        onChange={(e) => setHoraFin(e.target.value)}
                        required
                    />
                </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Creando...' : 'Crear Horario'}
            </Button>
        </form>
    )
}
