import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ReportesModule } from './reportes/reportes.module';
import { ConexionesModule } from './conexiones/conexiones.module';
import { Reporte } from './entities/reporte.entity';
import { Foto } from './entities/foto.entity';
import { Actualizacion } from './entities/actualizacion.entity';
import { Conexion } from './entities/conexion.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', 'localhost'),
        port: parseInt(config.get('DB_PORT', '3306'), 10),
        username: config.get('DB_USERNAME', 'root'),
        password: config.get('DB_PASSWORD', ''),
        database: config.get('DB_DATABASE', 'reencuentro'),
        entities: [Reporte, Foto, Actualizacion, Conexion],
        // Solo para el prototipo: crea/actualiza las tablas automaticamente.
        // En produccion se debe reemplazar por migraciones.
        synchronize: config.get('DB_SYNC', 'true') === 'true',
      }),
    }),
    // Sirve las fotos subidas en /uploads/*
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    ReportesModule,
    ConexionesModule,
  ],
})
export class AppModule {}
