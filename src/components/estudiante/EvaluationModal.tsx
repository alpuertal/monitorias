'use client'

import { useState, useTransition } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createEvaluation } from "@/lib/actions/estudiante-actions"
import { toast } from "@/hooks/use-toast"
import { Star } from "lucide-react"

interface EvaluationModalProps {
    open: boolean
    reservaId: number | null
    onClose: () => void
}

export function EvaluationModal({ open, reservaId, onClose }: EvaluationModalProps) {
    const [rating, setRating] = useState(0)
    const [hoveredRating, setHoveredRating] = useState(0)
    const [comment, setComment] = useState('')
    const [isPending, startTransition] = useTransition()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (rating === 0) {
            toast({
                title: 'Error',
                description: 'Por favor selecciona una calificación',
                variant: 'destructive'
            })
            return
        }

        if (!reservaId) return

        startTransition(async () => {
            try {
                await createEvaluation({
                    id_reservas: reservaId,
                    calificacion: rating,
                    comentario: comment || undefined
                })

                toast({
                    title: 'Evaluación enviada',
                    description: 'Gracias por tu retroalimentación'
                })

                // Reset and close
                setRating(0)
                setComment('')
                onClose()
            } catch (error: any) {
                toast({
                    title: 'Error',
                    description: error.message || 'No se pudo enviar la evaluación',
                    variant: 'destructive'
                })
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Evaluar Monitor</DialogTitle>
                    <DialogDescription>
                        Comparte tu experiencia con esta monitoría
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Calificación</Label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoveredRating(star)}
                                    onMouseLeave={() => setHoveredRating(0)}
                                    className="focus:outline-none"
                                >
                                    <Star
                                        className={`h-8 w-8 transition-colors ${star <= (hoveredRating || rating)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="comment">Comentario (opcional)</Label>
                        <Textarea
                            id="comment"
                            placeholder="Comparte tu experiencia..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? 'Enviando...' : 'Enviar Evaluación'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
