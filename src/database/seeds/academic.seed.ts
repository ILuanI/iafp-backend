import type { EntityManager } from 'typeorm';
import { Area } from '../../modules/academic/entities/area.entity.js';
import { CourseModule } from '../../modules/academic/entities/course-module.entity.js';
import {
  Program,
  ProgramModality,
  ProgramType,
} from '../../modules/academic/entities/program.entity.js';

const AREAS_DATA = [
  {
    name: 'Educación',
    description:
      'Dirección educativa, pedagogía, psicología escolar y docencia superior.',
  },
  {
    name: 'Salud',
    description:
      'Gestión hospitalaria, enfermería, farmacia, laboratorio y especialidades médicas.',
  },
  {
    name: 'Administración',
    description:
      'Finanzas, contabilidad, gestión pública, recursos humanos y alta dirección.',
  },
  {
    name: 'Ingeniería',
    description:
      'Logística, proyectos, seguridad ocupacional, civil, minería y sistemas.',
  },
  {
    name: 'Derecho',
    description:
      'Arbitraje, derecho laboral, penal, registral, notarial y medicina legal.',
  },
  {
    name: 'Cursos técnicos',
    description:
      'Electricidad, mecánica, soldadura, agroindustria, textil e instalaciones.',
  },
] as const;

const PROGRAMS_DATA = [
  {
    areaName: 'Educación',
    name: 'Auxiliar de Educación Inicial',
    slug: 'auxiliar-de-educacion-inicial',
    description:
      'Formación práctica para apoyar el desarrollo cognitivo, socioemocional y motriz en aulas de nivel inicial.',
    type: ProgramType.Specialization,
    modality: ProgramModality.OnSite,
    modules: [
      {
        name: 'Estimulación temprana y desarrollo infantil',
        description:
          'Fundamentos del crecimiento y aprendizaje de 0 a 5 años.',
      },
      {
        name: 'Didáctica y recursos lúdicos en el aula',
        description: 'Planificación de juegos, materiales y rutinas educativas.',
      },
      {
        name: 'Convivencia escolar y apoyo docente',
        description: 'Acompañamiento socioemocional y comunicación con familias.',
      },
    ],
  },
  {
    areaName: 'Educación',
    name: 'Docencia en Educación Inicial',
    slug: 'docencia-en-educacion-inicial',
    description:
      'Estrategias pedagógicas modernas para la enseñanza y evaluación formativa en la primera infancia.',
    type: ProgramType.DiplomaCourse,
    modality: ProgramModality.Online,
    modules: [
      {
        name: 'Currículo nacional de educación inicial',
        description: 'Competencias, capacidades y enfoques transversales.',
      },
      {
        name: 'Evaluación formativa e inclusión',
        description: 'Instrumentos de observación y adaptaciones curriculares.',
      },
    ],
  },
  {
    areaName: 'Salud',
    name: 'Auxiliar de Enfermería',
    slug: 'auxiliar-de-enfermeria',
    description:
      'Capacitación en cuidados básicos del paciente, bioseguridad y asistencia clínica.',
    type: ProgramType.Specialization,
    modality: ProgramModality.OnSite,
    modules: [
      {
        name: 'Bioseguridad y control de infecciones',
        description: 'Protocolos de higiene, esterilización y manejo de residuos.',
      },
      {
        name: 'Signos vitales y cuidados básicos',
        description: 'Monitoreo clínico, confort e higiene del paciente.',
      },
    ],
  },
  {
    areaName: 'Salud',
    name: 'Gestión de Boticas y Farmacias',
    slug: 'gestion-de-boticas-y-farmacias',
    description:
      'Administración de establecimientos farmacéuticos, buenas prácticas de almacenamiento y atención al usuario.',
    type: ProgramType.DiplomaCourse,
    modality: ProgramModality.Distance,
    modules: [
      {
        name: 'Normativa y buenas prácticas farmacéuticas',
        description: 'Regulación sanitaria vigente y gestión de inventarios.',
      },
    ],
  },
  {
    areaName: 'Administración',
    name: 'Gestión Pública y Contrataciones del Estado',
    slug: 'gestion-publica-contrataciones-del-estado',
    description:
      'Herramientas para la gestión municipal, regional y procesos de selección en el sector público.',
    type: ProgramType.DiplomaCourse,
    modality: ProgramModality.Online,
    modules: [
      {
        name: 'Sistemas administrativos del Estado',
        description: 'Presupuesto, planeamiento y modernización pública.',
      },
      {
        name: 'Procedimientos de contratación pública',
        description: 'Actos preparatorios, selección y ejecución contractual.',
      },
    ],
  },
  {
    areaName: 'Ingeniería',
    name: 'Seguridad y Salud Ocupacional',
    slug: 'seguridad-y-salud-ocupacional',
    description:
      'Identificación de peligros, evaluación de riesgos y cumplimiento de la normativa de seguridad laboral.',
    type: ProgramType.DiplomaCourse,
    modality: ProgramModality.Online,
    modules: [
      {
        name: 'Matriz IPERC y prevención de riesgos',
        description: 'Metodologías de control operacional e investigación de accidentes.',
      },
    ],
  },
  {
    areaName: 'Derecho',
    name: 'Derecho Laboral y Gestión de Planillas',
    slug: 'derecho-laboral-y-gestion-de-planillas',
    description:
      'Regímenes laborales, contratación, beneficios sociales y fiscalización laboral en el Perú.',
    type: ProgramType.DiplomaCourse,
    modality: ProgramModality.Distance,
    modules: [
      {
        name: 'Contratos y regímenes laborales',
        description: 'Análisis práctico del régimen general y regímenes especiales.',
      },
    ],
  },
  {
    areaName: 'Cursos técnicos',
    name: 'Electricidad e Instalaciones Industriales',
    slug: 'electricidad-e-instalaciones-industriales',
    description:
      'Diseño, montaje y mantenimiento preventivo de tableros e instalaciones eléctricas.',
    type: ProgramType.Specialization,
    modality: ProgramModality.OnSite,
    modules: [
      {
        name: 'Circuitos eléctricos y lectura de planos',
        description: 'Interpretación técnica y cálculo de cargas.',
      },
    ],
  },
] as const;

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

  let areasInserted = 0;
  const areaByName = new Map<string, Area>();

  for (const data of AREAS_DATA) {
    let entity = await areas.findOneBy({ name: data.name });
    if (!entity) {
      entity = await areas.save(areas.create(data));
      areasInserted += 1;
    }
    areaByName.set(entity.name, entity);
  }

  let programsInserted = 0;
  let modulesInserted = 0;
  const programBySlug = new Map<string, Program>();

  for (const data of PROGRAMS_DATA) {
    const area = areaByName.get(data.areaName);
    if (!area) continue;

    let program = await programs.findOneBy({ slug: data.slug });
    if (!program) {
      program = await programs.save(
        programs.create({
          areaId: area.id,
          name: data.name,
          slug: data.slug,
          description: data.description,
          imageUrl: null,
          type: data.type,
          modality: data.modality,
        }),
      );
      programsInserted += 1;
    }
    programBySlug.set(program.slug, program);

    for (const moduleData of data.modules) {
      const exists = await modules.existsBy({
        programId: program.id,
        name: moduleData.name,
      });
      if (exists) continue;

      await modules.save(
        modules.create({
          programId: program.id,
          name: moduleData.name,
          description: moduleData.description,
        }),
      );
      modulesInserted += 1;
    }
  }

  return { areasInserted, programsInserted, modulesInserted, programBySlug };
}
