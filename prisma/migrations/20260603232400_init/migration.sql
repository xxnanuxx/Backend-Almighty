-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('ADMIN', 'STUDENT', 'TRAINER');

-- CreateEnum
CREATE TYPE "EstadoUsuario" AS ENUM ('ACTIVO', 'INACTIVO', 'BLOQUEADO');

-- CreateEnum
CREATE TYPE "EstadoAlumno" AS ENUM ('ACTIVO', 'INACTIVO');

-- CreateEnum
CREATE TYPE "NivelEntrenamiento" AS ENUM ('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO');

-- CreateEnum
CREATE TYPE "ModoEntrenamiento" AS ENUM ('CON_ENTRENADOR', 'AUTOGESTIONADO');

-- CreateEnum
CREATE TYPE "EstadoValidacionEntrenador" AS ENUM ('PENDIENTE', 'APROBADO', 'RECHAZADO');

-- CreateEnum
CREATE TYPE "EstadoOperativoEntrenador" AS ENUM ('ACTIVO', 'INACTIVO', 'SUSPENDIDO');

-- CreateEnum
CREATE TYPE "TipoPlan" AS ENUM ('ALUMNO', 'ENTRENADOR', 'PASE_DIARIO');

-- CreateEnum
CREATE TYPE "EstadoMembresia" AS ENUM ('PENDIENTE_PAGO', 'ACTIVA', 'VENCIDA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "TipoMembresia" AS ENUM ('ALUMNO', 'ENTRENADOR', 'PASE_DIARIO');

-- CreateEnum
CREATE TYPE "ConceptoPago" AS ENUM ('MEMBRESIA_ALUMNO', 'MEMBRESIA_ENTRENADOR', 'PASE_DIARIO', 'AJUSTE_MANUAL');

-- CreateEnum
CREATE TYPE "MedioPago" AS ENUM ('EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'MERCADO_PAGO', 'OTRO');

-- CreateEnum
CREATE TYPE "EstadoPago" AS ENUM ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'REEMBOLSADO');

-- CreateEnum
CREATE TYPE "EstadoAlumnoEntrenador" AS ENUM ('ACTIVA', 'FINALIZADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "TipoAcceso" AS ENUM ('MEMBRESIA', 'PASE_DIARIO');

-- CreateEnum
CREATE TYPE "ResultadoCheckin" AS ENUM ('PERMITIDO', 'DENEGADO');

-- CreateEnum
CREATE TYPE "OrigenRutina" AS ENUM ('ENTRENADOR', 'ALUMNO_MANUAL', 'IA');

-- CreateEnum
CREATE TYPE "EstadoRutina" AS ENUM ('BORRADOR', 'ACTIVA', 'FINALIZADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "DificultadEjercicio" AS ENUM ('BAJA', 'MEDIA', 'ALTA');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefono" TEXT,
    "password_hash" TEXT NOT NULL,
    "refresh_token_hash" TEXT,
    "rol" "RolUsuario" NOT NULL,
    "estado" "EstadoUsuario" NOT NULL DEFAULT 'ACTIVO',
    "fecha_alta" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alumnos" (
    "usuario_id" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "fecha_nacimiento" TIMESTAMP(3),
    "objetivo" TEXT,
    "nivel_entrenamiento" "NivelEntrenamiento" NOT NULL DEFAULT 'PRINCIPIANTE',
    "modo_entrenamiento" "ModoEntrenamiento" NOT NULL DEFAULT 'AUTOGESTIONADO',
    "estado" "EstadoAlumno" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "alumnos_pkey" PRIMARY KEY ("usuario_id")
);

-- CreateTable
CREATE TABLE "entrenadores" (
    "usuario_id" TEXT NOT NULL,
    "especialidad" TEXT,
    "descripcion" TEXT,
    "certificado_url" TEXT,
    "estado_validacion" "EstadoValidacionEntrenador" NOT NULL DEFAULT 'PENDIENTE',
    "estado_operativo" "EstadoOperativoEntrenador" NOT NULL DEFAULT 'INACTIVO',
    "fecha_solicitud" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_aprobacion" TIMESTAMP(3),
    "aprobado_por_usuario_id" TEXT,

    CONSTRAINT "entrenadores_pkey" PRIMARY KEY ("usuario_id")
);

-- CreateTable
CREATE TABLE "administradores" (
    "usuario_id" TEXT NOT NULL,
    "nivel_permiso" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "administradores_pkey" PRIMARY KEY ("usuario_id")
);

-- CreateTable
CREATE TABLE "planes" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo_plan" "TipoPlan" NOT NULL,
    "precio" DECIMAL(12,2) NOT NULL,
    "duracion_dias" INTEGER NOT NULL,
    "cantidad_max_alumnos" INTEGER,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "planes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "membresias" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "plan_id" TEXT NOT NULL,
    "tipo_membresia" "TipoMembresia" NOT NULL,
    "fecha_inicio" TIMESTAMP(3) NOT NULL,
    "fecha_vencimiento" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoMembresia" NOT NULL DEFAULT 'PENDIENTE_PAGO',
    "renovacion_automatica" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "membresias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "membresia_id" TEXT,
    "concepto" "ConceptoPago" NOT NULL,
    "monto" DECIMAL(12,2) NOT NULL,
    "medio_pago" "MedioPago" NOT NULL,
    "estado" "EstadoPago" NOT NULL DEFAULT 'PENDIENTE',
    "referencia_externa" TEXT,
    "fecha_pago" TIMESTAMP(3),

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alumno_entrenador" (
    "alumno_id" TEXT NOT NULL,
    "entrenador_id" TEXT NOT NULL,
    "estado" "EstadoAlumnoEntrenador" NOT NULL DEFAULT 'ACTIVA',
    "fecha_inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_fin" TIMESTAMP(3),

    CONSTRAINT "alumno_entrenador_pkey" PRIMARY KEY ("alumno_id","entrenador_id","fecha_inicio")
);

-- CreateTable
CREATE TABLE "checkins" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "membresia_id" TEXT,
    "tipo_acceso" "TipoAcceso" NOT NULL,
    "resultado" "ResultadoCheckin" NOT NULL,
    "motivo_rechazo" TEXT,
    "fecha_hora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ejercicios" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "grupo_muscular" TEXT NOT NULL,
    "descripcion" TEXT,
    "dificultad" "DificultadEjercicio" NOT NULL,
    "video_url" TEXT,
    "imagen_url" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ejercicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rutinas" (
    "id" TEXT NOT NULL,
    "alumno_id" TEXT NOT NULL,
    "entrenador_id" TEXT,
    "origen" "OrigenRutina" NOT NULL,
    "nombre" TEXT NOT NULL,
    "objetivo" TEXT,
    "fecha_inicio" TIMESTAMP(3),
    "fecha_fin" TIMESTAMP(3),
    "estado" "EstadoRutina" NOT NULL DEFAULT 'BORRADOR',
    "observaciones" TEXT,

    CONSTRAINT "rutinas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rutina_detalle" (
    "id" TEXT NOT NULL,
    "rutina_id" TEXT NOT NULL,
    "ejercicio_id" TEXT NOT NULL,
    "dia" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL,
    "series" INTEGER NOT NULL,
    "repeticiones" TEXT NOT NULL,
    "peso_sugerido" TEXT,
    "descanso" TEXT,
    "observaciones" TEXT,

    CONSTRAINT "rutina_detalle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preferencias_entrenamiento" (
    "alumno_id" TEXT NOT NULL,
    "objetivo" TEXT,
    "nivel" "NivelEntrenamiento" NOT NULL DEFAULT 'PRINCIPIANTE',
    "dias_por_semana" INTEGER NOT NULL,
    "duracion_sesion_minutos" INTEGER NOT NULL,
    "lesiones" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "limitaciones" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "musculos_prioritarios" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ejercicios_evitar" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "equipamiento_disponible" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "preferencias_entrenamiento_pkey" PRIMARY KEY ("alumno_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "alumnos_documento_key" ON "alumnos"("documento");

-- CreateIndex
CREATE INDEX "membresias_usuario_id_estado_idx" ON "membresias"("usuario_id", "estado");

-- CreateIndex
CREATE INDEX "pagos_usuario_id_estado_idx" ON "pagos"("usuario_id", "estado");

-- CreateIndex
CREATE INDEX "alumno_entrenador_alumno_id_estado_idx" ON "alumno_entrenador"("alumno_id", "estado");

-- CreateIndex
CREATE INDEX "alumno_entrenador_entrenador_id_estado_idx" ON "alumno_entrenador"("entrenador_id", "estado");

-- CreateIndex
CREATE INDEX "checkins_usuario_id_fecha_hora_idx" ON "checkins"("usuario_id", "fecha_hora");

-- CreateIndex
CREATE INDEX "rutinas_alumno_id_estado_idx" ON "rutinas"("alumno_id", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "rutina_detalle_rutina_id_dia_orden_key" ON "rutina_detalle"("rutina_id", "dia", "orden");

-- AddForeignKey
ALTER TABLE "alumnos" ADD CONSTRAINT "alumnos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entrenadores" ADD CONSTRAINT "entrenadores_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entrenadores" ADD CONSTRAINT "entrenadores_aprobado_por_usuario_id_fkey" FOREIGN KEY ("aprobado_por_usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "administradores" ADD CONSTRAINT "administradores_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membresias" ADD CONSTRAINT "membresias_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membresias" ADD CONSTRAINT "membresias_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_membresia_id_fkey" FOREIGN KEY ("membresia_id") REFERENCES "membresias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alumno_entrenador" ADD CONSTRAINT "alumno_entrenador_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("usuario_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alumno_entrenador" ADD CONSTRAINT "alumno_entrenador_entrenador_id_fkey" FOREIGN KEY ("entrenador_id") REFERENCES "entrenadores"("usuario_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkins" ADD CONSTRAINT "checkins_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkins" ADD CONSTRAINT "checkins_membresia_id_fkey" FOREIGN KEY ("membresia_id") REFERENCES "membresias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutinas" ADD CONSTRAINT "rutinas_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("usuario_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutinas" ADD CONSTRAINT "rutinas_entrenador_id_fkey" FOREIGN KEY ("entrenador_id") REFERENCES "entrenadores"("usuario_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_detalle" ADD CONSTRAINT "rutina_detalle_rutina_id_fkey" FOREIGN KEY ("rutina_id") REFERENCES "rutinas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rutina_detalle" ADD CONSTRAINT "rutina_detalle_ejercicio_id_fkey" FOREIGN KEY ("ejercicio_id") REFERENCES "ejercicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferencias_entrenamiento" ADD CONSTRAINT "preferencias_entrenamiento_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("usuario_id") ON DELETE RESTRICT ON UPDATE CASCADE;
