import { randomUUID } from 'node:crypto';
import type { AuthSession, LoginInput, RegisterInput, User } from '../../../shared/contracts';
import type { Database } from '../database/types';
import { HttpError } from '../http/errors';
import { createToken, hashPassword, hashToken, verifyPassword } from './passwords';

interface StoredUser extends User {
  passwordHash: string;
}
const USER_COLUMNS = 'id, email, name, created_at AS createdAt';

export class AuthService {
  constructor(
    private readonly database: Database,
    private readonly sessionLifetimeMs: number,
  ) {}

  async register(input: RegisterInput): Promise<AuthSession> {
    if (await this.database.get('SELECT id FROM users WHERE email = ?', [input.email])) {
      throw new HttpError(409, 'Пользователь с таким email уже существует');
    }
    const user: User = {
      id: randomUUID(),
      email: input.email,
      name: input.name,
      createdAt: new Date().toISOString(),
    };
    const passwordHash = await hashPassword(input.password);
    const token = createToken();
    const expiresAt = this.expiryDate();
    await this.database.batch([
      {
        sql: 'INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
        params: [user.id, user.email, user.name, passwordHash, user.createdAt],
      },
      {
        sql: 'INSERT INTO workspaces (user_id, mode, updated_at) VALUES (?, ?, ?)',
        params: [user.id, 'personal', user.createdAt],
      },
      {
        sql: 'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
        params: [hashToken(token), user.id, expiresAt],
      },
    ]);
    return { user, token, expiresAt };
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const stored = await this.database.get<StoredUser>(
      `SELECT ${USER_COLUMNS}, password_hash AS passwordHash FROM users WHERE email = ?`,
      [input.email],
    );
    if (!stored || !(await verifyPassword(input.password, stored.passwordHash))) {
      throw new HttpError(401, 'Неверный email или пароль');
    }
    const token = createToken();
    const expiresAt = this.expiryDate();
    await this.database.run('DELETE FROM sessions WHERE expires_at <= ?', [
      new Date().toISOString(),
    ]);
    await this.database.run(
      'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
      [hashToken(token), stored.id, expiresAt],
    );
    const { passwordHash: _passwordHash, ...user } = stored;
    return { user, token, expiresAt };
  }

  async authenticate(token: string): Promise<User> {
    const user = await this.database.get<User>(
      'SELECT users.id, users.email, users.name, users.created_at AS createdAt FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires_at > ?',
      [hashToken(token), new Date().toISOString()],
    );
    if (!user) throw new HttpError(401, 'Сессия истекла. Войдите снова.');
    return user;
  }

  async logout(token: string): Promise<void> {
    await this.database.run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
  }

  private expiryDate(): string {
    return new Date(Date.now() + this.sessionLifetimeMs).toISOString();
  }
}
