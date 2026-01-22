import { createZodDto } from 'nestjs-zod';
import { RegisterSchema, signinSchema } from './schemas/auth';

export * from './schemas/auth';

export class RegisterDto extends createZodDto(RegisterSchema) { }
export class SignInDto extends createZodDto(signinSchema) { }

