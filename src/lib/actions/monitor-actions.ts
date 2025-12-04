'use server'

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/auth.config"

// Get monitor ID from user session
async function getMonitorId() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return null

    const usuario = await prisma.usuario.findUnique({
        where: { id: parseInt(session.user.id) },
        include: { monitor: true }
    })

    return usuario?.monitor?.id || null
}

// Get monitor stats
export async function getMonitorStats() {
    const monitorId = await getMonitorId()
    if (!monitorId) return null

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const [
        monitoriasHoy,
        estudiantesAtendidos,
        evaluaciones,
        asistencias
    ] = await Promise.all([
        prisma.horario.count({
            where: {
                id_monitor: monitorId,
                fecha: {
                    gte: today,
                    lt: tomorrow
                }
            }
        }),
        prisma.asistencia.count({
            where: {
                horario: { id_monitor: monitorId },
                presente: 'si'
            }
        }),
        prisma.evaluacion.findMany({
            where: { id_monitores: monitorId },
            select: { calificacion: true }
        }),
        prisma.asistencia.findMany({
            where: {
                horario: { id_monitor: monitorId }
            },
            select: { presente: true }
        })
    ])

    const calificacionPromedio = evaluaciones.length > 0
        ? evaluaciones.reduce((sum, e) => sum + e.calificacion, 0) / evaluaciones.length
        : 0

    const tasaAsistencia = asistencias.length > 0
        ? (asistencias.filter(a => a.presente === 'si').length / asistencias.length) * 100
        : 0

    return {
        monitoriasHoy,
        estudiantesAtendidos,
        calificacionPromedio: calificacionPromedio.toFixed(1),
        tasaAsistencia: Math.round(tasaAsistencia)
    }
}

// Get monitor schedules
export async function getMonitorSchedules() {
    const monitorId = await getMonitorId()
    if (!monitorId) return []

    const horarios = await prisma.horario.findMany({
        where: { id_monitor: monitorId },
        include: {
            reservas: {
                include: {
                    estudiante: {
                        include: {
                            usuario: true
                        }
                    }
                }
            },
            asistencias: true
        },
        orderBy: [
            { fecha: 'desc' },
            { hora_inicio: 'desc' }
        ]
    })

    return horarios
}

// Create new schedule
export async function createSchedule(data: {
    fecha: Date
    hora_inicio: Date
    hora_fin: Date
}) {
    const monitorId = await getMonitorId()
    if (!monitorId) throw new Error("No monitor ID found")

    // Helper to combine date and time
    const combineDateAndTime = (date: Date, time: Date) => {
        const combined = new Date(date)
        const timeObj = new Date(time)
        combined.setHours(timeObj.getHours(), timeObj.getMinutes(), 0, 0)
        return combined
    }

    // Validate that the schedule is in the future
    const scheduleStart = combineDateAndTime(data.fecha, data.hora_inicio)
    if (scheduleStart < new Date()) {
        throw new Error("No se puede crear un horario en el pasado")
    }

    // Check for conflicts
    const existing = await prisma.horario.findFirst({
        where: {
            id_monitor: monitorId,
            fecha: data.fecha,
            OR: [
                {
                    AND: [
                        { hora_inicio: { lte: data.hora_inicio } },
                        { hora_fin: { gt: data.hora_inicio } }
                    ]
                },
                {
                    AND: [
                        { hora_inicio: { lt: data.hora_fin } },
                        { hora_fin: { gte: data.hora_fin } }
                    ]
                }
            ]
        }
    })

    if (existing) {
        throw new Error("Ya existe un horario en ese rango de tiempo")
    }

    const horario = await prisma.horario.create({
        data: {
            id_monitor: monitorId,
            fecha: data.fecha,
            hora_inicio: data.hora_inicio,
            hora_fin: data.hora_fin
        }
    })

    revalidatePath('/monitor')
    return horario
}

// Delete schedule
export async function deleteSchedule(horarioId: number) {
    const monitorId = await getMonitorId()
    if (!monitorId) throw new Error("No monitor ID found")

    // Check if schedule belongs to this monitor
    const horario = await prisma.horario.findFirst({
        where: {
            id: horarioId,
            id_monitor: monitorId
        },
        include: {
            reservas: true
        }
    })

    if (!horario) {
        throw new Error("Horario no encontrado")
    }

    if (horario.reservas.length > 0) {
        throw new Error("No se puede eliminar un horario con reservas")
    }

    await prisma.horario.delete({
        where: { id: horarioId }
    })

    revalidatePath('/monitor')
    return { success: true }
}

// Mark attendance
export async function markAttendance(data: {
    id_estudiantes: number
    id_horarios: number
    presente: 'si' | 'no'
    observacion?: string
}) {
    const monitorId = await getMonitorId()
    if (!monitorId) throw new Error("No monitor ID found")

    // Verify the schedule belongs to this monitor
    const horario = await prisma.horario.findFirst({
        where: {
            id: data.id_horarios,
            id_monitor: monitorId
        }
    })

    if (!horario) {
        throw new Error("Horario no encontrado")
    }

    // Validate attendance marking time windows
    const now = new Date()
    const sessionDate = new Date(horario.fecha)
    const startTime = new Date(horario.hora_inicio)
    const endTime = new Date(horario.hora_fin)

    const sessionStart = new Date(sessionDate)
    sessionStart.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0)

    const sessionEnd = new Date(sessionDate)
    sessionEnd.setHours(endTime.getHours(), endTime.getMinutes(), 0, 0)

    // Grace period: 10 minutes after session end
    const gracePeriodEnd = new Date(sessionEnd)
    gracePeriodEnd.setMinutes(gracePeriodEnd.getMinutes() + 10)

    // Present button: available 30 minutes after start
    const presentWindowStart = new Date(sessionStart)
    presentWindowStart.setMinutes(presentWindowStart.getMinutes() + 30)

    // Validate based on attendance type
    if (data.presente === 'si') {
        // Present: must be between start+30min and end+10min
        if (now < presentWindowStart || now > gracePeriodEnd) {
            throw new Error("Solo puedes marcar presente después de 30 minutos de iniciada la sesión y hasta 10 minutos después de finalizada")
        }
    } else {
        // Absent: must be between start and end+10min
        if (now < sessionStart || now > gracePeriodEnd) {
            throw new Error("Solo puedes marcar ausencia desde el inicio de la sesión hasta 10 minutos después de finalizada")
        }
    }

    // Check if attendance already exists
    const existing = await prisma.asistencia.findFirst({
        where: {
            id_estudiantes: data.id_estudiantes,
            id_horarios: data.id_horarios
        }
    })

    if (existing) {
        // Update existing
        await prisma.asistencia.update({
            where: { id: existing.id },
            data: {
                presente: data.presente,
                observacion: data.observacion
            }
        })
    } else {
        // Create new
        await prisma.asistencia.create({
            data: {
                id_estudiantes: data.id_estudiantes,
                id_horarios: data.id_horarios,
                presente: data.presente,
                observacion: data.observacion
            }
        })
    }

    revalidatePath('/monitor')
    return { success: true }
}

// Get monitor evaluations
export async function getMonitorEvaluations() {
    const monitorId = await getMonitorId()
    if (!monitorId) return []

    const evaluaciones = await prisma.evaluacion.findMany({
        where: { id_monitores: monitorId },
        include: {
            estudiante: {
                include: {
                    usuario: true
                }
            },
            reserva: {
                include: {
                    horario: true
                }
            }
        },
        orderBy: {
            id: 'desc'
        }
    })

    return evaluaciones
}
