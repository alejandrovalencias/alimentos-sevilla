import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Api401 } from '../common/swagger-respuestas';
import { COOKIE_AUTH } from '../swagger';
import { AnalisisService } from './analisis.service';

@ApiTags('Análisis IA')
@ApiCookieAuth(COOKIE_AUTH)
@Api401()
@Controller('analisis')
export class AnalisisController {
  constructor(private readonly analisis: AnalisisService) {}

  @ApiOperation({
    summary: 'Modo de análisis de IA activo',
    description: '`openai` (modelo real, con su nombre) o `simulado` (reglas locales). Depende de AI_MODE; nunca expone la clave.',
  })
  @ApiOkResponse({ schema: { example: { modo: 'openai', modelo: 'gpt-5.6-luna' } } })
  @Get('modo')
  modo() {
    return this.analisis.modo();
  }
}
