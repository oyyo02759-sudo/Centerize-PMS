import { Module } from '@nestjs/common';
import { WorkInstructionController } from './work-instruction.controller';
import { WorkInstructionService } from './work-instruction.service';

@Module({
  controllers: [WorkInstructionController],
  providers: [WorkInstructionService],
  exports: [WorkInstructionService],
})
export class WorkInstructionModule {}
