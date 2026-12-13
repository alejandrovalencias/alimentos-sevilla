import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Esquema inicial.
 * usuarios 1─N solicitudes 1─N analisis_ia
 *                         1─N notificaciones
 */
export class Inicial1797180176857 implements MigrationInterface {
  name = 'Inicial1797180176857';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "area_enum" AS ENUM('Tecnología', 'Finanzas', 'Recursos Humanos', 'Operaciones')`);
    await q.query(`CREATE TYPE "estado_enum" AS ENUM('Pendiente', 'En curso', 'Resuelta')`);
    await q.query(`CREATE TYPE "prioridad_enum" AS ENUM('Baja', 'Media', 'Alta')`);
    await q.query(`CREATE TYPE "categoria_enum" AS ENUM('Incidente tecnológico', 'Solicitud financiera', 'Gestión de personal', 'Requerimiento operativo', 'Consulta general')`);
    await q.query(`CREATE SEQUENCE "solicitud_codigo_seq" START 1`);

    await q.query(`CREATE TABLE "usuarios" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "email" character varying(160) NOT NULL,
      "nombre" character varying(120) NOT NULL,
      "password_hash" character varying(100) NOT NULL,
      CONSTRAINT "UQ_usuarios_email" UNIQUE ("email"),
      CONSTRAINT "PK_usuarios" PRIMARY KEY ("id"))`);

    await q.query(`CREATE TABLE "solicitudes" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "codigo" character varying(20) NOT NULL DEFAULT 'SOL-' || lpad(nextval('solicitud_codigo_seq')::text, 3, '0'),
      "titulo" character varying(120) NOT NULL,
      "descripcion" text NOT NULL,
      "area" "area_enum" NOT NULL,
      "estado" "estado_enum" NOT NULL DEFAULT 'Pendiente',
      "prioridad" "prioridad_enum" NOT NULL,
      "creado_por_id" uuid NOT NULL,
      CONSTRAINT "UQ_solicitudes_codigo" UNIQUE ("codigo"),
      CONSTRAINT "PK_solicitudes" PRIMARY KEY ("id"),
      CONSTRAINT "FK_solicitudes_usuario" FOREIGN KEY ("creado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT)`);
    await q.query(`ALTER SEQUENCE "solicitud_codigo_seq" OWNED BY "solicitudes"."codigo"`);

    await q.query(`CREATE TABLE "analisis_ia" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "solicitud_id" uuid NOT NULL,
      "categoria" "categoria_enum" NOT NULL,
      "area" "area_enum" NOT NULL,
      "prioridad" "prioridad_enum" NOT NULL,
      "impacto" character varying(120) NOT NULL,
      "accion_recomendada" character varying(250) NOT NULL,
      "origen" character varying(20) NOT NULL,
      "modelo" character varying(80),
      CONSTRAINT "PK_analisis_ia" PRIMARY KEY ("id"),
      CONSTRAINT "FK_analisis_solicitud" FOREIGN KEY ("solicitud_id") REFERENCES "solicitudes"("id") ON DELETE CASCADE)`);

    await q.query(`CREATE TABLE "notificaciones" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "solicitud_id" uuid NOT NULL,
      "resultado" character varying(10) NOT NULL,
      "id_externo" character varying(40),
      "detalle_error" character varying(250),
      CONSTRAINT "PK_notificaciones" PRIMARY KEY ("id"),
      CONSTRAINT "FK_notificaciones_solicitud" FOREIGN KEY ("solicitud_id") REFERENCES "solicitudes"("id") ON DELETE CASCADE)`);

    await q.query(`CREATE INDEX "IDX_solicitudes_filtros" ON "solicitudes" ("estado", "prioridad", "area")`);
    await q.query(`CREATE INDEX "IDX_analisis_solicitud" ON "analisis_ia" ("solicitud_id", "created_at")`);
    await q.query(`CREATE INDEX "IDX_notificaciones_solicitud" ON "notificaciones" ("solicitud_id", "created_at")`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "notificaciones"`);
    await q.query(`DROP TABLE "analisis_ia"`);
    await q.query(`DROP TABLE "solicitudes"`);
    await q.query(`DROP TABLE "usuarios"`);
    await q.query(`DROP TYPE "categoria_enum"`);
    await q.query(`DROP TYPE "prioridad_enum"`);
    await q.query(`DROP TYPE "estado_enum"`);
    await q.query(`DROP TYPE "area_enum"`);
  }
}
