import { DynamicModule, Module, ModuleMetadata, Provider } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MaterialAccessController } from './material-access.controller';
import {
  MATERIAL_ACCESS_LOOKUP,
  MaterialAccessPolicyService,
  UnconfiguredMaterialAccessLookup,
} from './material-access.policy';
import { MaterialAccessService } from './material-access.service';
import { DevMaterialStorageService } from './dev-material-storage.service';
import {
  SAFE_MATERIAL_URL_PROVIDER,
  createSafeMaterialUrlProvider,
} from './material-safe-url.provider';

@Module({
  imports: [AuthModule],
  controllers: [MaterialAccessController],
  providers: [
    {
      provide: MATERIAL_ACCESS_LOOKUP,
      useFactory: () => new UnconfiguredMaterialAccessLookup(),
    },
    {
      provide: MaterialAccessPolicyService,
      useFactory: (lookup) => new MaterialAccessPolicyService(lookup),
      inject: [MATERIAL_ACCESS_LOOKUP],
    },
    MaterialAccessService,
    DevMaterialStorageService,
    {
      provide: SAFE_MATERIAL_URL_PROVIDER,
      useFactory: () => createSafeMaterialUrlProvider(),
    },
  ],
  exports: [MaterialAccessService, SAFE_MATERIAL_URL_PROVIDER],
})
export class MaterialAccessModule {
  static registerLookup(lookupProvider: Provider, imports: ModuleMetadata['imports'] = []): DynamicModule {
    return {
      module: MaterialAccessModule,
      imports: [AuthModule, ...imports],
      controllers: [MaterialAccessController],
      providers: [
        lookupProvider,
        {
          provide: MaterialAccessPolicyService,
          useFactory: (lookup) => new MaterialAccessPolicyService(lookup),
          inject: [MATERIAL_ACCESS_LOOKUP],
        },
        MaterialAccessService,
        DevMaterialStorageService,
        {
          provide: SAFE_MATERIAL_URL_PROVIDER,
          useFactory: () => createSafeMaterialUrlProvider(),
        },
      ],
      exports: [MaterialAccessService, SAFE_MATERIAL_URL_PROVIDER],
    };
  }
}
