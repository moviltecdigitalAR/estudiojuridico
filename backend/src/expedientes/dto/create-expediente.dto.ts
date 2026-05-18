import { IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateExpedienteDto {
  @ApiProperty()
  @IsString()
  numero: string;

  @ApiProperty()
  @IsString()
  caratula: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fuero?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  juzgado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  secretaria?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jurisdiccion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  prioridad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty()
  @IsUUID()
  clienteId: string;

  @ApiProperty()
  @IsUUID()
  abogadoId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estudioId?: string;
}
