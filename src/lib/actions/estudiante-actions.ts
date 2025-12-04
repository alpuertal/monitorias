'use server'

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/auth.config"
import { startOfDay } from "date-fns"

// Helper to combine date and time
function combineDateAndTime(date: Date, time: Date): Date {
    const combined = new Date(date)
    const timeObj = new Date(time)
    combined.setHours(timeObj.getHours(), timeObj.getMinutes(), 0, 0)
    return combined
}

// Get student ID from user session
async function getEstudianteId() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return null

    const usuario = await prisma.usuario.findUnique({
        where: { id: parseInt(session.user.id) },
        include: { estudiante: true }
    })

    return usuario?.estudiante?.id || null
}

// Get student stats
export async function getEstudianteStats() {
    const estudianteId = await getEstudianteId()
    if (!estudianteId) return null

    const today = startOfDay(new Date())

    const [
        monitoriasActivas,
        asistencias,
        evaluacionesPendientes
    ] = await Promise.all([
        prisma.reserva.count({
            where: {
                id_estudiantes: estudianteId,
                horario: {
                    fecha: {
                        gte: today
                    }
                }
            }
        }),
        prisma.asistencia.count({
            where: {
                id_estudiantes: estudianteId,
                presente: 'si'
            }
        }),
        prisma.reserva.count({
            where: {
                id_estudiantes: estudianteId,
                horario: {
                    fecha: {
                        lt: today
                    }
                },
                evaluaciones: {
                    none: {}
                }
            }
        })
    ])

    return {
        monitoriasActivas,
        asistencias,
        evaluacionesPendientes
    }
}

// Get available schedules
export async function getAvailableSchedules(asignaturaId?: number) {
    const today = startOfDay(new Date())

    const horarios = await prisma.horario.findMany({
        where: {
            fecha: {
                gte: today
            },
            ...(asignaturaId && {
                monitor: {
                    asignaturas_monitores: {
                        some: {
                            id_asignaturas: asignaturaId
                        }
                    }
                }
            }),
            reservas: {
                none: {} // Only show schedules without reservations
            }
        },
        include: {
            monitor: {
                include: {
                    usuario: true,
                    asignaturas_monitores: {
                        include: {
                            asignatura: true
                        }
                    }
                }
            }
        },
        orderBy: [
            { fecha: 'asc' },
            { hora_inicio: 'asc' }
        ]
    })

    return horarios
}

// Get all subjects
export async function getAsignaturas() {
    return await prisma.asignatura.findMany({
        orderBy: { nombre: 'asc' }
    })
}

// Create reservation
export async function createReservation(horarioId: number) {
    const estudianteId = await getEstudianteId()
    if (!estudianteId) throw new Error("No student ID found")

    // Check if schedule is available
    const horario = await prisma.horario.findUnique({
        where: { id: horarioId },
        include: { reservas: true }
    })

    if (!horario) {
        throw new Error("Horario no encontrado")
    }

    const scheduleStart = combineDateAndTime(horario.fecha, horario.hora_inicio)
    if (scheduleStart < new Date()) {
        throw new Error("No se puede reservar un horario pasado")
    }

    if (horario.reservas.length > 0) {
        throw new Error("Este horario ya está reservado")
    }

    // Create reservation
    const reserva = await prisma.reserva.create({
        data: {
            id_estudiantes: estudianteId,
            id_horarios: horarioId,
            fecha_reserva: new Date()
        }
    })

    revalidatePath('/estudiante')
    return reserva
}

// Get student reservations
export async function getMyReservations() {
    const estudianteId = await getEstudianteId()
    if (!estudianteId) return []

    const reservas = await prisma.reserva.findMany({
        where: { id_estudiantes: estudianteId },
        include: {
            horario: {
                include: {
                    monitor: {
                        include: {
                            usuario: true,
                            asignaturas_monitores: {
                                include: {
                                    asignatura: true
                                }
                            }
                        }
                    }
                }
            },
            evaluaciones: true
        },
        orderBy: {
            fecha_reserva: 'desc'
        }
    })

    return reservas
}

// Cancel reservation
export async function cancelReservation(reservaId: number) {
    const estudianteId = await getEstudianteId()
    if (!estudianteId) throw new Error("No student ID found")

    const reserva = await prisma.reserva.findFirst({
        where: {
            id: reservaId,
            id_estudiantes: estudianteId
        },
        include: {
            horario: true
        }
    })

    if (!reserva) {
        throw new Error("Reserva no encontrada")
    }

    const scheduleStart = combineDateAndTime(reserva.horario.fecha, reserva.horario.hora_inicio)
    if (scheduleStart < new Date()) {
        throw new Error("No se puede cancelar una reserva pasada")
    }

    await prisma.reserva.delete({
        where: { id: reservaId }
    })

    revalidatePath('/estudiante')
    return { success: true }
}

// Create evaluation
export async function createEvaluation(data: {
    id_reservas: number
    calificacion: number
    comentario?: string
}) {
    const estudianteId = await getEstudianteId()
    if (!estudianteId) throw new Error("No student ID found")

    // Verify reservation belongs to this student
    const reserva = await prisma.reserva.findFirst({
        where: {
            id: data.id_reservas,
            id_estudiantes: estudianteId
        },
        include: {
            horario: {
                include: {
                    monitor: true
                }
            },
            evaluaciones: true
        }
    })

    if (!reserva) {
        throw new Error("Reserva no encontrada")
    }

    const scheduleStart = combineDateAndTime(reserva.horario.fecha, reserva.horario.hora_inicio)
    if (scheduleStart > new Date()) {
        throw new Error("No se puede evaluar una monitoría futura")
    }

    if (reserva.evaluaciones.length > 0) {
        throw new Error("Ya has evaluado esta monitoría")
    }

    // Create evaluation
    const evaluacion = await prisma.evaluacion.create({
        data: {
            id_monitores: reserva.horario.monitor.id,
            id_estudiante: estudianteId,
            id_reservas: data.id_reservas,
            calificacion: data.calificacion,
            comentario: data.comentario
        }
    })

    revalidatePath('/estudiante')
    return evaluacion
}
