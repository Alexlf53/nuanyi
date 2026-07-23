'use client';

import { DeleteOutlined, DragOutlined, ReloadOutlined, UploadOutlined } from '@ant-design/icons';
import type { CompanyAlbumItemDto } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Flex, Image, Progress, Space, Spin, Upload, message } from 'antd';
import { useEffect, useState, type DragEvent } from 'react';

import { deleteCompanyAlbumItem, listCompanyAlbum, readCompanyAlbumPreview, reorderCompanyAlbum, uploadCompanyAlbumFile } from './company/company-album-api-adapter';

const maxItems = 12;
const maxFileSizeBytes = 10 * 1024 * 1024;
const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'];

interface CompanyAlbumBoardProps {
  canEdit: boolean;
}

export function CompanyAlbumBoard({ canEdit }: CompanyAlbumBoardProps) {
  const [messageApi, holder] = message.useMessage();
  const [items, setItems] = useState<CompanyAlbumItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mutatingId, setMutatingId] = useState<string>();
  const [draggingId, setDraggingId] = useState<string>();
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [previewError, setPreviewError] = useState<string>();

  async function load() {
    setLoading(true); setError(undefined);
    try { setItems((await listCompanyAlbum()).items); } catch (cause) { setError(cause instanceof Error ? cause.message : '公司相册暂不可用，请稍后重试。'); } finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    void listCompanyAlbum()
      .then((result) => { if (active) setItems(result.items); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : '公司相册暂不可用，请稍后重试。'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    void Promise.all(items.map(async (item) => [item.albumItemId, URL.createObjectURL(await readCompanyAlbumPreview(item.readUrl))] as const))
      .then((entries) => { if (!cancelled) { entries.forEach(([, url]) => urls.push(url)); setPreviewUrls(Object.fromEntries(entries)); setPreviewError(undefined); } else entries.forEach(([, url]) => URL.revokeObjectURL(url)); })
      .catch((cause) => { if (!cancelled) setPreviewError(cause instanceof Error ? cause.message : '图片预览加载失败，请重试。'); });
    return () => { cancelled = true; urls.forEach((url) => URL.revokeObjectURL(url)); };
  }, [items]);

  async function upload(file: File) {
    if (!canEdit) return Upload.LIST_IGNORE;
    if (!allowedMimeTypes.includes(file.type) || file.size > maxFileSizeBytes) { messageApi.error('请选择 png、jpeg 或 webp 图片，且单张不超过 10MB。'); return Upload.LIST_IGNORE; }
    if (items.length >= maxItems) { messageApi.error('公司相册最多上传 12 张图片。'); return Upload.LIST_IGNORE; }
    setUploading(true); setUploadProgress(0);
    try { await uploadCompanyAlbumFile(file, setUploadProgress); await load(); messageApi.success('图片已保存。'); } catch (cause) { messageApi.error(cause instanceof Error ? cause.message : '图片上传失败，请稍后重试。'); } finally { setUploading(false); setUploadProgress(0); }
    return Upload.LIST_IGNORE;
  }
  async function remove(item: CompanyAlbumItemDto) { setMutatingId(item.albumItemId); try { await deleteCompanyAlbumItem(item.albumItemId); await load(); } catch (cause) { messageApi.error(cause instanceof Error ? cause.message : '删除失败，请稍后重试。'); } finally { setMutatingId(undefined); } }
  function handleDragStart(event: DragEvent<HTMLElement>, albumItemId: string) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', albumItemId);
    setDraggingId(albumItemId);
  }
  async function handleDrop(event: DragEvent<HTMLElement>, targetId: string) {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(undefined);
    if (!canEdit || !sourceId || sourceId === targetId || mutatingId) return;

    const previous = items;
    const sourceIndex = previous.findIndex((item) => item.albumItemId === sourceId);
    const targetIndex = previous.findIndex((item) => item.albumItemId === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const next = [...previous];
    const [source] = next.splice(sourceIndex, 1);
    next.splice(targetIndex, 0, source);

    setMutatingId(sourceId);
    setItems(next);
    try {
      setItems((await reorderCompanyAlbum(next.map((item) => item.albumItemId))).items);
    } catch (cause) {
      setItems(previous);
      messageApi.error(cause instanceof Error ? cause.message : '排序失败，请稍后重试。');
    } finally {
      setMutatingId(undefined);
    }
  }
  return <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>{holder}
    <Card className="enterprise-company-content-card" title="公司相册">
      <div className="enterprise-company-content-scroll"><Space direction="vertical" style={{ width: '100%' }} size={16}>{uploading ? <Progress percent={uploadProgress} status="active" /> : null}
        {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看公司相册" /> : null}
        {error ? <Alert type="error" showIcon message={error} action={<Button size="small" icon={<ReloadOutlined />} onClick={() => void load()}>重试</Button>} /> : null}
        {loading ? <Spin tip="正在加载公司相册..." /> : null}
        {previewError ? <Alert type="error" showIcon message={previewError} action={<Button size="small" onClick={() => void load()}>重试</Button>} /> : null}
        {!loading && !error && items.length ? <div className="enterprise-company-album-grid">{items.map((item) => <div key={item.albumItemId} className={`enterprise-company-album-item${draggingId === item.albumItemId ? ' is-dragging' : ''}`} draggable={canEdit && !mutatingId} onDragStart={(event) => handleDragStart(event, item.albumItemId)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => void handleDrop(event, item.albumItemId)} onDragEnd={() => setDraggingId(undefined)}><Card size="small" loading={!previewUrls[item.albumItemId]} cover={previewUrls[item.albumItemId] ? <Image alt={item.fileName} src={previewUrls[item.albumItemId]} preview /> : undefined}><Space direction="vertical" style={{ width: '100%' }}><Space align="center" style={{ justifyContent: 'space-between', width: '100%' }}><span>{item.fileName}</span>{canEdit ? <DragOutlined aria-label="拖拽排序" /> : null}</Space>{canEdit ? <Button size="small" danger icon={<DeleteOutlined />} loading={mutatingId === item.albumItemId} onClick={() => void remove(item)}>删除</Button> : null}</Space></Card></div>)}</div> : null}
      </Space>
      </div>
      {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end"><Upload accept="image/png,image/jpeg,image/webp" showUploadList={false} beforeUpload={upload} disabled={uploading || items.length >= maxItems}><Button type="primary" icon={<UploadOutlined />} loading={uploading}>上传图片</Button></Upload></Flex></div> : null}
    </Card>
  </Space>;
}
