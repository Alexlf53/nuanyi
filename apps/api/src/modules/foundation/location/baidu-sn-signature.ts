import { createHash } from 'node:crypto';

export function appendBaiduSn(url: URL, sk: string): URL {
  const signedUrl = new URL(url);
  const source = `${url.pathname}${url.search}${sk}`;
  const sn = createHash('md5').update(encodeURIComponent(source)).digest('hex');

  signedUrl.searchParams.set('sn', sn);
  return signedUrl;
}
