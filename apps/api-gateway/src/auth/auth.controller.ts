import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from '@repo/types';
import express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  async login(@Body() signInDto: SignInDto) {
    const { access_token, user } = await this.authService.login(signInDto);

    return {
      user,
      accessToken: access_token,
    };
  }
}
