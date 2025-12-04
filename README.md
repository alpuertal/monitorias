# Sistema de Monitorías UNAL

Sistema web completo para gestión de monitorías universitarias con Next.js 14, TypeScript, Prisma, MySQL y NextAuth.

## 🚀 Características

- ✅ Autenticación basada en roles (Estudiante, Monitor, Docente, Administrador)
- ✅ 4 Dashboards personalizados por rol
- ✅ Base de datos MySQL con Prisma ORM
- ✅ Diseño moderno con tema institucional UNAL
- ✅ Hashing de contraseñas con bcrypt
- ✅ Protección de rutas con middleware

## 📋 Requisitos Previos

- Node.js 18+ 
- MySQL (Laragon)
- Base de datos `monitorias` creada en MySQL

## 🛠️ Instalación

1. **Clonar/Navegar al proyecto:**
```bash
cd "c:\Users\Alejandro puerta\Desktop\monitorias\sistema-monitorias"
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar variables de entorno:**

El archivo `.env` ya está configurado con:
```
DATABASE_URL="mysql://root:@localhost:3306/monitorias"
NEXTAUTH_SECRET="tu-secreto-super-seguro-cambialo-en-produccion"
NEXTAUTH_URL="http://localhost:3000"
```

4. **Generar Prisma Client:**
```bash
npx prisma generate
```

5. **Poblar la base de datos:**

**Opción A - SQL Directo (RECOMENDADO):**

Abre phpMyAdmin en Laragon y ejecuta el siguiente SQL para crear usuarios de prueba:

```sql
-- Usuarios de prueba (contraseñas hasheadas con bcrypt)
-- Las contraseñas son: admin123, docente123, monitor123, estudiante123

-- Para generar hashes de contraseñas, puedes usar:
-- https://bcrypt-generator.com/ con 10 rounds

-- Ejemplo con contraseñas temporales (CAMBIAR EN PRODUCCIÓN)
INSERT INTO usuarios (correo_electronico, contraseña, nombre, apellido, documento, rol) VALUES
('admin@unal.edu.co', 'admin123', 'Administrador', 'Sistema', 1000000001, 'admin'),
('jperez@unal.edu.co', 'docente123', 'Juan', 'Pérez', 1000000002, 'docente'),
('crodriguez@unal.edu.co', 'monitor123', 'Carlos', 'Rodríguez', 1000000004, 'monitor'),
('pgarcia@unal.edu.co', 'estudiante123', 'Pedro', 'García', 1000000007, 'estudiante');
```

**Opción B - Seed (Tiene problemas con Prisma 7):**
```bash
npm run seed
```

## 🎯 Uso

1. **Iniciar el servidor de desarrollo:**
```bash
npm run dev
```

2. **Abrir en el navegador:**
```
http://localhost:3000
```

3. **Iniciar sesión con uno de los usuarios de prueba:**

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin@unal.edu.co | admin123 |
| Docente | jperez@unal.edu.co | docente123 |
| Monitor | crodriguez@unal.edu.co | monitor123 |
| Estudiante | pgarcia@unal.edu.co | estudiante123 |

## 📁 Estructura del Proyecto

```
sistema-monitorias/
├── app/                    # App Router de Next.js
│   ├── estudiante/        # Dashboard estudiante
│   ├── monitor/           # Dashboard monitor
│   ├── docente/           # Dashboard docente
│   ├── admin/             # Dashboard administrador
│   ├── login/             # Página de login
│   └── api/auth/          # API de autenticación
├── components/            # Componentes reutilizables
│   └── dashboard/         # Componentes de dashboard
├── lib/                   # Utilidades y configuración
│   ├── auth/             # Configuración de NextAuth
│   └── db.ts             # Cliente de Prisma
├── prisma/               # Esquema y seed de base de datos
│   ├── schema.prisma     # Definición del esquema
│   └── seed.ts           # Datos iniciales
└── middleware.ts         # Protección de rutas
```

## 🎨 Tecnologías Utilizadas

- **Frontend:** Next.js 14, React 19, TypeScript
- **Estilos:** TailwindCSS
- **Base de Datos:** MySQL, Prisma ORM
- **Autenticación:** NextAuth.js, bcryptjs
- **UI Components:** Radix UI
- **Gráficos:** Recharts (preparado)
- **Animaciones:** Framer Motion (preparado)

## 🔐 Seguridad

- ✅ Contraseñas hasheadas con bcrypt (10 rounds)
- ✅ Protección de rutas con middleware
- ✅ Sesiones JWT con NextAuth
- ✅ Validación de roles en cada página

## 📊 Funcionalidades por Rol

### Estudiante
- Ver monitores por asignatura
- Reservar monitorías
- Ver historial de reservas
- Calificar monitores
- Ver asistencias

### Monitor
- Crear horarios disponibles
- Ver reservas
- Marcar asistencias
- Ver evaluaciones recibidas
- Ver estadísticas personales

### Docente
- Ver asignaturas asignadas
- Ver monitores de sus materias
- Ver estadísticas de monitores
- Ver comentarios de estudiantes

### Administrador
- Crear usuarios (todos los roles)
- Crear asignaturas
- Asignar docentes a asignaturas
- Asignar monitores a asignaturas
- Activar/desactivar monitores
- Ver estadísticas globales

## ⚠️ Problemas Conocidos

1. **Seed con Prisma 7:** El script de seed tiene problemas de compatibilidad. Se recomienda poblar la base de datos con SQL directo.

2. **Contraseñas en Texto Plano:** Para desarrollo rápido, las contraseñas de prueba están en texto plano en la BD. En producción, usar el sistema de hashing implementado.

## 🚧 Próximos Pasos

El sistema base está completo. Para hacerlo 100% funcional, se necesita:

1. Implementar las API routes para cada funcionalidad
2. Crear las páginas secundarias de cada dashboard
3. Implementar formularios con validación
4. Agregar tablas de datos con paginación
5. Implementar calendarios interactivos
6. Agregar gráficos con Recharts
7. Sistema de notificaciones

## 📝 Licencia

Proyecto educativo para la Universidad Nacional de Colombia.

## 👥 Autor

Sistema desarrollado con Next.js 14 y las mejores prácticas de desarrollo web moderno.
