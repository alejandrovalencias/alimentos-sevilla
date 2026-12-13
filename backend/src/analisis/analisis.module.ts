import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalisisController } from './analisis.controller';
import { AnalisisIa } from './analisis.entity';
import { AnalisisRepository } from './analisis.repository';
import { AnalisisService } from './analisis.service';
import { ANALISIS_PROVIDER, ANALISIS_RESPALDO, AnalisisProvider } from './providers/analisis-provider';
import { OpenAIProvider } from './providers/openai.provider';
import { SimuladoProvider } from './providers/simulado.provider';

/**
 * AI_MODE=simulado (por defecto): reglas locales, sin claves.
 * AI_MODE=openai + OPENAI_API_KEY: modelo real, con el simulado como respaldo.
 */
function elegirProveedor(config: ConfigService, simulado: SimuladoProvider): AnalisisProvider {
  const logger = new Logger('AnalisisModule');
  if (config.get<string>('AI_MODE', 'simulado') !== 'openai') return simulado;
  const apiKey = config.get<string>('OPENAI_API_KEY');
  if (!apiKey) {
    logger.warn('AI_MODE=openai pero falta OPENAI_API_KEY: se usa el análisis simulado');
    return simulado;
  }
  const modelo = config.get<string>('OPENAI_MODEL', 'gpt-5.6-luna');
  logger.log(`Análisis de IA con OpenAI (modelo ${modelo}); respaldo: simulado`);
  return new OpenAIProvider({
    apiKey,
    modelo,
    baseUrl: config.get<string>('OPENAI_BASE_URL'),
    timeoutMs: Number(config.get('OPENAI_TIMEOUT_MS', 15000)),
  });
}

@Module({
  imports: [TypeOrmModule.forFeature([AnalisisIa])],
  controllers: [AnalisisController],
  providers: [
    AnalisisRepository,
    AnalisisService,
    SimuladoProvider,
    { provide: ANALISIS_RESPALDO, useExisting: SimuladoProvider },
    { provide: ANALISIS_PROVIDER, inject: [ConfigService, SimuladoProvider], useFactory: elegirProveedor },
  ],
  exports: [AnalisisService],
})
export class AnalisisModule {}
