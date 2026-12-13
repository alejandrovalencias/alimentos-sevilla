import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalisisIa } from './analisis.entity';
import { AnalisisRepository } from './analisis.repository';
import { AnalisisService } from './analisis.service';
import { ANALISIS_PROVIDER } from './providers/analisis-provider';
import { SimuladoProvider } from './providers/simulado.provider';

@Module({
  imports: [TypeOrmModule.forFeature([AnalisisIa])],
  providers: [
    AnalisisRepository,
    AnalisisService,
    // Parte 2: elegir OpenAIProvider cuando AI_MODE=openai.
    { provide: ANALISIS_PROVIDER, useClass: SimuladoProvider },
  ],
  exports: [AnalisisService],
})
export class AnalisisModule {}
