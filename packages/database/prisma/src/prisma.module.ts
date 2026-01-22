import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // 👈 Global means you import it once in AppModule, and use it everywhere
@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class PrismaModule { }