import { Global, Module } from '@nestjs/common';
import { AppConfigService } from '../config/config.service';
import {
  AddressCoordinateResolverService,
  createLocationGeocodingProvider,
  LOCATION_GEOCODING_PROVIDER,
} from './location-geocoding.provider';

@Global()
@Module({
  providers: [
    {
      provide: LOCATION_GEOCODING_PROVIDER,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => createLocationGeocodingProvider(config),
    },
    AddressCoordinateResolverService,
  ],
  exports: [LOCATION_GEOCODING_PROVIDER, AddressCoordinateResolverService],
})
export class LocationModule {}
