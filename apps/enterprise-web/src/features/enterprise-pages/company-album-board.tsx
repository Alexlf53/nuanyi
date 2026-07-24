'use client';

import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { companyAlbumDisplayMeta, type CompanyAlbumItemDto } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Flex, Image, Progress, Space, Spin, Upload, message } from 'antd';
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';

import { deleteCompanyAlbumItem, listCompanyAlbum, readCompanyAlbumPreview, reorderCompanyAlbum, uploadCompanyAlbumFile } from './company/company-album-api-adapter';
import { notifyCompanyContentCompletionChanged } from './company/company-content-completion-events';

const { maxItems, maxFileSizeBytes, allowedMimeTypes } = companyAlbumDisplayMeta;

interface CompanyAlbumBoardProps {
  canEdit: boolean;
}

type DropPosition = 'before' | 'after';

export function CompanyAlbumBoard({ canEdit }: CompanyAlbumBoardProps) {
  const [messageApi, holder] = message.useMessage();
  const [items, setItems] = useState<CompanyAlbumItemDto[]>([]);
  const itemCountRef = useRef(0);
  const uploadingCountRef = useRef(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deletingId, setDeletingId] = useState<string>();
  const [draggingId, setDraggingId] = useState<string>();
  const [dropTarget, setDropTarget] = useState<{ albumItemId: string; position: DropPosition }>();
  const [savingOrder, setSavingOrder] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [previewError, setPreviewError] = useState<string>();

  const load = useCallback(async () => {
    setLoading(true); setError(undefined);
    try {
      setItems((await listCompanyAlbum()).items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '公司相册暂不可用，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);
  useEffect(() => {
    itemCountRef.current = items.length;
  }, [items.length]);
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
    if (itemCountRef.current >= maxItems) { messageApi.error(`公司相册最多上传 ${maxItems} 张图片。`); return Upload.LIST_IGNORE; }
    itemCountRef.current += 1;
    uploadingCountRef.current += 1;
    setUploading(true); setUploadProgress(0);
    try {
      const item = await uploadCompanyAlbumFile(file, setUploadProgress);
      setItems((current) => [...current, item]);
      notifyCompanyContentCompletionChanged('album');
      messageApi.success('图片已上传。');
    } catch (cause) {
      itemCountRef.current -= 1;
      messageApi.error(cause instanceof Error ? cause.message : '图片上传失败，请稍后重试。');
    } finally {
      uploadingCountRef.current -= 1;
      setUploading(uploadingCountRef.current > 0);
      setUploadProgress(0);
    }
    return Upload.LIST_IGNORE;
  }

  async function remove(item: CompanyAlbumItemDto) {
    setDeletingId(item.albumItemId);
    try {
      await deleteCompanyAlbumItem(item.albumItemId);
      setItems((current) => current.filter((currentItem) => currentItem.albumItemId !== item.albumItemId));
      itemCountRef.current -= 1;
      notifyCompanyContentCompletionChanged('album');
    } catch (cause) {
      messageApi.error(cause instanceof Error ? cause.message : '删除失败，请稍后重试。');
    } finally {
      setDeletingId(undefined);
    }
  }

  function handleDragStart(event: DragEvent<HTMLElement>, albumItemId: string) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', albumItemId);
    setDraggingId(albumItemId);
  }

  function getDropPosition(event: DragEvent<HTMLElement>): DropPosition {
    const target = event.currentTarget.getBoundingClientRect();
    return event.clientY - target.top < target.height / 2 ? 'before' : 'after';
  }

  function handleDragOver(event: DragEvent<HTMLElement>, targetId: string) {
    event.preventDefault();
    if (!draggingId || draggingId === targetId) return;
    setDropTarget({ albumItemId: targetId, position: getDropPosition(event) });
  }

  function handleDrop(event: DragEvent<HTMLElement>, targetId: string) {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(undefined);
    const position = dropTarget?.albumItemId === targetId ? dropTarget.position : getDropPosition(event);
    setDropTarget(undefined);
    if (!canEdit || !sourceId || sourceId === targetId || deletingId || savingOrder) return;

    const sourceIndex = items.findIndex((item) => item.albumItemId === sourceId);
    const targetIndex = items.findIndex((item) => item.albumItemId === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const next = [...items];
    const [source] = next.splice(sourceIndex, 1);
    const destinationIndex = sourceIndex < targetIndex ? targetIndex - 1 : targetIndex;
    next.splice(position === 'before' ? destinationIndex : destinationIndex + 1, 0, source);
    setItems(next);
  }

  async function saveOrder() {
    setSavingOrder(true);
    try {
      setItems((await reorderCompanyAlbum(items.map((item) => item.albumItemId))).items);
      notifyCompanyContentCompletionChanged('album');
      messageApi.success('相册排序已保存。');
    } catch (cause) {
      messageApi.error(cause instanceof Error ? cause.message : '排序失败，请稍后重试。');
    } finally {
      setSavingOrder(false);
    }
  }

  return <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>{holder}
    <Card className="enterprise-company-content-card" title="公司相册">
      <div className="enterprise-company-content-scroll"><Space direction="vertical" style={{ width: '100%' }} size={16}>{uploading ? <Progress percent={uploadProgress} status="active" /> : null}
        {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看公司相册" /> : null}
        {error ? <Alert type="error" showIcon message={error} action={<Button size="small" icon={<ReloadOutlined />} onClick={() => void load()}>重试</Button>} /> : null}
        {loading ? <Spin tip="正在加载公司相册..." /> : null}
        {previewError ? <Alert type="error" showIcon message={previewError} action={<Button size="small" onClick={() => void load()}>重试</Button>} /> : null}
        {!loading && !error ? <div className="enterprise-company-album-list">
          {canEdit && items.length < maxItems ? <div className="enterprise-company-album-upload-area"><Upload multiple accept={allowedMimeTypes.join(',')} showUploadList={false} beforeUpload={upload} disabled={uploading}><button type="button" className="enterprise-company-album-upload-tile" disabled={uploading}><PlusOutlined /><span>上传图片</span></button></Upload><div className="enterprise-company-album-upload-requirements"><strong>上传要求</strong><span>支持 PNG、JPG、WEBP 格式</span><span>单张图片不超过 10MB</span><span>最多上传 {maxItems} 张图片</span></div></div> : null}
          {items.map((item, index) => <div key={item.albumItemId} className={`enterprise-company-album-item${draggingId === item.albumItemId ? ' is-dragging' : ''}${dropTarget?.albumItemId === item.albumItemId && dropTarget.position === 'before' ? ' is-drop-before' : ''}${dropTarget?.albumItemId === item.albumItemId && dropTarget.position === 'after' ? ' is-drop-after' : ''}`} draggable={canEdit && !deletingId && !savingOrder} onDragStart={(event) => handleDragStart(event, item.albumItemId)} onDragOver={(event) => handleDragOver(event, item.albumItemId)} onDrop={(event) => handleDrop(event, item.albumItemId)} onDragEnd={() => { setDraggingId(undefined); setDropTarget(undefined); }}>
            <span className="enterprise-company-album-sequence">{index + 1}</span>
            {previewUrls[item.albumItemId] ? <Image alt={item.fileName} src={previewUrls[item.albumItemId]} preview /> : <Spin />}
            {canEdit ? <button type="button" className="enterprise-company-album-delete" aria-label={`删除第 ${index + 1} 张图片`} disabled={deletingId === item.albumItemId} onClick={() => void remove(item)}><DeleteOutlined /></button> : null}
          </div>)}
        </div> : null}
      </Space>
      </div>
      {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end"><Button type="primary" loading={savingOrder} onClick={() => void saveOrder()}>保存</Button></Flex></div> : null}
    </Card>
  </Space>;
}
