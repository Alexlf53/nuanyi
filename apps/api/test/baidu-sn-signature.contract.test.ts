import assert from 'node:assert/strict';

import { appendBaiduSn } from '../src/modules/foundation/location/baidu-sn-signature';

function main() {
  const url = new URL('https://api.map.baidu.com/geocoder/v2/?address=%E7%99%BE%E5%BA%A6%E5%A4%A7%E5%8E%A6&output=json&ak=yourak');
  const signed = appendBaiduSn(url, 'yoursk');

  assert.equal(
    signed.toString(),
    'https://api.map.baidu.com/geocoder/v2/?address=%E7%99%BE%E5%BA%A6%E5%A4%A7%E5%8E%A6&output=json&ak=yourak&sn=7de5a22212ffaa9e326444c75a58f9a0',
  );
}

main();
console.log('baidu sn signature contract passed');
