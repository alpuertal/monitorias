'use client'

import { useState, useTransition } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createEvaluation } from '@/lib/actions/estudiante-actions'
import { toast } from '@/hooks/use-toast'
import { Star } from 'lucide-react'

interface Props {
    open: boolean
    onOpenChange: (open: boolean) => void
    reservaId: number
    monitorName: string
}

export function EvaluationDialog({ open, onOpenChange, reservaId, monitorName }: Props) {
    const [isPending, startTransition] = useTransition()
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [comentario, setComentario] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (rating === 0) {
            toast({
                title: 'Error',
                description: 'Por favor selecciona una calificación',
                variant: 'destructive'
            })
            return
        }

        startTransition(async () => {
            try {
                await createEvaluation({
                    id_reservas: reservaId,
                    calificacion: rating,
                    comentario: comentario || undefined
                })

                toast({
                    title: '¡Evaluación enviada!',
                    description: 'Tu evaluación ha sido registrada exitosamente.',
                })

                onOpenChange(false)
                setRating(0)
                setComentario('')
            } catch (error: any) {
                toast({
                    title: 'Error',
                    description: error.message || 'Error al enviar evaluación',
                    variant: 'destructive'
                })
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Evaluar Monitoría</DialogTitle>
                    <DialogDescription>
                        Califica tu experiencia con {monitorName}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Star Rating */}
                    <div className="space-y-2">
                        <Label>Calificación *</Label>
                        <div className="flex gap-2 justify-center py-4">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="transition-transform hover:scale-110 focus:outline-none"
                                >
                                    <Star
                                        className={`h-10 w-10 transition-colors ${star <= (hoverRating || rating)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-center text-sm text-muted-foreground">
                            {rating === 0 && 'Selecciona una calificación'}
                            {rating === 1 && 'Muy malo'}
                            {rating === 2 && 'Malo'}
                            {rating === 3 && 'Regular'}
                            {rating === 4 && 'Bueno'}
                            {rating === 5 && 'Excelente'}
                        </p>
                    </div>

                    {/* Comment */}
                    <div className="space-y-2">
                        <Label htmlFor="comentario">Comentario (opcional)</Label>
                        <Textarea
                            id="comentario"
                            value={comentario}
                            onChange={(e) => setComentario(e.target.value)}
                            placeholder="Comparte tu experiencia con esta monitoría..."
                            rows={4}
                            maxLength={300}
                        />
                        <p className="text-xs text-muted-foreground text-right">
                            {comentario.length}/300 caracteres
                        </p>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending || rating === 0}
                            className="gradient-unal text-white"
                        >
                            {isPending ? 'Enviando...' : 'Enviar Evaluación'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
