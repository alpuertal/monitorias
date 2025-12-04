'use client'

import { useState, useTransition } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createUser } from '@/lib/actions/admin-actions'
import { toast } from '@/hooks/use-toast'
import { UserPlus } from 'lucide-react'

export function CreateUserDialog() {
    const [open, setOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [rol, setRol] = useState<string>('estudiante')
    const [formData, setFormData] = useState({
        correo_electronico: '',
        contrasena: '',
        nombre: '',
        apellido: '',
        documento: '',
        carrera: '',
        departamento: '',
        oficina: ''
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        startTransition(async () => {
            try {
                const data: any = {
                    correo_electronico: formData.correo_electronico,
                    contrasena: formData.contrasena,
                    nombre: formData.nombre,
                    apellido: formData.apellido,
                    documento: formData.documento,
                    rol: rol as any
                }

                if (rol === 'estudiante') {
                    data.carrera = formData.carrera
                } else if (rol === 'docente') {
                    data.departamento = formData.departamento
                    data.oficina = formData.oficina
                }

                const result = await createUser(data)

                if (result.success) {
                    toast({
                        title: '¡Usuario creado!',
                        description: `${formData.nombre} ${formData.apellido} ha sido creado exitosamente.`,
                    })
                    setOpen(false)
                    setFormData({
                        correo_electronico: '',
                        contrasena: '',
                        nombre: '',
                        apellido: '',
                        documento: '',
                        carrera: '',
                        departamento: '',
                        oficina: ''
                    })
                } else {
                    toast({
                        title: 'Error',
                        description: result.error || 'No se pudo crear el usuario',
                        variant: 'destructive'
                    })
                }
            } catch (error: any) {
                toast({
                    title: 'Error',
                    description: error.message || 'Error al crear usuario',
                    variant: 'destructive'
                })
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gradient-unal text-white btn-premium" suppressHydrationWarning>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Crear Usuario
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto custom-scrollbar">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Crear Nuevo Usuario</DialogTitle>
                    <DialogDescription>
                        Completa la información para crear un nuevo usuario en el sistema.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="nombre">Nombre *</Label>
                            <Input
                                id="nombre"
                                value={formData.nombre}
                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                required
                                placeholder="Juan"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="apellido">Apellido *</Label>
                            <Input
                                id="apellido"
                                value={formData.apellido}
                                onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                                required
                                placeholder="Pérez"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="correo">Correo Electrónico *</Label>
                        <Input
                            id="correo"
                            type="email"
                            value={formData.correo_electronico}
                            onChange={(e) => setFormData({ ...formData, correo_electronico: e.target.value })}
                            required
                            placeholder="usuario@unal.edu.co"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="documento">Documento *</Label>
                            <Input
                                id="documento"
                                type="text"
                                value={formData.documento}
                                onChange={(e) => setFormData({ ...formData, documento: e.target.value })}
                                required
                                placeholder="1000000000"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contrasena">Contraseña *</Label>
                            <Input
                                id="contrasena"
                                type="password"
                                value={formData.contrasena}
                                onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })}
                                required
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="rol">Rol *</Label>
                        <Select value={rol} onValueChange={setRol}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un rol" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="estudiante">Estudiante</SelectItem>
                                <SelectItem value="monitor">Monitor</SelectItem>
                                <SelectItem value="docente">Docente</SelectItem>
                                <SelectItem value="admin">Administrador</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Campos condicionales según el rol */}
                    {rol === 'estudiante' && (
                        <div className="space-y-2 fade-in">
                            <Label htmlFor="carrera">Carrera *</Label>
                            <Input
                                id="carrera"
                                value={formData.carrera}
                                onChange={(e) => setFormData({ ...formData, carrera: e.target.value })}
                                required
                                placeholder="Ingeniería de Sistemas"
                            />
                        </div>
                    )}

                    {rol === 'docente' && (
                        <div className="grid grid-cols-2 gap-4 fade-in">
                            <div className="space-y-2">
                                <Label htmlFor="departamento">Departamento *</Label>
                                <Input
                                    id="departamento"
                                    value={formData.departamento}
                                    onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                                    required
                                    placeholder="Ingeniería de Sistemas"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="oficina">Oficina *</Label>
                                <Input
                                    id="oficina"
                                    value={formData.oficina}
                                    onChange={(e) => setFormData({ ...formData, oficina: e.target.value })}
                                    required
                                    placeholder="401-25"
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending} className="gradient-unal text-white">
                            {isPending ? 'Creando...' : 'Crear Usuario'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
