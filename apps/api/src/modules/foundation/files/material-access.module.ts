import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MaterialAccessController } from './material-access.controller';
import { MaterialAccessService } from './material-access.service';

@Module({
  imports: [AuthModule],
  controllers: [MaterialAccessController],
  providers: [MaterialAccessService],
  exports: [MaterialAccessService],
})
export class MaterialAccessModule {}
