import type { EntityManager } from 'typeorm';
import {
  Lead,
  LeadModality,
} from '../../modules/leads/entities/lead.entity.js';
import type { Program } from '../../modules/academic/entities/program.entity.js';

const LEADS_DATA = [
  {
    firstName: 'María',
    lastName: 'Quispe Huamán',
    phone: '+51987654321',
    dni: '45678912',
    city: 'Trujillo',
    modality: LeadModality.Presencial,
    programSlug: 'auxiliar-de-educacion-inicial',
    email: 'maria.quispe@example.com',
  },
  {
    firstName: 'Carlos',
    lastName: 'Mendoza Rojas',
    phone: '+51912345678',
    dni: '41234567',
    city: 'Lima',
    modality: LeadModality.Virtual,
    programSlug: 'docencia-en-educacion-inicial',
    email: 'carlos.mendoza@example.com',
  },
  {
    firstName: 'Ana Lucía',
    lastName: 'Torres Castillo',
    phone: '+51945678123',
    dni: '47891234',
    city: 'Trujillo',
    modality: LeadModality.Presencial,
    programSlug: 'auxiliar-de-enfermeria',
    email: 'ana.torres@example.com',
  },
  {
    firstName: 'Jorge Luis',
    lastName: 'Vargas Paredes',
    phone: '+51934561278',
    dni: '40123456',
    city: 'Arequipa',
    modality: LeadModality.Distancia,
    programSlug: 'gestion-de-boticas-y-farmacias',
    email: 'jorge.vargas@example.com',
  },
  {
    firstName: 'Rosa',
    lastName: 'Díaz Fernández',
    phone: '+51956781234',
    dni: '48912345',
    city: 'Trujillo',
    modality: LeadModality.Virtual,
    programSlug: 'gestion-publica-contrataciones-del-estado',
    email: 'rosa.diaz@example.com',
  },
  {
    firstName: 'Diego',
    lastName: 'Sánchez Flores',
    phone: '+51967812345',
    dni: '46789123',
    city: 'Chiclayo',
    modality: LeadModality.Virtual,
    programSlug: 'seguridad-y-salud-ocupacional',
    email: 'diego.sanchez@example.com',
  },
  {
    firstName: 'Lucía',
    lastName: 'Ramírez Chávez',
    phone: '+51923456781',
    dni: '43456789',
    city: 'Cajamarca',
    modality: LeadModality.Distancia,
    programSlug: 'derecho-laboral-y-gestion-de-planillas',
    email: 'lucia.ramirez@example.com',
  },
  {
    firstName: 'Miguel Ángel',
    lastName: 'Cruz Salazar',
    phone: '+51978912345',
    dni: '44567891',
    city: 'Trujillo',
    modality: LeadModality.Presencial,
    programSlug: 'electricidad-e-instalaciones-industriales',
    email: 'miguel.cruz@example.com',
  },
] as const;

export async function seedLeads(
  manager: EntityManager,
  programBySlug: Map<string, Program>,
): Promise<number> {
  const repository = manager.getRepository(Lead);
  let inserted = 0;

  for (const data of LEADS_DATA) {
    const program = programBySlug.get(data.programSlug);
    if (!program) continue;

    const exists = await repository.existsBy({
      email: data.email,
      programId: program.id,
    });
    if (exists) continue;

    await repository.save(
      repository.create({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        dni: data.dni,
        city: data.city,
        modality: data.modality,
        programId: program.id,
        email: data.email,
      }),
    );
    inserted += 1;
  }

  return inserted;
}
