import type { EntityManager } from 'typeorm';
import {
  Institution,
  InstitutionType,
} from '../../modules/institutional/entities/institution.entity.js';
import { Resolution } from '../../modules/institutional/entities/resolution.entity.js';

const INSTITUTIONS_DATA = [
  {
    name: 'Universidad Nacional de Trujillo (UNT)',
    type: InstitutionType.University,
    logoUrl: null,
    website: 'https://www.unitru.edu.pe',
  },
  {
    name: 'Universidad Nacional Santiago Antúnez de Mayolo (UNASAM)',
    type: InstitutionType.University,
    logoUrl: null,
    website: 'https://www.unasam.edu.pe',
  },
  {
    name: 'Universidad Nacional San Luis Gonzaga (UNICA)',
    type: InstitutionType.University,
    logoUrl: null,
    website: 'https://www.unica.edu.pe',
  },
  {
    name: 'Institución Educativa Inicial N.º 1566 "El Piloto"',
    type: InstitutionType.Other,
    logoUrl: null,
    website: null,
  },
  {
    name: 'Institución Educativa Inicial N.º 1575 "Barcia Boniffatti"',
    type: InstitutionType.Other,
    logoUrl: null,
    website: null,
  },
  {
    name: 'Institución Educativa N.º 119 "Luis Felipe de las Casas"',
    type: InstitutionType.Other,
    logoUrl: null,
    website: null,
  },
  {
    name: 'Institución Educativa Particular "Los Angelitos"',
    type: InstitutionType.Other,
    logoUrl: null,
    website: null,
  },
] as const;

const RESOLUTIONS_DATA = [
  {
    institutionName: 'Universidad Nacional Santiago Antúnez de Mayolo (UNASAM)',
    number: 'Resolución N.º 817-2025-UNASAM',
    issueDate: '2025-05-12',
    fileUrl:
      'https://iafpinstituto.edu.pe/images/resolutions/documents/817-2025-unasam.jpg',
  },
  {
    institutionName: 'Universidad Nacional de Trujillo (UNT)',
    number: 'Resolución N.º 1474-2025/UNT',
    issueDate: '2025-07-08',
    fileUrl:
      'https://iafpinstituto.edu.pe/images/resolutions/documents/1474-2025-unt.jpg',
  },
  {
    institutionName: 'Universidad Nacional de Trujillo (UNT)',
    number: 'Resolución N.º 1475-2025/UNT',
    issueDate: '2025-07-08',
    fileUrl:
      'https://iafpinstituto.edu.pe/images/resolutions/documents/1475-2025-unt.jpg',
  },
  {
    institutionName: 'Universidad Nacional San Luis Gonzaga (UNICA)',
    number: 'Resolución N.º 1822-UNICA-2019',
    issueDate: '2019-11-20',
    fileUrl:
      'https://iafpinstituto.edu.pe/images/resolutions/documents/1822-r-unica-2019.jpg',
  },
] as const;

export interface InstitutionalSeedResult {
  institutionsInserted: number;
  resolutionsInserted: number;
  institutionByName: Map<string, Institution>;
}

export async function seedInstitutional(
  manager: EntityManager,
): Promise<InstitutionalSeedResult> {
  const institutions = manager.getRepository(Institution);
  const resolutions = manager.getRepository(Resolution);

  let institutionsInserted = 0;
  const institutionByName = new Map<string, Institution>();

  for (const data of INSTITUTIONS_DATA) {
    let entity = await institutions.findOneBy({ name: data.name });
    if (!entity) {
      entity = await institutions.save(institutions.create(data));
      institutionsInserted += 1;
    }
    institutionByName.set(entity.name, entity);
  }

  let resolutionsInserted = 0;
  for (const data of RESOLUTIONS_DATA) {
    const institution = institutionByName.get(data.institutionName);
    if (!institution) continue;

    const exists = await resolutions.existsBy({
      institutionId: institution.id,
      number: data.number,
    });
    if (exists) continue;

    await resolutions.save(
      resolutions.create({
        institutionId: institution.id,
        number: data.number,
        issueDate: data.issueDate,
        fileUrl: data.fileUrl,
      }),
    );
    resolutionsInserted += 1;
  }

  return { institutionsInserted, resolutionsInserted, institutionByName };
}
