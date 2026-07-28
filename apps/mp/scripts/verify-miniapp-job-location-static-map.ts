import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mapMiniappJob } from '../src/adapters/miniapp-job-mapper';

const appRoot = resolve(import.meta.dirname, '..');
const detailSource = readFileSync(resolve(appRoot, 'src/subpackages/job/detail.vue'), 'utf8');
const mapAssetPath = resolve(appRoot, 'src/subpackages/job/job-location-static-map.png');

const job = mapMiniappJob({
  id: 'job-location-1',
  title: '无障碍客服专员',
  companyId: 'company-location-1',
  companyName: '暖益科技',
  province: '浙江省',
  city: '杭州市',
  district: '滨江区',
  address: '浙江省杭州市滨江区江南大道 88 号 A 座'
});

assert.equal(job.workAddressDetail, '江南大道 88 号 A 座', 'map address label must remove the API province, city, and district prefixes');
assert.equal(existsSync(mapAssetPath), true, 'job location must use the supplied local static map asset');
assert.match(detailSource, /job-location-static-map\.png/, 'job detail must reference the local static map asset');
assert.match(detailSource, /mode="aspectFill"/, 'static map must crop into its container without stretching');
assert.match(detailSource, /job-detail__map-address[\s\S]*jobDetail\.workAddressDetail/, 'map must render the API-derived detailed address above the pin');
assert.match(detailSource, /job-detail__map-address[\s\S]*position:\s*absolute[\s\S]*top:/, 'map address label must be positioned above the image pin');
assert.doesNotMatch(detailSource, /showMapReadiness|getLocation|chooseLocation|openLocation|地图服务/, 'job detail map must not invoke a map, location, or coordinate service');

console.info('miniapp job location static map verification passed');
