import { Global, Module } from '@nestjs/common';
import { AppConfigService } from '../config/config.service';
import {
  AddressCoordinateResolverService,
  createLocationGeocodingProvider,
  LOCATION_GEOCODING_PROVIDER,
} from './location-geocoding.provider';
import {
  createLocationStaticMapProvider,
  LOCATION_STATIC_MAP_PROVIDER,
  LocationStaticMapCacheService,
  LocationStaticMapService,
} from './location-static-map.provider';

@Global()
@Module({
  providers: [
    {
      provide: LOCATION_GEOCODING_PROVIDER,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => createLocationGeocodingProvider(config),
    },
    {
      provide: LOCATION_STATIC_MAP_PROVIDER,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => createLocationStaticMapProvider(config),
    },
    AddressCoordinateResolverService,
    LocationStaticMapCacheService,
    LocationStaticMapService,
  ],
  exports: [
    LOCATION_GEOCODING_PROVIDER,
    LOCATION_STATIC_MAP_PROVIDER,
    AddressCoordinateResolverService,
    LocationStaticMapCacheService,
    LocationStaticMapService,
  ],
})
export class LocationModule {}
