import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Roles de usuario: admin | usuario (por defecto usuario).
 * Los usuarios que ya existían pasan a admin para conservar los permisos que tenían.
 */
export class RolesUsuarios1797210000000 implements MigrationInterface {
  name = 'RolesUsuarios1797210000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "usuarios" ADD "rol" character varying(20) NOT NULL DEFAULT 'usuario'`);
    await q.query(`ALTER TABLE "usuarios" ADD CONSTRAINT "CHK_usuarios_rol" CHECK ("rol" IN ('admin', 'usuario'))`);
    await q.query(`UPDATE "usuarios" SET "rol" = 'admin'`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "usuarios" DROP CONSTRAINT "CHK_usuarios_rol"`);
    await q.query(`ALTER TABLE "usuarios" DROP COLUMN "rol"`);
  }
}
