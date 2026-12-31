import type { EntityManager } from 'typeorm';
import { Role } from '../../modules/identity/entities/role.entity.js';

const DEFAULT_ROLES = [
  { name: 'admin', description: 'Acceso completo al sistema institucional' },
  {
    name: 'editor',
    description: 'Acceso editorial a contenido, oferta académica y empleos',
  },
] as const;

export async function seedRoles(manager: EntityManager): Promise<number> {
  const repository = manager.getRepository(Role);
  let inserted = 0;

  for (const data of DEFAULT_ROLES) {
    if (await repository.existsBy({ name: data.name })) continue;
    await repository.save(repository.create(data));
    inserted += 1;
  }

  return inserted;
}
