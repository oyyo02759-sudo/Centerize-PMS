import { Injectable, NotFoundException } from '@nestjs/common';
import {
  Prisma,
  WorkInstruction,
  WorkInstructionStep,
} from '@prisma/client';
import { jsonRecord } from '../../common/serialize';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWorkInstructionInput,
  ListWorkInstructionsFilter,
  UpdateWorkInstructionInput,
  WorkInstructionDetailDto,
  WorkInstructionStepInput,
  WorkInstructionSummaryDto,
} from './work-instruction.types';

type WorkInstructionWithSteps = WorkInstruction & { steps: WorkInstructionStep[] };

@Injectable()
export class WorkInstructionService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    filter: ListWorkInstructionsFilter,
  ): Promise<WorkInstructionSummaryDto[]> {
    const where: Prisma.WorkInstructionWhereInput = { deletedAt: null };
    if (filter.category) where.category = filter.category;
    if (filter.status) where.status = filter.status;
    if (filter.q) {
      where.OR = [
        { title: { contains: filter.q, mode: 'insensitive' } },
        { summary: { contains: filter.q, mode: 'insensitive' } },
      ];
    }

    const records = await this.prisma.workInstruction.findMany({
      where,
      orderBy: [{ category: 'asc' }, { title: 'asc' }],
      include: { _count: { select: { steps: true } } },
    });

    return records.map((record) => ({
      id: record.id,
      category: record.category,
      title: record.title,
      summary: record.summary,
      status: record.status,
      version: record.version,
      tags: record.tags,
      stepCount: record._count.steps,
      updatedAt: record.updatedAt.toISOString(),
    }));
  }

  async getOne(id: string): Promise<WorkInstructionDetailDto> {
    const record = await this.prisma.workInstruction.findFirst({
      where: { id, deletedAt: null },
      include: { steps: { orderBy: { stepNumber: 'asc' } } },
    });
    if (!record) {
      throw new NotFoundException(`Work instruction ${id} not found`);
    }
    return this.toDetail(record);
  }

  async create(
    input: CreateWorkInstructionInput,
  ): Promise<WorkInstructionDetailDto> {
    const organizationId = await this.resolveOrganizationId(input.organizationId);

    const record = await this.prisma.workInstruction.create({
      data: {
        organizationId,
        category: input.category,
        title: input.title,
        summary: input.summary ?? null,
        status: input.status ?? 'DRAFT',
        tags: input.tags ?? [],
        steps: { create: this.stepCreateData(input.steps ?? []) },
      },
      include: { steps: { orderBy: { stepNumber: 'asc' } } },
    });

    return this.toDetail(record);
  }

  async update(
    id: string,
    input: UpdateWorkInstructionInput,
  ): Promise<WorkInstructionDetailDto> {
    await this.findOrThrow(id);

    const record = await this.prisma.$transaction(async (tx) => {
      if (input.steps) {
        // Replace the full step set so ordering stays consistent.
        await tx.workInstructionStep.deleteMany({ where: { workInstructionId: id } });
      }

      await tx.workInstruction.update({
        where: { id },
        data: {
          category: input.category,
          title: input.title,
          summary: input.summary,
          status: input.status,
          tags: input.tags,
          version: { increment: 1 },
          ...(input.steps
            ? { steps: { create: this.stepCreateData(input.steps) } }
            : {}),
        },
      });

      return tx.workInstruction.findFirstOrThrow({
        where: { id },
        include: { steps: { orderBy: { stepNumber: 'asc' } } },
      });
    });

    return this.toDetail(record);
  }

  async publish(id: string): Promise<WorkInstructionDetailDto> {
    await this.findOrThrow(id);
    const record = await this.prisma.workInstruction.update({
      where: { id },
      data: { status: 'PUBLISHED' },
      include: { steps: { orderBy: { stepNumber: 'asc' } } },
    });
    return this.toDetail(record);
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    await this.findOrThrow(id);
    await this.prisma.workInstruction.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }

  private stepCreateData(
    steps: WorkInstructionStepInput[],
  ): Prisma.WorkInstructionStepCreateWithoutWorkInstructionInput[] {
    return steps.map((step, index) => ({
      stepNumber: index + 1,
      title: step.title,
      body: step.body ?? null,
    }));
  }

  private async findOrThrow(id: string): Promise<WorkInstruction> {
    const record = await this.prisma.workInstruction.findFirst({
      where: { id, deletedAt: null },
    });
    if (!record) {
      throw new NotFoundException(`Work instruction ${id} not found`);
    }
    return record;
  }

  private async resolveOrganizationId(provided?: string): Promise<string> {
    if (provided) return provided;
    const org = await this.prisma.organization.findFirst({
      where: { deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
    if (!org) {
      throw new NotFoundException('No organization found to attach the work instruction to');
    }
    return org.id;
  }

  private toDetail(record: WorkInstructionWithSteps): WorkInstructionDetailDto {
    return {
      id: record.id,
      organizationId: record.organizationId,
      category: record.category,
      title: record.title,
      summary: record.summary,
      status: record.status,
      version: record.version,
      tags: record.tags,
      metadata: jsonRecord(record.metadata),
      steps: record.steps.map((step) => ({
        id: step.id,
        stepNumber: step.stepNumber,
        title: step.title,
        body: step.body,
      })),
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }
}
