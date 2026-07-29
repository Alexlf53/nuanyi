import { Cascader, Dropdown, Input, Spin } from 'antd';
import type { JobCatalogLeafSearchItemDto } from '@nuanyi/shared-kernel';
import { useState } from 'react';

import type { JobCatalogCascaderOption } from './job-catalog-picker';
import { splitJobCatalogSearchHighlight } from './job-catalog-picker';

export function JobCatalogTitlePicker(input: {
  disabled?: boolean;
  loading?: boolean;
  options?: JobCatalogCascaderOption[];
  path?: string[];
  searchLoading?: boolean;
  searchOptions?: JobCatalogLeafSearchItemDto[];
  selectedLabel?: string;
  onChange?: (leafId: string) => void;
  onInputChange?: (keyword: string) => void;
  onSearch?: (keyword: string) => void;
  onSelect?: (leafId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [inputChanged, setInputChanged] = useState(false);
  const searching = inputChanged && keyword.trim().length > 0;

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setKeyword(input.selectedLabel ?? '');
      setInputChanged(false);
    } else {
      setKeyword('');
      setInputChanged(false);
      input.onSearch?.('');
    }
  }

  function handleSearch(value: string) {
    setOpen(true);
    setKeyword(value);
    setInputChanged(true);
    input.onInputChange?.(value);
    input.onSearch?.(value);
  }

  function selectLeaf(leafId: string) {
    input.onChange?.(leafId);
    input.onSelect?.(leafId);
    setOpen(false);
    setKeyword('');
    setInputChanged(false);
    input.onSearch?.('');
  }

  return (
    <Dropdown
      destroyOnHidden
      disabled={input.disabled}
      menu={{ items: [] }}
      open={open}
      placement="bottomLeft"
      popupRender={() => (
        <div className="enterprise-job-catalog-title-picker-popup">
          {searching ? (
            <div className="enterprise-job-catalog-search-results" role="listbox">
              {input.searchLoading ? (
                <div className="enterprise-job-catalog-search-state"><Spin size="small" /> 正在匹配三级职位</div>
              ) : input.searchOptions?.length ? (
                input.searchOptions.map((item) => (
                  <button
                    className="enterprise-job-catalog-search-result"
                    key={item.id}
                    type="button"
                    onClick={() => selectLeaf(item.id)}
                  >
                    {splitJobCatalogSearchHighlight(item.name, keyword).map((part, index) => (
                      part.matched ? <mark key={index}>{part.text}</mark> : part.text
                    ))}
                  </button>
                ))
              ) : (
                <div className="enterprise-job-catalog-search-state">未找到匹配的三级职位</div>
              )}
            </div>
          ) : (
            <Cascader.Panel<JobCatalogCascaderOption>
              changeOnSelect={false}
              options={input.options}
              value={input.path}
              onChange={(values) => selectLeaf(String(values.at(-1) ?? ''))}
            />
          )}
        </div>
      )}
      trigger={['click']}
      onOpenChange={handleOpenChange}
    >
      <Input
        aria-label="职位标题"
        disabled={input.disabled}
        placeholder="请选择一级 / 二级 / 三级职位，或输入关键词匹配三级职位"
        suffix={input.loading ? <Spin size="small" /> : undefined}
        value={open ? keyword : input.selectedLabel}
        onChange={(event) => handleSearch(event.target.value)}
      />
    </Dropdown>
  );
}
