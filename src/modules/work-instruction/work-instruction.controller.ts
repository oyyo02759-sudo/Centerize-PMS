import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { WorkInstructionService } from './work-instruction.service';

const STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
type Status = (typeof STATUSES)[number];

class StepDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  body?: string | null;
}

class CreateWorkInstructionDto {
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @IsString()
  category!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  summary?: string | null;

  @IsOptional()
  @IsIn(STATUSES)
  status?: Status;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StepDto)
  steps?: StepDto[];
}

class UpdateWorkInstructionDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  summary?: string | null;

  @IsOptional()
  @IsIn(STATUSES)
  status?: Status;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StepDto)
  steps?: StepDto[];
}

@Controller('work-instructions')
export class WorkInstructionController {
  constructor(private readonly service: WorkInstructionService) {}

  @Get()
  list(
    @Query('category') category?: string,
    @Query('status') status?: Status,
    @Query('q') q?: string,
  ) {
    return this.service.list({ category, status, q });
  }

  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getOne(id);
  }

  @Post()
  create(@Body() body: CreateWorkInstructionDto) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateWorkInstructionDto,
  ) {
    return this.service.update(id, body);
  }

  @Post(':id/publish')
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.publish(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
