import { Controller, Get, Post } from '@nestjs/common';

@Controller()
export class AppController {
  constructor() {}

  @Post()
  getHello() {
    return 'Hello World';
  }
}
