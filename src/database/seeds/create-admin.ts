import * as argon2 from 'argon2';
import { dataSource } from '../data-source.js';
import { Role } from '../../modules/identity/entities/role.entity.js';
import { User } from '../../modules/identity/entities/user.entity.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const firstName = process.env.ADMIN_FIRST_NAME?.trim();
const lastName = process.env.ADMIN_LAST_NAME?.trim();
if (!email || !password || !firstName || !lastName)
  throw new Error(
    'ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FIRST_NAME and ADMIN_LAST_NAME are required.',
  );
if (password.length < 12)
  throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');

await dataSource.initialize();
try {
  await dataSource.transaction(async (manager) => {
    const roles = manager.getRepository(Role);
    for (const [name, description] of [
      ['admin', 'Full system access'],
      ['editor', 'Content, academic and employment access'],
    ]) {
      if (!(await roles.existsBy({ name })))
        await roles.save(roles.create({ name, description }));
    }
    const users = manager.getRepository(User);
    const existing = await users.findOneBy({ email });
    if (existing) throw new Error('ADMIN_EMAIL already belongs to a user.');
    const adminRole = await roles.findOneByOrFail({ name: 'admin' });
    await users.save(
      users.create({
        email,
        firstName,
        lastName,
        roleId: adminRole.id,
        passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
        isActive: true,
      }),
    );
  });
  console.log(`Administrator created for ${email}.`);
} finally {
  await dataSource.destroy();
}
