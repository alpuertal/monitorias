'use server'

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { hashPassword } from "@/lib/auth/password"
import {
    createUserSchema,
    createAsignaturaSchema,
    assignDocenteSchema,
    assignMonitorSchema,
    type CreateUserInput,
    type CreateAsignaturaInput
} from "@/lib/validation"

export async function getStats() {
    const [
        totalUsuarios,
        monitoresActivos,
        totalAsignaturas,
        totalMonitorias,
        totalEstudiantes,
        totalDocentes
    ] = await Promise.all([
        prisma.usuario.count(),
        prisma.monitor.count({ where: { estado: 'activo' } }),
        prisma.asignatura.count(),
        prisma.horario.count(),
        prisma.estudiante.count(),
        prisma.docente.count()
    ])

    return {
        totalUsuarios,
        monitoresActivos,
        totalAsignaturas,
        totalMonitorias,
        totalEstudiantes,
        totalDocentes
    }
}

export async function getUsers() {
    const users = await prisma.usuario.findMany({
        include: {
            monitor: true,
            docente: true,
            estudiante: true
        },
        orderBy: {
            apellido: 'asc'
        }
    })
    return users
}

export async function toggleMonitorStatus(monitorId: number, currentStatus: string) {
    const newStatus = currentStatus === 'activo' ? 'inactivo' : 'activo'

    await prisma.monitor.update({
        where: { id: monitorId },
        data: { estado: newStatus }
    })

    revalidatePath('/admin')
    return { success: true }
}

export async function createUser(data: CreateUserInput) {
    console.log('createUser called with:', JSON.stringify(data, null, 2))
    try {
        // Validar datos
        const validated = createUserSchema.parse(data)
        console.log('Validation successful')

        // Hash de contraseña
        const hashedPassword = await hashPassword(validated.contrasena)
        console.log('Password hashed')

        // Crear usuario
        const usuario = await prisma.usuario.create({
            data: {
                correo_electronico: validated.correo_electronico,
                contrasena: hashedPassword,
                nombre: validated.nombre,
                apellido: validated.apellido,
                documento: validated.documento,
                rol: validated.rol
            }
        })
        console.log('User created in DB:', usuario.id)

        // Crear registro específico según el rol
        if (validated.rol === 'estudiante' && validated.carrera) {
            await prisma.estudiante.create({
                data: {
                    id_usuarios: usuario.id,
                    carrera: validated.carrera
                }
            })
            console.log('Student profile created')
        } else if (validated.rol === 'monitor') {
            await prisma.monitor.create({
                data: {
                    id_usuarios: usuario.id,
                    estado: 'activo'
                }
            })
            console.log('Monitor profile created')
        } else if (validated.rol === 'docente' && validated.departamento && validated.oficina) {
            await prisma.docente.create({
                data: {
                    id_usuarios: usuario.id,
                    departamento: validated.departamento,
                    oficina: validated.oficina
                }
            })
            console.log('Docente profile created')
        }

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error in createUser:', error)
        if (error.code === 'P2002') {
            return { success: false, error: 'El correo electrónico ya está registrado' }
        }
        return { success: false, error: error.message || 'Error al crear usuario' }
    }
}

export async function deleteUser(userId: number) {
    try {
        // Eliminar registros relacionados primero
        const usuario = await prisma.usuario.findUnique({
            where: { id: userId },
            include: {
                estudiante: true,
                monitor: true,
                docente: true
            }
        })

        if (!usuario) {
            return { success: false, error: 'Usuario no encontrado' }
        }

        // Eliminar según el rol
        if (usuario.estudiante) {
            await prisma.estudiante.delete({ where: { id: usuario.estudiante.id } })
        } else if (usuario.monitor) {
            await prisma.monitor.delete({ where: { id: usuario.monitor.id } })
        } else if (usuario.docente) {
            await prisma.docente.delete({ where: { id: usuario.docente.id } })
        }

        // Eliminar usuario
        await prisma.usuario.delete({ where: { id: userId } })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error deleting user:', error)
        return { success: false, error: error.message || 'Error al eliminar usuario' }
    }
}

export async function updateUser(userId: number, data: Partial<CreateUserInput>) {
    try {
        const updateData: any = {
            nombre: data.nombre,
            apellido: data.apellido,
            correo_electronico: data.correo_electronico,
        }

        if (data.contrasena) {
            updateData.contrasena = await hashPassword(data.contrasena)
        }

        await prisma.usuario.update({
            where: { id: userId },
            data: updateData
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error updating user:', error)
        return { success: false, error: error.message || 'Error al actualizar usuario' }
    }
}

export async function getAsignaturas() {
    const asignaturas = await prisma.asignatura.findMany({
        include: {
            asignaturas_docentes: {
                include: {
                    docente: {
                        include: {
                            usuario: true
                        }
                    }
                }
            },
            asignaturas_monitores: {
                include: {
                    monitor: {
                        include: {
                            usuario: true
                        }
                    }
                }
            }
        },
        orderBy: {
            nombre: 'asc'
        }
    })
    return asignaturas
}

export async function createAsignatura(data: CreateAsignaturaInput) {
    try {
        const validated = createAsignaturaSchema.parse(data)

        const asignatura = await prisma.asignatura.create({
            data: validated
        })

        revalidatePath('/admin')
        return { success: true, data: asignatura }
    } catch (error: any) {
        console.error('Error creating asignatura:', error)
        return { success: false, error: error.message || 'Error al crear asignatura' }
    }
}

export async function deleteAsignatura(asignaturaId: number) {
    try {
        await prisma.asignatura.delete({
            where: { id: asignaturaId }
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error deleting asignatura:', error)
        return { success: false, error: error.message || 'Error al eliminar asignatura' }
    }
}

export async function assignDocenteToAsignatura(docenteId: number, asignaturaId: number) {
    try {
        const validated = assignDocenteSchema.parse({
            id_docentes: docenteId,
            id_asignaturas: asignaturaId
        })

        // Verificar si ya existe la asignación
        const existing = await prisma.asignaturaDocente.findFirst({
            where: {
                id_docentes: validated.id_docentes,
                id_asignaturas: validated.id_asignaturas
            }
        })

        if (existing) {
            return { success: false, error: 'El docente ya está asignado a esta asignatura' }
        }

        await prisma.asignaturaDocente.create({
            data: validated
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error assigning docente:', error)
        return { success: false, error: error.message || 'Error al asignar docente' }
    }
}

export async function removeDocenteFromAsignatura(assignmentId: number) {
    try {
        await prisma.asignaturaDocente.delete({
            where: { id: assignmentId }
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error removing docente:', error)
        return { success: false, error: error.message || 'Error al remover docente' }
    }
}

export async function assignMonitorToAsignatura(monitorId: number, asignaturaId: number) {
    try {
        const validated = assignMonitorSchema.parse({
            id_monitores: monitorId,
            id_asignaturas: asignaturaId
        })

        // Verificar si ya existe la asignación
        const existing = await prisma.asignaturaMonitor.findFirst({
            where: {
                id_monitores: validated.id_monitores,
                id_asignaturas: validated.id_asignaturas
            }
        })

        if (existing) {
            return { success: false, error: 'El monitor ya está asignado a esta asignatura' }
        }

        await prisma.asignaturaMonitor.create({
            data: validated
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error assigning monitor:', error)
        return { success: false, error: error.message || 'Error al asignar monitor' }
    }
}

export async function removeMonitorFromAsignatura(assignmentId: number) {
    try {
        await prisma.asignaturaMonitor.delete({
            where: { id: assignmentId }
        })

        revalidatePath('/admin')
        return { success: true }
    } catch (error: any) {
        console.error('Error removing monitor:', error)
        return { success: false, error: error.message || 'Error al remover monitor' }
    }
}

export async function getDocentes() {
    const docentes = await prisma.docente.findMany({
        include: {
            usuario: true
        },
        orderBy: {
            usuario: {
                apellido: 'asc'
            }
        }
    })
    return docentes
}

export async function getMonitores() {
    const monitores = await prisma.monitor.findMany({
        include: {
            usuario: true
        },
        where: {
            estado: 'activo'
        },
        orderBy: {
            usuario: {
                apellido: 'asc'
            }
        }
    })
    return monitores
}

// Get monitor performance report with real worked hours and ratings
export async function getMonitorPerformanceReport() {
    const monitores = await prisma.monitor.findMany({
        include: {
            usuario: true,
            horarios: {
                include: {
                    asistencias: {
                        where: {
                            presente: 'si' // Solo contar asistencias confirmadas
                        }
                    }
                }
            },
            evaluaciones: {
                select: {
                    calificacion: true
                }
            }
        },
        orderBy: {
            usuario: {
                apellido: 'asc'
            }
        }
    })

    // Calcular estadísticas para cada monitor
    const report = monitores.map(monitor => {
        // Calcular horas reales trabajadas (solo de horarios con asistencia)
        let totalHours = 0
        let sessionCount = 0

        monitor.horarios.forEach(horario => {
            // Solo contar si hubo al menos una asistencia confirmada
            if (horario.asistencias.length > 0) {
                const inicio = new Date(horario.hora_inicio)
                const fin = new Date(horario.hora_fin)
                const hours = (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60)
                totalHours += hours
                sessionCount++
            }
        })

        // Calcular calificación promedio
        const ratings = monitor.evaluaciones.map(e => e.calificacion)
        const avgRating = ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
            : 0

        return {
            id: monitor.id,
            nombre: monitor.usuario.nombre,
            apellido: monitor.usuario.apellido,
            correo: monitor.usuario.correo_electronico,
            estado: monitor.estado,
            horasTrabajadas: Math.round(totalHours * 10) / 10, // Redondear a 1 decimal
            sesionesCompletadas: sessionCount,
            calificacionPromedio: Math.round(avgRating * 10) / 10,
            totalEvaluaciones: ratings.length
        }
    })

    // Ordenar por horas trabajadas (descendente)
    return report.sort((a, b) => b.horasTrabajadas - a.horasTrabajadas)
}

