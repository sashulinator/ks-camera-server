import { Injectable } from '@nestjs/common'
import { ConfigService as NestConfigService } from '@nestjs/config'

@Injectable()
export class ConfigService {
  // DATABASE
  readonly DATABASE_URL: string
  readonly DATABASE_POOL_MIN: number
  readonly DATABASE_POOL_MAX: number

  // WORKSHOP
  readonly WORKSHOP_DATABASE_URL: string
  readonly WORKSHOP_DATABASE_POOL_MIN: number
  readonly WORKSHOP_DATABASE_POOL_MAX: number

  // MINIO
  readonly MINIO_URL: string
  readonly MINIO_ACCESS_KEY: string
  readonly MINIO_SECRET_KEY: string
  readonly MINIO_ARTIFACTS_PATH: string

  // AIRFLOW
  readonly AIRFLOW_URL: string
  readonly AIRFLOW_PASSWORD: string
  readonly AIRFLOW_USER: string

  // KEYCLOAK
  readonly KEYCLOAK_URL: string
  readonly KEYCLOAK_REALM: string
  readonly KEYCLOAK_CLIENT_ID: string
  readonly KEYCLOAK_CLIENT_SECRET: string

  constructor(private configService: NestConfigService) {
    // DATABASE
    this.DATABASE_URL = this.configService.getOrThrow('DATABASE_URL')
    this.DATABASE_POOL_MIN = parseInt(this.configService.getOrThrow('DATABASE_POOL_MIN'))
    this.DATABASE_POOL_MAX = parseInt(this.configService.getOrThrow('DATABASE_POOL_MAX'))

    // WORKSHOP
    this.WORKSHOP_DATABASE_URL = this.configService.getOrThrow('WORKSHOP_DATABASE_URL')
    this.WORKSHOP_DATABASE_POOL_MIN = parseInt(this.configService.getOrThrow('WORKSHOP_DATABASE_POOL_MIN'))
    this.WORKSHOP_DATABASE_POOL_MAX = parseInt(this.configService.getOrThrow('WORKSHOP_DATABASE_POOL_MAX'))

    // MINIO
    this.MINIO_URL = this.configService.getOrThrow('MINIO_URL')
    this.MINIO_ACCESS_KEY = this.configService.getOrThrow('MINIO_ACCESS_KEY')
    this.MINIO_SECRET_KEY = this.configService.getOrThrow('MINIO_SECRET_KEY')
    this.MINIO_ARTIFACTS_PATH = this.configService.getOrThrow('MINIO_ARTIFACTS_PATH')

    // AIRFLOW
    this.AIRFLOW_URL = this.configService.getOrThrow('AIRFLOW_URL')
    this.AIRFLOW_PASSWORD = this.configService.getOrThrow('AIRFLOW_PASSWORD')
    this.AIRFLOW_USER = this.configService.getOrThrow('AIRFLOW_USER')

    // KEYCLOAK
    this.KEYCLOAK_URL = this.configService.getOrThrow('KEYCLOAK_URL')
    this.KEYCLOAK_REALM = this.configService.getOrThrow('KEYCLOAK_REALM')
    this.KEYCLOAK_CLIENT_ID = this.configService.getOrThrow('KEYCLOAK_CLIENT_ID')
    this.KEYCLOAK_CLIENT_SECRET = this.configService.getOrThrow('KEYCLOAK_CLIENT_SECRET')
  }
}
