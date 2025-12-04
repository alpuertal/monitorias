'use client'

import { useState, useTransition } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createAsignatura } from '@/lib/actions/admin-actions'
import { toast } from '@/hooks/use-toast'
import { BookOpen } from 'lucide-react'

export function CreateAsignaturaDialog() {
    const [open, setOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [formData, setFormData] = useState({
        nombre: '',
        codigo: '',
        creditos: ''
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        startTransition(async () => {
            try {
                const result = await createAsignatura({
                    nombre: formData.nombre,
                    codigo: formData.codigo,
                    creditos: parseInt(formData.creditos)
                })

                if (result.success) {
                    toast({
                        title: '¡Asignatura creada!',
                        description: `${formData.nombre} ha sido creada exitosamente.`,
                    })
                    setOpen(false)
                    setFormData({ nombre: '', codigo: '', creditos: '' })
                } else {
                    toast({
                        title: 'Error',
                        description: result.error || 'No se pudo crear la asignatura',
                        variant: 'destructive'
                    })
                }
            } catch (error: any) {
                toast({
                    title: 'Error',
                    description: error.message || 'Error al crear asignatura',
                    variant: 'destructive'
                })
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gradient-gold text-white btn-premium" suppressHydrationWarning>
                    <BookOpen className="mr-2 h-4 w-4" />
                    Crear Asignatura
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Crear Nueva Asignatura</DialogTitle>
                    <DialogDescription>
                        Completa la información para crear una nueva asignatura.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nombre">Nombre de la Asignatura *</Label>
                        <Input
                            id="nombre"
                            value={formData.nombre}
                            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            required
                            placeholder="Cálculo Diferencial"
                            maxLength={30}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="codigo">Código *</Label>
                            <Input
                                id="codigo"
                                value={formData.codigo}
                                onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                                required
                                placeholder="MAT-101"
                                maxLength={20}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="creditos">Créditos *</Label>
                            <Input
                                id="creditos"
                                type="number"
                                value={formData.creditos}
                                onChange={(e) => setFormData({ ...formData, creditos: e.target.value })}
                                required
                                placeholder="4"
                                min="1"
                                max="10"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending} className="gradient-gold text-white">
                            {isPending ? 'Creando...' : 'Crear Asignatura'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
