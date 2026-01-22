import { Controller } from '@nestjs/common';
import { UsersService } from './users.service';
import { Body, Post } from '@nestjs/common';
import { RegisterDto } from '@repo/types';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async createUser(@Body() createUserDto: RegisterDto) {
    return this.usersService.createUser(createUserDto);
  }
}
