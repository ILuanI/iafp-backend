import { UsersService } from './users.service.js';

describe('UsersService', () => {
  it('never returns a password hash after creating a user', async () => {
    const users = {
      create: vi.fn((value) => value),
      save: vi.fn().mockResolvedValue({ id: 4, passwordHash: 'argon-hash' }),
      findOne: vi.fn().mockResolvedValue({
        id: 4,
        email: 'person@example.com',
        firstName: 'First',
        lastName: 'Last',
        role: { name: 'editor' },
      }),
    };
    const roles = { existsBy: vi.fn().mockResolvedValue(true) };
    const service = new UsersService(users as never, roles as never);
    const result = await service.create({
      roleId: 2,
      firstName: 'First',
      lastName: 'Last',
      email: 'person@example.com',
      password: 'long-password-123',
      isActive: true,
    });
    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        passwordHash: expect.stringMatching(/^\$argon2id\$/),
      }),
    );
    expect(result).not.toHaveProperty('passwordHash');
  });
});
