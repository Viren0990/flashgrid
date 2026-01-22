import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { RegisterDto } from '@repo/types';
import { PrismaService } from '@repo/database'; //i declared this in packages/database
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}
  async createUser(createUserDto: RegisterDto) {
    const { email, name, password } = createUserDto;
    const BCRYPT_SALT_ROUNDS = Number(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS'),
    );
    const hashedPassword = await bcrypt.hash(
      password,
      BCRYPT_SALT_ROUNDS || 10,
    );
    try {
      const user = await this.prisma.user.create({
        data: {
          email,
          name,
          password: hashedPassword,
        },
      });
      return {
        user: { email: user.email, name: user.name },
      };
    } catch {
      throw new InternalServerErrorException(
        'Something went wrong creating the user',
      );
    }
  }

  async getUserByEmail(email: string) {
    return await this.prisma.user.findUnique({ where: { email } });
  }

  async getUserById(id: string) {
    return await this.prisma.user.findUnique({ where: { id } });
  }
}
