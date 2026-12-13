import { MigrationInterface, QueryRunner } from 'typeorm';

/** Traza de auditoría de solicitudes (quién, qué, cuándo). Sin FK a solicitudes: sobrevive a la eliminación. */
export class HistorialSolicitudes1797190000000 implements MigrationInterface {
  name = 'HistorialSolicitudes1797190000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "historial_solicitudes" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "solicitud_id" uuid NOT NULL,
      "codigo" character varying(20) NOT NULL,
      "accion" character varying(30) NOT NULL,
      "usuario_id" uuid NOT NULL,
      "cambios" jsonb,
      "detalle" character varying(250),
      CONSTRAINT "PK_historial_solicitudes" PRIMARY KEY ("id"),
      CONSTRAINT "FK_historial_usuario" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT)`);
    await q.query(`CREATE INDEX "IDX_historial_solicitud" ON "historial_solicitudes" ("solicitud_id", "created_at")`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "historial_solicitudes"`);
  }
}
