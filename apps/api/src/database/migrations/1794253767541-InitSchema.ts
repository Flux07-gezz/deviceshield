import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1794253767541 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE users (
        id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email         text NOT NULL UNIQUE,
        password_hash text NOT NULL,
        role          text NOT NULL CHECK (role IN ('CUSTOMER', 'ADJUSTER')),
        created_at    timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE plans (
        id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        code                  text NOT NULL UNIQUE CHECK (code IN ('BASIC', 'PREMIUM')),
        name                  text NOT NULL,
        deductible_minor      int NOT NULL CHECK (deductible_minor >= 0),
        coverage_limit_minor  int NOT NULL CHECK (coverage_limit_minor > 0),
        waiting_period_days   int NOT NULL CHECK (waiting_period_days >= 0),
        monthly_premium_minor int NOT NULL CHECK (monthly_premium_minor > 0)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE devices (
        id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id              uuid NOT NULL REFERENCES users(id),
        model                text NOT NULL,
        imei                 text NOT NULL,
        declared_value_minor int NOT NULL CHECK (declared_value_minor > 0),
        purchase_date        date NOT NULL,
        created_at           timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_devices_user_imei UNIQUE (user_id, imei)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX idx_devices_imei ON devices (imei)
    `);

    await queryRunner.query(`
      CREATE TABLE enrolments (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        device_id  uuid NOT NULL REFERENCES devices(id),
        plan_id    uuid NOT NULL REFERENCES plans(id),
        started_at timestamptz NOT NULL DEFAULT now(),
        status     text NOT NULL CHECK (status IN ('ACTIVE', 'CANCELLED'))
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_enrolments_one_active_per_device
        ON enrolments (device_id)
        WHERE status = 'ACTIVE'
    `);

    await queryRunner.query(`
      CREATE TABLE claims (
        id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id              uuid NOT NULL REFERENCES users(id),
        device_id            uuid NOT NULL REFERENCES devices(id),
        enrolment_id         uuid NOT NULL REFERENCES enrolments(id),
        incident_type        text NOT NULL,
        description          text NOT NULL,
        photo_url            text,
        claimed_amount_minor int NOT NULL CHECK (claimed_amount_minor > 0),
        status               text NOT NULL CHECK (status IN (
          'SUBMITTED',
          'UNDER_REVIEW',
          'APPROVED',
          'REJECTED',
          'REPAIR_IN_PROGRESS',
          'COMPLETED',
          'FLAGGED'
        )),
        version              int NOT NULL DEFAULT 1,
        risk_score           int,
        risk_level           text,
        payout_minor         int CHECK (payout_minor IS NULL OR payout_minor >= 0),
        idempotency_key      text NOT NULL,
        request_hash         text NOT NULL,
        created_at           timestamptz NOT NULL DEFAULT now(),
        updated_at           timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_claims_user_idempotency_key UNIQUE (user_id, idempotency_key)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX idx_claims_status_risk_score
        ON claims (status, risk_score DESC)
    `);
    await queryRunner.query(`
      CREATE INDEX idx_claims_user_id ON claims (user_id)
    `);

    await queryRunner.query(`
      CREATE TABLE claim_events (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        claim_id    uuid NOT NULL REFERENCES claims(id),
        from_status text CHECK (from_status IS NULL OR from_status IN (
          'SUBMITTED',
          'UNDER_REVIEW',
          'APPROVED',
          'REJECTED',
          'REPAIR_IN_PROGRESS',
          'COMPLETED',
          'FLAGGED'
        )),
        to_status   text NOT NULL CHECK (to_status IN (
          'SUBMITTED',
          'UNDER_REVIEW',
          'APPROVED',
          'REJECTED',
          'REPAIR_IN_PROGRESS',
          'COMPLETED',
          'FLAGGED'
        )),
        actor_type  text NOT NULL CHECK (actor_type IN ('SYSTEM', 'CUSTOMER', 'ADJUSTER')),
        actor_id    uuid,
        reason      text,
        metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at  timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE INDEX idx_claim_events_claim_created
        ON claim_events (claim_id, created_at)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS claim_events`);
    await queryRunner.query(`DROP TABLE IF EXISTS claims`);
    await queryRunner.query(`DROP TABLE IF EXISTS enrolments`);
    await queryRunner.query(`DROP TABLE IF EXISTS devices`);
    await queryRunner.query(`DROP TABLE IF EXISTS plans`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
  }
}
