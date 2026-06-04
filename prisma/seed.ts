import {
  PrismaClient,
  RolUsuario,
  DificultadEjercicio,
  HerramientaEjercicio,
} from '@prisma/client';
import { hashSecret } from '../src/common/utils/password.util';

const prisma = new PrismaClient();

const ejercicios = [
  {
    nombre: 'Press banca plano',
    grupoMuscular: 'Pecho',
    descripcion: 'Ejercicio compuesto para pecho, tríceps y hombro anterior.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Press banca plano',
    grupoMuscular: 'Pecho',
    descripcion: 'Variante con mancuernas para mayor rango de movimiento.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Press inclinado',
    grupoMuscular: 'Pecho',
    descripcion: 'Ejercicio enfocado en la porción superior del pecho.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Press inclinado',
    grupoMuscular: 'Pecho',
    descripcion: 'Variante con mancuernas para pecho superior.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Aperturas',
    grupoMuscular: 'Pecho',
    descripcion: 'Ejercicio de aislamiento para pecho.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Flexiones',
    grupoMuscular: 'Pecho',
    descripcion: 'Ejercicio corporal para pecho, tríceps y core.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },

  {
    nombre: 'Dominadas',
    grupoMuscular: 'Espalda',
    descripcion: 'Ejercicio de tracción vertical para dorsales y bíceps.',
    dificultad: DificultadEjercicio.ALTA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },
  {
    nombre: 'Jalón al pecho',
    grupoMuscular: 'Espalda',
    descripcion: 'Tracción vertical en polea para dorsales.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.POLEA,
  },
  {
    nombre: 'Remo',
    grupoMuscular: 'Espalda',
    descripcion: 'Ejercicio de tracción horizontal.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Remo',
    grupoMuscular: 'Espalda',
    descripcion: 'Variante unilateral o bilateral con mancuernas.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Remo sentado',
    grupoMuscular: 'Espalda',
    descripcion: 'Tracción horizontal en máquina o polea baja.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.POLEA,
  },

  {
    nombre: 'Sentadilla',
    grupoMuscular: 'Piernas',
    descripcion: 'Ejercicio compuesto para cuádriceps, glúteos y core.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Sentadilla goblet',
    grupoMuscular: 'Piernas',
    descripcion: 'Variante de sentadilla sosteniendo una mancuerna o kettlebell.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Prensa de piernas',
    grupoMuscular: 'Piernas',
    descripcion: 'Ejercicio guiado para cuádriceps y glúteos.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MAQUINA,
  },
  {
    nombre: 'Peso muerto rumano',
    grupoMuscular: 'Isquiotibiales',
    descripcion: 'Ejercicio enfocado en cadena posterior.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Hip thrust',
    grupoMuscular: 'Glúteos',
    descripcion: 'Ejercicio principal para glúteos.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },

  {
    nombre: 'Press militar',
    grupoMuscular: 'Hombros',
    descripcion: 'Ejercicio compuesto para hombros y tríceps.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Press militar',
    grupoMuscular: 'Hombros',
    descripcion: 'Variante con mancuernas para hombros.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Elevaciones laterales',
    grupoMuscular: 'Hombros',
    descripcion: 'Ejercicio de aislamiento para deltoides lateral.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Face pull',
    grupoMuscular: 'Hombros',
    descripcion: 'Ejercicio para deltoide posterior y salud escapular.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.POLEA,
  },

  {
    nombre: 'Curl de bíceps',
    grupoMuscular: 'Bíceps',
    descripcion: 'Ejercicio básico para bíceps.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Curl de bíceps',
    grupoMuscular: 'Bíceps',
    descripcion: 'Variante con mancuernas para bíceps.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },
  {
    nombre: 'Curl martillo',
    grupoMuscular: 'Bíceps',
    descripcion: 'Variante enfocada en braquial y antebrazo.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.MANCUERNAS,
  },

  {
    nombre: 'Extensión de tríceps',
    grupoMuscular: 'Tríceps',
    descripcion: 'Ejercicio de aislamiento para tríceps.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.POLEA,
  },
  {
    nombre: 'Press francés',
    grupoMuscular: 'Tríceps',
    descripcion: 'Ejercicio de extensión de codo para tríceps.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.BARRA,
  },
  {
    nombre: 'Fondos',
    grupoMuscular: 'Tríceps',
    descripcion: 'Ejercicio compuesto para tríceps, pecho y hombros.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },

  {
    nombre: 'Plancha abdominal',
    grupoMuscular: 'Abdomen',
    descripcion: 'Ejercicio isométrico para core.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },
  {
    nombre: 'Crunch abdominal',
    grupoMuscular: 'Abdomen',
    descripcion: 'Ejercicio básico de flexión abdominal.',
    dificultad: DificultadEjercicio.BAJA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },
  {
    nombre: 'Elevación de piernas',
    grupoMuscular: 'Abdomen',
    descripcion: 'Ejercicio para abdomen inferior y control del core.',
    dificultad: DificultadEjercicio.MEDIA,
    herramienta: HerramientaEjercicio.CORPORAL,
  },
];

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const nombre = process.env.ADMIN_NAME;
  const apellido = process.env.ADMIN_LASTNAME;

  if (!email || !password || !nombre || !apellido) {
    throw new Error('ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME and ADMIN_LASTNAME are required');
  }

  const passwordHash = await hashSecret(password);

  await prisma.usuario.upsert({
    where: { email },
    update: {
      nombre,
      apellido,
      passwordHash,
      rol: RolUsuario.ADMIN,
      administrador: {
        upsert: {
          create: { nivelPermiso: 1 },
          update: {},
        },
      },
    },
    create: {
      nombre,
      apellido,
      email,
      passwordHash,
      rol: RolUsuario.ADMIN,
      administrador: {
        create: { nivelPermiso: 1 },
      },
    },
  });

  console.log('Admin seed ejecutado correctamente');
}

async function seedEjercicios() {
  for (const ejercicio of ejercicios) {
    await prisma.ejercicio.upsert({
      where: {
        nombre_herramienta: {
          nombre: ejercicio.nombre,
          herramienta: ejercicio.herramienta,
        },
      },
      update: {
        grupoMuscular: ejercicio.grupoMuscular,
        descripcion: ejercicio.descripcion,
        dificultad: ejercicio.dificultad,
        activo: true,
      },
      create: {
        ...ejercicio,
        activo: true,
      },
    });
  }

  console.log(`Ejercicios seed ejecutado correctamente. Total: ${ejercicios.length}`);
}

async function main() {
  await seedAdmin();
  await seedEjercicios();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });