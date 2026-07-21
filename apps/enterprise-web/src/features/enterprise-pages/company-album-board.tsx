'use client';

import { DeleteOutlined, DownOutlined, ReloadOutlined, UploadOutlined, UpOutlined } from '@ant-design/icons';
import type { CompanyAlbumItemDto } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Empty, Image, Progress, Space, Spin, Upload, message } from 'antd';
import { useEffect, useState } from 'react';

import { deleteCompanyAlbumItem, listCompanyAlbum, readCompanyAlbumPreview, reorderCompanyAlbum, uploadCompanyAlbumFile } from './company/company-album-api-adapter';

const maxItems = 12;
const maxFileSizeBytes = 10 * 1024 * 1024;
const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'];

export function CompanyAlbumBoard() {
  const [messageApi, holder] = message.useMessage();
  const [items, setItems] = useState<CompanyAlbumItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mutatingId, setMutatingId] = useState<string>();
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [previewError, setPreviewError] = useState<string>();

  async function load() {
    setLoading(true); setError(undefined);
    try { setItems((await listCompanyAlbum()).items); } catch (cause) { setError(cause instanceof Error ? cause.message : '公司相册暂不可用，请稍后重试。'); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setPreviewUrls({}); setPreviewError(undefined);
    void Promise.all(items.map(async (item) => [item.albumItemId, URL.createObjectURL(await readCompanyAlbumPreview(item.readUrl))] as const))
      .then((entries) => { if (!cancelled) { entries.forEach(([, url]) => urls.push(url)); setPreviewUrls(Object.fromEntries(entries)); } else entries.forEach(([, url]) => URL.revokeObjectURL(url)); })
      .catch((cause) => { if (!cancelled) setPreviewError(cause instanceof Error ? cause.message : '图片预览加载失败，请重试。'); });
    return () => { cancelled = true; urls.forEach((url) => URL.revokeObjectURL(url)); };
  }, [items]);

  async function upload(file: File) {
    if (!allowedMimeTypes.includes(file.type) || file.size > maxFileSizeBytes) { messageApi.error('请选择 png、jpeg 或 webp 图片，且单张不超过 10MB。'); return Upload.LIST_IGNORE; }
    if (items.length >= maxItems) { messageApi.error('公司相册最多上传 12 张图片。'); return Upload.LIST_IGNORE; }
    setUploading(true); setUploadProgress(0);
    try { await uploadCompanyAlbumFile(file, setUploadProgress); await load(); messageApi.success('图片已保存。'); } catch (cause) { messageApi.error(cause instanceof Error ? cause.message : '图片上传失败，请稍后重试。'); } finally { setUploading(false); setUploadProgress(0); }
    return Upload.LIST_IGNORE;
  }
  async function remove(item: CompanyAlbumItemDto) { setMutatingId(item.albumItemId); try { await deleteCompanyAlbumItem(item.albumItemId); await load(); } catch (cause) { messageApi.error(cause instanceof Error ? cause.message : '删除失败，请稍后重试。'); } finally { setMutatingId(undefined); } }
  async function move(index: number, direction: -1 | 1) {
    const next = [...items]; const target = index + direction; [next[index], next[target]] = [next[target], next[index]];
    setMutatingId(items[index].albumItemId); try { setItems(next); setItems((await reorderCompanyAlbum(next.map((item) => item.albumItemId))).items); } catch (cause) { await load(); messageApi.error(cause instanceof Error ? cause.message : '排序失败，请稍后重试。'); } finally { setMutatingId(undefined); }
  }
  return <Space className="enterprise-page-stack" direction="vertical" size={16} style={{ width: '100%' }}>{holder}
    <Card title="公司相册" extra={<Upload accept="image/png,image/jpeg,image/webp" showUploadList={false} beforeUpload={upload} disabled={uploading || items.length >= maxItems}><Button type="primary" icon={<UploadOutlined />} loading={uploading}>上传图片</Button></Upload>}>
      <Space direction="vertical" style={{ width: '100%' }} size={16}>{uploading ? <Progress percent={uploadProgress} status="active" /> : null}
        {error ? <Alert type="error" showIcon message={error} action={<Button size="small" icon={<ReloadOutlined />} onClick={() => void load()}>重试</Button>} /> : null}
        {loading ? <Spin tip="正在加载公司相册..." /> : null}
        {previewError ? <Alert type="error" showIcon message={previewError} action={<Button size="small" onClick={() => void load()}>重试</Button>} /> : null}
        {!loading && !error && !items.length ? <Empty description="暂无公司相册图片" /> : null}
        {!loading && !error && items.length ? <div className="enterprise-company-album-grid">{items.map((item, index) => <Card key={item.albumItemId} size="small" loading={!previewUrls[item.albumItemId]} cover={previewUrls[item.albumItemId] ? <Image alt={item.fileName} src={previewUrls[item.albumItemId]} preview /> : undefined}><Space direction="vertical" style={{ width: '100%' }}><span>{item.fileName}</span><Space><Button size="small" icon={<UpOutlined />} disabled={index === 0 || Boolean(mutatingId)} onClick={() => void move(index, -1)}>上移</Button><Button size="small" icon={<DownOutlined />} disabled={index === items.length - 1 || Boolean(mutatingId)} onClick={() => void move(index, 1)}>下移</Button><Button size="small" danger icon={<DeleteOutlined />} loading={mutatingId === item.albumItemId} onClick={() => void remove(item)}>删除</Button></Space></Space></Card>)}</div> : null}
      </Space>
    </Card>
  </Space>;
}
