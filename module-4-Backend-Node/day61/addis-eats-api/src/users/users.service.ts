
import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { USER_REPOSITORY } from './users.repository';
import type { UsersRepository } from './users.repository';
import type { User } from './user.interface';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly usersRepository: UsersRepository,
  ) {}

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async createUser(
    email: string,
    passwordHash: string,
  ): Promise<User> {
    const user: User = {
      id: randomUUID(),
      email: email.toLowerCase(),
      passwordHash,
      roles: ['CUSTOMER'],
      refreshTokenHash: null,
    };

    return this.usersRepository.save(user);
  }

  save(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }
}
