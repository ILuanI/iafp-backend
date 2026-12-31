import type { EntityManager } from 'typeorm';
import { Area } from '../../modules/academic/entities/area.entity.js';
import { CourseModule } from '../../modules/academic/entities/course-module.entity.js';
import { Program } from '../../modules/academic/entities/program.entity.js';
import { JobOffer } from '../../modules/employment/entities/job-offer.entity.js';

const AREAS_DATA = [
  { name: 'Educación', description: 'Dirección educativa, pedagogía, psicología escolar y docencia superior.' },
  { name: 'Salud', description: 'Gestión hospitalaria, enfermería, farmacia, laboratorio y especialidades médicas.' },
  { name: 'Administración', description: 'Finanzas, contabilidad, gestión pública, recursos humanos y alta dirección.' },
  { name: 'Ingeniería', description: 'Logística, proyectos, seguridad ocupacional, civil, minería y sistemas.' },
  { name: 'Derecho', description: 'Arbitraje, derecho laboral, penal, registral, notarial y medicina legal.' },
  { name: 'Cursos técnicos', description: 'Electricidad, mecánica, soldadura, agroindustria, textil e instalaciones.' },
] as const;

const SPECIALTIES_BY_AREA = [
  {
    areaName: 'Educación',
    names: ['Administración y dirección educativa', 'Especialidades educativas', 'Auxiliares', 'Arte', 'Matemáticas', 'Lenguaje, ciencias sociales y psicología', 'Deporte', 'Educación del niño y del adolescente', 'Educación Superior'],
  },
  {
    areaName: 'Salud',
    names: ['Administración de clínicas y hospitales', 'Auditorías y Bioseguridad', 'Asistencia social comunitario en salud', 'Calidad en la Salud', 'Boticas y Farmacias', 'Psicología y psiquiatría médica', 'Enfermería', 'Química y laboratorio clínico', 'Ginecología, obstetricia y pediatría', 'Ecografía – Radiología', 'Cirugía y Nutrición', 'Odontología', 'Audiología', 'Oftalmología y optometría', 'Especialidades Médicas', 'Medicina Alternativa', 'Terapias y psicomotricidad', 'Veterinaria'],
  },
  {
    areaName: 'Administración',
    names: ['Caja y Bancos', 'Cooperación y Seguridad social', 'Contabilidad, tributación y aduanas', 'Hoteles, restaurantes y turismo', 'Municipal, regional y gestión pública', 'Contrataciones del estado', 'Auditorías', 'Alta Dirección y Administración Empresarial', 'Economía, estadísticas, finanzas y comercio exterior', 'Bienes inmuebles, marketing, publicidad y ventas', 'Recursos humanos', 'Psicología Organizacional', 'Secretariado'],
  },
  {
    areaName: 'Ingeniería',
    names: ['Logística y almacenes', 'Proyectos', 'Comunidad y medio ambiente', 'Dirección y gestión de la seguridad', 'Salud Ocupacional', 'Industrial', 'Civil y Arquitectura', 'Minas, Metalurgia y geotecnia', 'Agrícola y agronomía', 'Electricidad, informática y electrónica', 'Sistemas de información'],
  },
  {
    areaName: 'Derecho',
    names: ['Gestión y administración', 'Arbitraje, psicología y conciliación', 'Derecho de la persona, familia y patrimonio', 'Medicina legal, forense e investigatorio', 'Trabajador, empresa, comercio y aduanas', 'Patrimonio y medioambiente', 'Derecho del trabajo', 'Registral, notarial, procesal y penal', 'Tránsito y oratoria'],
  },
  {
    areaName: 'Cursos técnicos',
    names: ['Pesca y crianza', 'Agronomía', 'Madera y medio ambiente', 'Electricidad y electrónica', 'Mecánica y Reparación', 'Instalaciones', 'Montajes y soldadura', 'Alimentos', 'Textil', 'Varios'],
  },
] as const;

const MODULES_BY_PROGRAM: Record<string, readonly string[]> = {
  'Administración y dirección educativa': [
    'Innovación pedagógica',
    'Principios para la gestión de instituciones educativas',
    'Organización y planeamiento educativo',
    'Gestión de la calidad en las organizaciones educativas',
    'Sistema de comunicación organizacional',
    'Procesos de personal',
    'Administración por competencias',
    'Gestión y presupuesto de la IE',
    'El PEI inspirado en la concepción constructivista del aprendizaje',
    'Desarrollo procesual del PEI',
    'Supervisión educativa y calidad de la educación',
    'Evaluación institucional',
  ],
};

function toSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface AcademicSeedResult {
  areasInserted: number;
  programsInserted: number;
  modulesInserted: number;
  programBySlug: Map<string, Program>;
}

export async function seedAcademic(
  manager: EntityManager,
): Promise<AcademicSeedResult> {
  const areas = manager.getRepository(Area);
  const programs = manager.getRepository(Program);
  const modules = manager.getRepository(CourseModule);

  // The catalog is authoritative; detach references and replace its old seed data.
  await manager
    .createQueryBuilder()
    .update(JobOffer)
    .set({ programId: null })
    .where('program_id IS NOT NULL')
    .execute();
  await manager.createQueryBuilder().delete().from(CourseModule).execute();
  await manager.createQueryBuilder().delete().from(Program).execute();
  await manager.createQueryBuilder().delete().from(Area).execute();

  const areaByName = new Map<string, Area>();
  for (const data of AREAS_DATA) {
    const area = await areas.save(areas.create(data));
    areaByName.set(area.name, area);
  }

  const programBySlug = new Map<string, Program>();
  let programsInserted = 0;
  let modulesInserted = 0;
  for (const group of SPECIALTIES_BY_AREA) {
    const area = areaByName.get(group.areaName);
    if (!area) continue;
    for (const name of group.names) {
      const slug = toSlug(name);
      const program = await programs.save(programs.create({
        areaId: area.id,
        name,
        slug,
        description: null,
        imageUrl: null,
        type: null,
        modality: null,
      }));
      programBySlug.set(slug, program);
      programsInserted += 1;

      for (const moduleName of MODULES_BY_PROGRAM[name] ?? []) {
        await modules.save(modules.create({
          programId: program.id,
          name: moduleName,
          description: null,
        }));
        modulesInserted += 1;
      }
    }
  }

  return {
    areasInserted: AREAS_DATA.length,
    programsInserted,
    modulesInserted,
    programBySlug,
  };
}
