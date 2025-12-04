import { format, parse, isAfter, isBefore, isEqual, addDays, startOfDay, endOfDay } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * Formatea una fecha a string legible en español
 */
export function formatDate(date: Date | string, formatStr: string = 'PPP'): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return format(dateObj, formatStr, { locale: es })
}

/**
 * Formatea una hora de Date a HH:MM
 */
export function formatTime(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return format(dateObj, 'HH:mm')
}

/**
 * Convierte string HH:MM a Date con fecha base
 */
export function timeStringToDate(timeStr: string, baseDate: Date = new Date()): Date {
    const [hours, minutes] = timeStr.split(':').map(Number)
    const date = new Date(baseDate)
    date.setHours(hours, minutes, 0, 0)
    return date
}

/**
 * Verifica si dos rangos horarios se solapan
 */
export function doTimeRangesOverlap(
    start1: string,
    end1: string,
    start2: string,
    end2: string
): boolean {
    const baseDate = new Date()
    const s1 = timeStringToDate(start1, baseDate)
    const e1 = timeStringToDate(end1, baseDate)
    const s2 = timeStringToDate(start2, baseDate)
    const e2 = timeStringToDate(end2, baseDate)

    return (
        (isAfter(s1, s2) && isBefore(s1, e2)) ||
        (isAfter(e1, s2) && isBefore(e1, e2)) ||
        (isBefore(s1, s2) && isAfter(e1, e2)) ||
        (isEqual(s1, s2) && isEqual(e1, e2))
    )
}

/**
 * Verifica si una fecha está en el pasado
 */
export function isDateInPast(date: Date | string): boolean {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return isBefore(startOfDay(dateObj), startOfDay(new Date()))
}

/**
 * Verifica si una fecha es hoy
 */
export function isToday(date: Date | string): boolean {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return isEqual(startOfDay(dateObj), startOfDay(new Date()))
}

/**
 * Verifica si una fecha es futura
 */
export function isDateInFuture(date: Date | string): boolean {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return isAfter(startOfDay(dateObj), startOfDay(new Date()))
}

/**
 * Obtiene el nombre del día de la semana en español
 */
export function getDayName(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return format(dateObj, 'EEEE', { locale: es })
}

/**
 * Obtiene un rango de fechas
 */
export function getDateRange(startDate: Date, days: number): Date[] {
    const dates: Date[] = []
    for (let i = 0; i < days; i++) {
        dates.push(addDays(startDate, i))
    }
    return dates
}

/**
 * Formatea duración en minutos a string legible
 */
export function formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60

    if (hours === 0) return `${mins} min`
    if (mins === 0) return `${hours} h`
    return `${hours} h ${mins} min`
}

/**
 * Calcula la duración entre dos horas en minutos
 */
export function calculateDuration(startTime: string, endTime: string): number {
    const [startHour, startMin] = startTime.split(':').map(Number)
    const [endHour, endMin] = endTime.split(':').map(Number)

    const startMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin

    return endMinutes - startMinutes
}

/**
 * Convierte Date a formato MySQL DATE (YYYY-MM-DD)
 */
export function toMySQLDate(date: Date): string {
    return format(date, 'yyyy-MM-dd')
}

/**
 * Convierte Date a formato MySQL TIME (HH:mm:ss)
 */
export function toMySQLTime(date: Date): string {
    return format(date, 'HH:mm:ss')
}

/**
 * Convierte Date a formato MySQL DATETIME
 */
export function toMySQLDateTime(date: Date): string {
    return format(date, 'yyyy-MM-dd HH:mm:ss')
}
