import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth/password';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Iniciando seed de la base de datos...');

    // Crear usuarios
    const adminPassword = await hashPassword('admin123');
    const admin = await prisma.usuario.upsert({
        where: { correo_electronico: 'admin@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'admin@unal.edu.co',
            contrasena: adminPassword,
            nombre: 'Administrador',
            apellido: 'Sistema',
            documento: '1000000001',
            rol: 'admin',
        },
    });

    // Crear docentes
    const docente1Password = await hashPassword('docente123');
    const usuarioDocente1 = await prisma.usuario.upsert({
        where: { correo_electronico: 'jperez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'jperez@unal.edu.co',
            contrasena: docente1Password,
            nombre: 'Juan',
            apellido: 'Pérez',
            documento: '1000000002',
            rol: 'docente',
        },
    });

    const docente1 = await prisma.docente.upsert({
        where: { id_usuarios: usuarioDocente1.id },
        update: {},
        create: {
            id_usuarios: usuarioDocente1.id,
            departamento: 'Ingeniería de Sistemas',
            oficina: '401-25',
        },
    });

    const usuarioDocente2 = await prisma.usuario.upsert({
        where: { correo_electronico: 'mgomez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'mgomez@unal.edu.co',
            contrasena: docente1Password,
            nombre: 'María',
            apellido: 'Gómez',
            documento: '1000000003',
            rol: 'docente',
        },
    });

    const docente2 = await prisma.docente.upsert({
        where: { id_usuarios: usuarioDocente2.id },
        update: {},
        create: {
            id_usuarios: usuarioDocente2.id,
            departamento: 'Matemáticas',
            oficina: '301-15',
        },
    });

    // Crear monitores
    const monitorPassword = await hashPassword('monitor123');
    const usuarioMonitor1 = await prisma.usuario.upsert({
        where: { correo_electronico: 'crodriguez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'crodriguez@unal.edu.co',
            contrasena: monitorPassword,
            nombre: 'Carlos',
            apellido: 'Rodríguez',
            documento: '1000000004',
            rol: 'monitor',
        },
    });

    const monitor1 = await prisma.monitor.upsert({
        where: { id_usuarios: usuarioMonitor1.id },
        update: {},
        create: {
            id_usuarios: usuarioMonitor1.id,
            estado: 'activo',
        },
    });

    const usuarioMonitor2 = await prisma.usuario.upsert({
        where: { correo_electronico: 'amartinez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'amartinez@unal.edu.co',
            contrasena: monitorPassword,
            nombre: 'Ana',
            apellido: 'Martínez',
            documento: '1000000005',
            rol: 'monitor',
        },
    });

    const monitor2 = await prisma.monitor.upsert({
        where: { id_usuarios: usuarioMonitor2.id },
        update: {},
        create: {
            id_usuarios: usuarioMonitor2.id,
            estado: 'activo',
        },
    });

    const usuarioMonitor3 = await prisma.usuario.upsert({
        where: { correo_electronico: 'llopez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'llopez@unal.edu.co',
            contrasena: monitorPassword,
            nombre: 'Luis',
            apellido: 'López',
            documento: '1000000006',
            rol: 'monitor',
        },
    });

    const monitor3 = await prisma.monitor.upsert({
        where: { id_usuarios: usuarioMonitor3.id },
        update: {},
        create: {
            id_usuarios: usuarioMonitor3.id,
            estado: 'activo',
        },
    });

    // Crear estudiantes
    const estudiantePassword = await hashPassword('estudiante123');
    const usuarioEstudiante1 = await prisma.usuario.upsert({
        where: { correo_electronico: 'pgarcia@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'pgarcia@unal.edu.co',
            contrasena: estudiantePassword,
            nombre: 'Pedro',
            apellido: 'García',
            documento: '1000000007',
            rol: 'estudiante',
        },
    });

    const estudiante1 = await prisma.estudiante.upsert({
        where: { id_usuarios: usuarioEstudiante1.id },
        update: {},
        create: {
            id_usuarios: usuarioEstudiante1.id,
            carrera: 'Ingeniería de Sistemas',
        },
    });

    const usuarioEstudiante2 = await prisma.usuario.upsert({
        where: { correo_electronico: 'slopez@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'slopez@unal.edu.co',
            contrasena: estudiantePassword,
            nombre: 'Sofía',
            apellido: 'López',
            documento: '1000000008',
            rol: 'estudiante',
        },
    });

    const estudiante2 = await prisma.estudiante.upsert({
        where: { id_usuarios: usuarioEstudiante2.id },
        update: {},
        create: {
            id_usuarios: usuarioEstudiante2.id,
            carrera: 'Ingeniería de Sistemas',
        },
    });

    const usuarioEstudiante3 = await prisma.usuario.upsert({
        where: { correo_electronico: 'dherrera@unal.edu.co' },
        update: {},
        create: {
            correo_electronico: 'dherrera@unal.edu.co',
            contrasena: estudiantePassword,
            nombre: 'Diego',
            apellido: 'Herrera',
            documento: '1000000009',
            rol: 'estudiante',
        },
    });

    const estudiante3 = await prisma.estudiante.upsert({
        where: { id_usuarios: usuarioEstudiante3.id },
        update: {},
        create: {
            id_usuarios: usuarioEstudiante3.id,
            carrera: 'Matemáticas',
        },
    });

    // Crear asignaturas
    const asignatura1 = await prisma.asignatura.upsert({
        where: { id: 1 },
        update: {},
        create: {
            nombre: 'Cálculo Diferencial',
            codigo: 'MAT-101',
            creditos: 4,
        },
    });

    const asignatura2 = await prisma.asignatura.upsert({
        where: { id: 2 },
        update: {},
        create: {
            nombre: 'Programación I',
            codigo: 'SIS-201',
            creditos: 4,
        },
    });

    const asignatura3 = await prisma.asignatura.upsert({
        where: { id: 3 },
        update: {},
        create: {
            nombre: 'Física Mecánica',
            codigo: 'FIS-101',
            creditos: 3,
        },
    });

    const asignatura4 = await prisma.asignatura.upsert({
        where: { id: 4 },
        update: {},
        create: {
            nombre: 'Álgebra Lineal',
            codigo: 'MAT-102',
            creditos: 4,
        },
    });

    // Asignar docentes a asignaturas
    await prisma.asignaturaDocente.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id_docentes: docente1.id,
            id_asignaturas: asignatura2.id,
        },
    });

    await prisma.asignaturaDocente.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id_docentes: docente2.id,
            id_asignaturas: asignatura1.id,
        },
    });

    await prisma.asignaturaDocente.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id_docentes: docente2.id,
            id_asignaturas: asignatura4.id,
        },
    });

    // Asignar monitores a asignaturas
    await prisma.asignaturaMonitor.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id_monitores: monitor1.id,
            id_asignaturas: asignatura2.id,
        },
    });

    await prisma.asignaturaMonitor.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id_monitores: monitor2.id,
            id_asignaturas: asignatura1.id,
        },
    });

    await prisma.asignaturaMonitor.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id_monitores: monitor3.id,
            id_asignaturas: asignatura4.id,
        },
    });

    await prisma.asignaturaMonitor.upsert({
        where: { id: 4 },
        update: {},
        create: {
            id_monitores: monitor1.id,
            id_asignaturas: asignatura3.id,
        },
    });

    console.log('✅ Seed completado exitosamente!');
    console.log('\n📋 Usuarios creados:');
    console.log('Admin: admin@unal.edu.co / admin123');
    console.log('Docente 1: jperez@unal.edu.co / docente123');
    console.log('Docente 2: mgomez@unal.edu.co / docente123');
    console.log('Monitor 1: crodriguez@unal.edu.co / monitor123');
    console.log('Monitor 2: amartinez@unal.edu.co / monitor123');
    console.log('Monitor 3: llopez@unal.edu.co / monitor123');
    console.log('Estudiante 1: pgarcia@unal.edu.co / estudiante123');
    console.log('Estudiante 2: slopez@unal.edu.co / estudiante123');
    console.log('Estudiante 3: dherrera@unal.edu.co / estudiante123');
}

main()
    .catch((e) => {
        console.error('❌ Error en seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
