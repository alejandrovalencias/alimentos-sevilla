import { MigrationInterface, QueryRunner } from 'typeorm';

/** La acción recomendada del análisis admite hasta 400 caracteres (antes 250). */
export class AccionRecomendada4001797200000000 implements MigrationInterface {
  name = 'AccionRecomendada4001797200000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "analisis_ia" ALTER COLUMN "accion_recomendada" TYPE character varying(400)`);
  }

  public async down(q: QueryRunner): Promise<void> {
    // Recorta lo que no quepa antes de volver a 250.
    await q.query(`UPDATE "analisis_ia" SET "accion_recomendada" = left("accion_recomendada", 250)`);
    await q.query(`ALTER TABLE "analisis_ia" ALTER COLUMN "accion_recomendada" TYPE character varying(250)`);
  }
}
