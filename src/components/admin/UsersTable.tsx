'use client'

import { useState } from 'react'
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
import { Input } from "@/components/ui/input"
import { toggleMonitorStatus, deleteUser } from "@/lib/actions/admin-actions"
import { useTransition } from "react"
import { toast } from "@/hooks/use-toast"
import { Search, Trash2, Power, PowerOff } from "lucide-react"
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

interface User {
    id: number
    nombre: string
    apellido: string
    correo_electronico: string
    documento: number
    rol: string
    monitor?: {
        id: number
        estado: string
    } | null
    docente?: {
        departamento: string
        oficina: string
    } | null
    estudiante?: {
        carrera: string
    } | null
}

interface UsersTableProps {
    users: User[]
}

export function UsersTable({ users }: UsersTableProps) {
    const [isPending, startTransition] = useTransition()
    const [searchTerm, setSearchTerm] = useState('')
    const [filterRol, setFilterRol] = useState<string>('all')
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<User | null>(null)

    const handleToggleStatus = (monitorId: number, currentStatus: string) => {
        startTransition(async () => {
            try {
                await toggleMonitorStatus(monitorId, currentStatus)
                toast({
                    title: "Estado actualizado",
                    description: `El monitor ha sido ${currentStatus === 'activo' ? 'desactivado' : 'activado'} exitosamente.`,
                })
            } catch (error) {
                toast({
                    title: "Error",
                    description: "No se pudo actualizar el estado del monitor.",
                    variant: "destructive",
                })
            }
        })
    }

    const handleDeleteUser = () => {
        if (!userToDelete) return

        startTransition(async () => {
            try {
                const result = await deleteUser(userToDelete.id)
                if (result.success) {
                    toast({
                        title: "Usuario eliminado",
                        description: `${userToDelete.nombre} ${userToDelete.apellido} ha sido eliminado.`,
                    })
                    setDeleteDialogOpen(false)
                    setUserToDelete(null)
                } else {
                    toast({
                        title: "Error",
                        description: result.error || "No se pudo eliminar el usuario.",
                        variant: "destructive",
                    })
                }
            } catch (error) {
                toast({
                    title: "Error",
                    description: "Error al eliminar usuario.",
                    variant: "destructive",
                })
            }
        })
    }

    // Filter users
    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.correo_electronico.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.documento.toString().includes(searchTerm)

        const matchesRol = filterRol === 'all' || user.rol === filterRol

        return matchesSearch && matchesRol
    })

    const getRolBadgeVariant = (rol: string) => {
        switch (rol) {
            case 'admin': return 'default'
            case 'monitor': return 'secondary'
            case 'docente': return 'outline'
            case 'estudiante': return 'secondary'
            default: return 'secondary'
        }
    }

    return (
        <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por nombre, correo o documento..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <div className="flex gap-2">
                    <Button
                        variant={filterRol === 'all' ? 'default' : 'outline'}
                        onClick={() => setFilterRol('all')}
                        size="sm"
                    >
                        Todos
                    </Button>
                    <Button
                        variant={filterRol === 'estudiante' ? 'default' : 'outline'}
                        onClick={() => setFilterRol('estudiante')}
                        size="sm"
                    >
                        Estudiantes
                    </Button>
                    <Button
                        variant={filterRol === 'monitor' ? 'default' : 'outline'}
                        onClick={() => setFilterRol('monitor')}
                        size="sm"
                    >
                        Monitores
                    </Button>
                    <Button
                        variant={filterRol === 'docente' ? 'default' : 'outline'}
                        onClick={() => setFilterRol('docente')}
                        size="sm"
                    >
                        Docentes
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-lg border shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead>Nombre</TableHead>
                            <TableHead>Correo</TableHead>
                            <TableHead>Documento</TableHead>
                            <TableHead>Rol</TableHead>
                            <TableHead>Información Adicional</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No se encontraron usuarios
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id} className="hover:bg-muted/50 transition-colors">
                                    <TableCell className="font-medium">
                                        {user.nombre} {user.apellido}
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {user.correo_electronico}
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {user.documento}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={getRolBadgeVariant(user.rol)}>
                                            {user.rol}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {user.estudiante && `Carrera: ${user.estudiante.carrera}`}
                                        {user.docente && `Depto: ${user.docente.departamento}`}
                                        {user.monitor && 'Monitor'}
                                        {user.rol === 'admin' && 'Administrador'}
                                    </TableCell>
                                    <TableCell>
                                        {user.rol === 'monitor' && user.monitor && (
                                            <Badge variant={user.monitor.estado === 'activo' ? 'success' : 'destructive'}>
                                                {user.monitor.estado}
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            {user.rol === 'monitor' && user.monitor && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={isPending}
                                                    onClick={() => handleToggleStatus(user.monitor!.id, user.monitor!.estado)}
                                                    className="transition-all"
                                                >
                                                    {user.monitor.estado === 'activo' ? (
                                                        <><PowerOff className="h-4 w-4 mr-1" /> Desactivar</>
                                                    ) : (
                                                        <><Power className="h-4 w-4 mr-1" /> Activar</>
                                                    )}
                                                </Button>
                                            )}
                                            {user.rol !== 'admin' && (
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    disabled={isPending}
                                                    onClick={() => {
                                                        setUserToDelete(user)
                                                        setDeleteDialogOpen(true)
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. Se eliminará permanentemente a{' '}
                            <span className="font-semibold">
                                {userToDelete?.nombre} {userToDelete?.apellido}
                            </span>{' '}
                            del sistema.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteUser}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Results count */}
            <div className="text-sm text-muted-foreground text-center">
                Mostrando {filteredUsers.length} de {users.length} usuarios
            </div>
        </div>
    )
}
