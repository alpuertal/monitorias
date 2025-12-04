import { z } from 'zod'

// Usuario schemas
export const createUserSchema = z.object({
    correo_electronico: z.string().email('Correo electrónico inválido').max(30, 'Máximo 30 caracteres'),
    contrasena: z.string().min(6, 'Mínimo 6 caracteres').max(255, 'Máximo 255 caracteres'),
    nombre: z.string().min(2, 'Mínimo 2 caracteres').max(30, 'Máximo 30 caracteres'),
    apellido: z.string().min(2, 'Mínimo 2 caracteres').max(30, 'Máximo 30 caracteres'),
    documento: z.string().min(5, 'Mínimo 5 caracteres').max(20, 'Máximo 20 caracteres'),
    rol: z.enum(['estudiante', 'monitor', 'docente', 'admin']),
    // Campos condicionales según el rol
    carrera: z.string().max(30).optional(),
    departamento: z.string().max(30).optional(),
    oficina: z.string().max(30).optional(),
})

export const updateUserSchema = createUserSchema.partial().extend({
    id: z.number().int().positive()
})

// Asignatura schemas
export const createAsignaturaSchema = z.object({
    nombre: z.string().min(3, 'Mínimo 3 caracteres').max(30, 'Máximo 30 caracteres'),
    codigo: z.string().min(3, 'Mínimo 3 caracteres').max(20, 'Máximo 20 caracteres'),
    creditos: z.number().int().min(1, 'Mínimo 1 crédito').max(10, 'Máximo 10 créditos'),
})

// Horario schemas
export const createScheduleSchema = z.object({
    fecha: z.date(),
    hora_inicio: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido (HH:MM)'),
    hora_fin: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido (HH:MM)'),
}).refine((data) => {
    const [horaInicio, minInicio] = data.hora_inicio.split(':').map(Number)
    const [horaFin, minFin] = data.hora_fin.split(':').map(Number)
    const inicio = horaInicio * 60 + minInicio
    const fin = horaFin * 60 + minFin
    return fin > inicio
}, {
    message: 'La hora de fin debe ser posterior a la hora de inicio',
    path: ['hora_fin']
})

// Reserva schemas
export const createReservationSchema = z.object({
    id_horarios: z.number().int().positive('Horario inválido'),
    fecha_reserva: z.date()
})

// Evaluación schemas
export const createEvaluationSchema = z.object({
    id_monitores: z.number().int().positive('Monitor inválido'),
    id_reservas: z.number().int().positive('Reserva inválida'),
    calificacion: z.number().min(0, 'Mínimo 0').max(5, 'Máximo 5'),
    comentario: z.string().max(300, 'Máximo 300 caracteres').optional(),
})

// Asistencia schemas
export const markAttendanceSchema = z.object({
    id_estudiantes: z.number().int().positive('Estudiante inválido'),
    id_horarios: z.number().int().positive('Horario inválido'),
    presente: z.enum(['si', 'no']),
    observacion: z.string().max(30, 'Máximo 30 caracteres').optional(),
})

// Asignación schemas
export const assignDocenteSchema = z.object({
    id_docentes: z.number().int().positive('Docente inválido'),
    id_asignaturas: z.number().int().positive('Asignatura inválida'),
})

export const assignMonitorSchema = z.object({
    id_monitores: z.number().int().positive('Monitor inválido'),
    id_asignaturas: z.number().int().positive('Asignatura inválida'),
})

// Type exports
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type CreateAsignaturaInput = z.infer<typeof createAsignaturaSchema>
export type CreateScheduleInput = z.infer<typeof createScheduleSchema>
export type CreateReservationInput = z.infer<typeof createReservationSchema>
export type CreateEvaluationInput = z.infer<typeof createEvaluationSchema>
export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>
export type AssignDocenteInput = z.infer<typeof assignDocenteSchema>
export type AssignMonitorInput = z.infer<typeof assignMonitorSchema>
