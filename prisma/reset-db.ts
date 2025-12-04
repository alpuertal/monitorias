import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    try {
        console.log('Starting database reset...')

        // 1. Delete dependent tables first
        console.log('Deleting Evaluacion...')
        await prisma.evaluacion.deleteMany({})

        console.log('Deleting Asistencia...')
        await prisma.asistencia.deleteMany({})

        console.log('Deleting Reserva...')
        await prisma.reserva.deleteMany({})

        console.log('Deleting Horario...')
        await prisma.horario.deleteMany({})

        // 2. Delete relationships
        console.log('Deleting AsignaturaDocente...')
        await prisma.asignaturaDocente.deleteMany({})

        console.log('Deleting AsignaturaMonitor...')
        await prisma.asignaturaMonitor.deleteMany({})

        // 3. Delete Asignaturas
        console.log('Deleting Asignatura...')
        await prisma.asignatura.deleteMany({})

        // 4. Get admin IDs to exclude
        const admins = await prisma.usuario.findMany({
            where: { rol: 'admin' },
            select: { id: true }
        })
        const adminIds = admins.map(a => a.id)
        console.log(`Found ${adminIds.length} admins to preserve.`)

        // 5. Delete profiles not belonging to admins
        console.log('Deleting Estudiante profiles...')
        await prisma.estudiante.deleteMany({
            where: {
                id_usuarios: { notIn: adminIds }
            }
        })

        console.log('Deleting Monitor profiles...')
        await prisma.monitor.deleteMany({
            where: {
                id_usuarios: { notIn: adminIds }
            }
        })

        console.log('Deleting Docente profiles...')
        await prisma.docente.deleteMany({
            where: {
                id_usuarios: { notIn: adminIds }
            }
        })

        // 6. Delete users not admins
        console.log('Deleting non-admin Users...')
        const deletedUsers = await prisma.usuario.deleteMany({
            where: {
                rol: { not: 'admin' }
            }
        })

        console.log(`Deleted ${deletedUsers.count} users.`)
        console.log('Database reset successfully. Admins preserved.')
    } catch (error) {
        console.error('Error resetting database:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
