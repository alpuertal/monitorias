'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Star } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Evaluacion {
    id: number
    calificacion: number
    comentario: string | null
    estudiante: {
        usuario: {
            nombre: string
            apellido: string
        }
    }
    reserva: {
        horario: {
            fecha: Date
        }
    }
}

interface MonitorEvaluationsProps {
    evaluations: Evaluacion[]
}

export function MonitorEvaluations({ evaluations }: MonitorEvaluationsProps) {
    if (evaluations.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Evaluaciones Recibidas</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground text-center py-4">
                        Aún no has recibido evaluaciones
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Evaluaciones Recibidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {evaluations.map((evaluacion) => (
                    <div key={evaluacion.id} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="font-medium">
                                {evaluacion.estudiante.usuario.nombre} {evaluacion.estudiante.usuario.apellido}
                            </span>
                            <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-4 w-4 ${i < evaluacion.calificacion
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                            }`}
                                    />
                                ))}
                                <span className="ml-2 text-sm font-semibold">
                                    {evaluacion.calificacion.toFixed(1)}
                                </span>
                            </div>
                        </div>
                        {evaluacion.comentario && (
                            <p className="text-sm text-muted-foreground italic">
                                "{evaluacion.comentario}"
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            {format(new Date(evaluacion.reserva.horario.fecha), 'PPP', { locale: es })}
                        </p>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
