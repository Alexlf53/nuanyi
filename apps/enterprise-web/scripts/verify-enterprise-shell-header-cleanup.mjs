import { readFile } from 'node:fs/promises';

const [shell, styles] = await Promise.all([
  readFile(new URL('../src/features/enterprise-shell/enterprise-shell.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/app/globals.css', import.meta.url), 'utf8'),
]);

if (
  shell.includes('enterprise-sider-footer')
  || shell.includes('MenuFoldOutlined')
  || shell.includes('aria-label="折叠菜单"')
  || !shell.includes("padding: '0 20px 0 48px'")
  || styles.includes('.enterprise-sider-footer')
) {
  throw new Error('Enterprise shell must remove the unused sidebar account summary and menu collapse control.');
}

console.log('enterprise shell header cleanup guard passed');
