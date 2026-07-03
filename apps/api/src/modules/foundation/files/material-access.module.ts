import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MaterialAccessController } from './material-access.controller';
import { MaterialAccessService } from './material-access.service';
import {
  SAFE_MATERIAL_URL_PROVIDER,
  createSafeMaterialUrlProvider,
} from './material-safe-url.provider';

@Module({
  imports: [AuthModule],
  controllers: [MaterialAccessController],
  providers: [
    MaterialAccessService,
    {
      provide: SAFE_MATERIAL_URL_PROVIDER,
      useFactory: () => createSafeMaterialUrlProvider(),
    },
  ],
  exports: [MaterialAccessService, SAFE_MATERIAL_URL_PROVIDER],
})
export class MaterialAccessModule {}
