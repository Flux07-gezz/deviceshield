import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedPlans1798249485272 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO plans (
        code,
        name,
        deductible_minor,
        coverage_limit_minor,
        waiting_period_days,
        monthly_premium_minor
      )
      VALUES
        ('BASIC', 'Basic Protection', 100000, 2500000, 14, 19900),
        ('PREMIUM', 'Premium Protection', 50000, 7500000, 7, 49900)
      ON CONFLICT (code) DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM plans
      WHERE code IN ('BASIC', 'PREMIUM')
    `);
  }
}
