'use server'

import prisma from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/auth.config"

// Get docente ID from user session
async function getDocenteId() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return null

    const usuario = await prisma.usuario.findUnique({
        where: { id: parseInt(session.user.id) },
        include: { docente: true }
    })

    return usuario?.docente?.id || null
}

// Get docente stats
export async function getDocenteStats() {
    const docenteId = await getDocenteId()
    if (!docenteId) return null

    const [
        asignaturas,
        monitoresAsignados,
        evaluaciones
    ] = await Promise.all([
        prisma.asignaturaDocente.count({
            where: { id_docentes: docenteId }
        }),
        prisma.asignaturaDocente.findMany({
            where: { id_docentes: docenteId },
            include: {
                asignatura: {
                    include: {
                        asignaturas_monitores: {
                            include: {
                                monitor: true
                            }
                        }
                    }
                }
            }
        }),
        prisma.evaluacion.findMany({
            where: {
                monitor: {
                    asignaturas_monitores: {
                        some: {
                            asignatura: {
                                asignaturas_docentes: {
                                    some: {
                                        id_docentes: docenteId
                                    }
                                }
                            }
                        }
                    }
                }
            },
            select: { calificacion: true }
        })
    ])

    // Get unique monitors
    const uniqueMonitors = new Set()
    monitoresAsignados.forEach(ad => {
        ad.asignatura.asignaturas_monitores.forEach(am => {
            uniqueMonitors.add(am.monitor.id)
        })
    })

    const calificacionPromedio = evaluaciones.length > 0
        ? evaluaciones.reduce((sum, e) => sum + e.calificacion, 0) / evaluaciones.length
        : 0

    return {
        asignaturas,
        monitoresAsignados: uniqueMonitors.size,
        calificacionPromedio: calificacionPromedio.toFixed(1)
    }
}

// Get assigned subjects
export async function getAssignedSubjects() {
    const docenteId = await getDocenteId()
    if (!docenteId) return []

    const asignaturas = await prisma.asignaturaDocente.findMany({
        where: { id_docentes: docenteId },
        include: {
            asignatura: {
                include: {
                    asignaturas_monitores: {
                        include: {
                            monitor: {
                                include: {
                                    usuario: true,
                                    evaluaciones: {
                                        select: {
                                            calificacion: true
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    })

    return asignaturas
}
