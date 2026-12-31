import type { EntityManager } from 'typeorm';
import { Program } from '../../modules/academic/entities/program.entity.js';
import { JobOffer } from '../../modules/employment/entities/job-offer.entity.js';
import { Institution } from '../../modules/institutional/entities/institution.entity.js';

const JOB_OFFERS_DATA = [
  {
    institutionName: 'Institución Educativa Inicial N.º 1566 "El Piloto"',
    programSlug: 'auxiliar-de-educacion-inicial',
    name: 'Auxiliar de Educación Inicial',
    description:
      'Convocatoria dirigida a estudiantes y egresadas del programa de Auxiliar de Educación Inicial para acompañamiento en aula.',
    requirements: {
      items: [
        'Ser estudiante del Programa de Auxiliar de Educación Inicial',
        'Conocimientos en el manejo de niños',
        'Disponibilidad inmediata',
        'Responsabilidad, puntualidad, paciencia y empatía',
      ],
    },
    responsibilities: {
      items: [
        'Apoyo en las actividades diarias de los alumnos',
        'Supervisión durante el recreo y otras actividades',
        'Colaborar con el docente en el manejo del aula',
      ],
    },
    location: 'El Porvenir, Trujillo',
    vacancies: 32,
    publishedDate: '2026-12-01',
    closingDate: '2027-02-28',
    isActive: true,
  },
  {
    institutionName:
      'Institución Educativa Inicial N.º 1575 "Barcia Boniffatti"',
    programSlug: 'auxiliar-de-educacion-inicial',
    name: 'Auxiliar de Educación Inicial - Turno Mañana',
    description:
      'Oportunidad para apoyar el trabajo pedagógico e inclusivo en aulas de nivel inicial en La Esperanza.',
    requirements: {
      items: [
        'Actitud innovadora e inclusiva',
        'Comunicación efectiva',
        'Capacidad de organización dentro de aula',
      ],
    },
    responsibilities: {
      items: [
        'Apoyo en actividades pedagógicas y manualidades',
        'Asistencia en el cuidado personal de los niños',
        'Supervisión durante el recreo',
      ],
    },
    location: 'La Esperanza, Trujillo',
    vacancies: 8,
    publishedDate: '2026-12-05',
    closingDate: '2027-02-15',
    isActive: true,
  },
  {
    institutionName:
      'Institución Educativa N.º 119 "Luis Felipe de las Casas"',
    programSlug: 'auxiliar-de-educacion-inicial',
    name: 'Auxiliar de Educación Inicial (Horarios Rotativos)',
    description:
      'Se requieren auxiliares con vocación de servicio para apoyo integral en aula durante el año escolar.',
    requirements: {
      items: [
        'Estudiante del Programa de Auxiliar de Educación Inicial',
        'Disponibilidad inmediata',
        'Capacidad para trabajar en equipo y seguir indicaciones',
      ],
    },
    responsibilities: {
      items: [
        'Apoyo en actividades lúdicas y pedagógicas',
        'Supervisión en recreos y eventos escolares',
        'Colaboración permanente con el docente titular',
      ],
    },
    location: 'Trujillo',
    vacancies: 7,
    publishedDate: '2026-12-10',
    closingDate: '2027-03-01',
    isActive: true,
  },
  {
    institutionName: 'Institución Educativa Particular "Los Angelitos"',
    programSlug: 'docencia-en-educacion-inicial',
    name: 'Docente de Apoyo de Educación Inicial',
    description:
      'Convocatoria para estudiantes de los últimos módulos que deseen ganar experiencia en institución educativa particular.',
    requirements: {
      items: [
        'Cursando los últimos módulos del programa formativo',
        'Comunicación efectiva',
        'Capacidad de organización dentro de aula',
      ],
    },
    responsibilities: {
      items: [
        'Acompañamiento pedagógico en actividades diarias',
        'Coordinación con docentes y padres de familia',
      ],
    },
    location: 'Trujillo',
    vacancies: 4,
    publishedDate: '2026-12-12',
    closingDate: '2027-02-20',
    isActive: true,
  },
] as const;

export async function seedEmployment(
  manager: EntityManager,
  institutionByName: Map<string, Institution>,
  programBySlug: Map<string, Program>,
): Promise<number> {
  const repository = manager.getRepository(JobOffer);
  let inserted = 0;

  for (const data of JOB_OFFERS_DATA) {
    const institution = institutionByName.get(data.institutionName);
    if (!institution) continue;

    const program = programBySlug.get(data.programSlug) ?? null;
    const exists = await repository.existsBy({
      institutionId: institution.id,
      name: data.name,
    });
    if (exists) continue;

    await repository.save(
      repository.create({
        institutionId: institution.id,
        programId: program?.id ?? null,
        name: data.name,
        description: data.description,
        requirements: data.requirements,
        responsibilities: data.responsibilities,
        location: data.location,
        vacancies: data.vacancies,
        publishedDate: data.publishedDate,
        closingDate: data.closingDate,
        isActive: data.isActive,
      }),
    );
    inserted += 1;
  }

  return inserted;
}
