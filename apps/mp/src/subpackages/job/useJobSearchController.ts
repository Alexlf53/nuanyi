import { ref } from 'vue';
import { onHide, onReachBottom } from '@dcloudio/uni-app';
import { JOB_LIST_PAGE_SIZE, getJobHomeData, loadJobHomePageData } from '@/adapters/job-adapter';
import type { RuntimeStateCopy } from '@/types/models';

const loadingCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在搜索职位',
  description: '正在从公开职位服务读取结果，请稍候。'
};

const searchPromptCopy: RuntimeStateCopy = {
  state: 'empty',
  title: '请输入想要查找的职位关键词',
  description: '请输入想要查找的职位关键词',
};

const emptyCopy: RuntimeStateCopy = {
  state: 'empty',
  title: '暂无匹配职位',
  description: '换一个关键词，或清空关键词后再试。',
  actionText: '重新搜索'
};

const errorCopy = (error: unknown): RuntimeStateCopy => ({
  state: 'error',
  title: '职位搜索失败',
  description: error instanceof Error ? error.message : '当前无法读取职位，请稍后重试。',
  actionText: '重试'
});

export function useJobSearchController() {
  const homeData = ref(getJobHomeData());
  const keyword = ref('');
  const inputKeyword = ref('');
  const runtimeCopy = ref<RuntimeStateCopy | undefined>(searchPromptCopy);
  const isRefreshing = ref(false);
  const isLoadingMore = ref(false);
  const loadMoreFailed = ref(false);
  const requestVersion = ref(0);

  onReachBottom(() => {
    void loadMoreSearchResults();
  });

  onHide(() => {
    requestVersion.value += 1;
    isRefreshing.value = false;
    isLoadingMore.value = false;
  });

  function dispose() {
    requestVersion.value += 1;
  }

  async function refreshSearch(nextKeyword: string, source: 'query' | 'retry') {
    if (isRefreshing.value) {
      if (source === 'query') {
        requestVersion.value += 1;
        isRefreshing.value = false;
      } else {
        return;
      }
    }

    const normalizedKeyword = nextKeyword.trim();
    keyword.value = normalizedKeyword;
    inputKeyword.value = normalizedKeyword;
    if (!normalizedKeyword) {
      homeData.value = getJobHomeData();
      runtimeCopy.value = searchPromptCopy;
      return;
    }

    isRefreshing.value = true;
    isLoadingMore.value = false;
    loadMoreFailed.value = false;
    const currentVersion = requestVersion.value + 1;
    requestVersion.value = currentVersion;
    runtimeCopy.value = loadingCopy;

    try {
      const nextHomeData = await loadJobHomePageData({
        keyword: normalizedKeyword || undefined,
        page: 1,
        pageSize: JOB_LIST_PAGE_SIZE
      });
      if (currentVersion !== requestVersion.value) {
        return;
      }

      homeData.value = nextHomeData;
      runtimeCopy.value = nextHomeData.jobListScene.items.length ? undefined : emptyCopy;
    } catch (error) {
      if (currentVersion !== requestVersion.value) {
        return;
      }

      runtimeCopy.value = errorCopy(error);
    } finally {
      if (currentVersion === requestVersion.value) {
        isRefreshing.value = false;
      }
    }
  }

  function submitSearch() {
    void refreshSearch(inputKeyword.value, 'query');
  }

  function clearSearch() {
    inputKeyword.value = '';
    void refreshSearch('', 'query');
  }

  function retrySearch() {
    void refreshSearch(keyword.value, 'retry');
  }

  async function loadMoreSearchResults() {
    if (isRefreshing.value || isLoadingMore.value || runtimeCopy.value || !homeData.value.hasMore) {
      return;
    }

    isLoadingMore.value = true;
    loadMoreFailed.value = false;
    const currentVersion = requestVersion.value;

    try {
      const nextHomeData = await loadJobHomePageData({
        keyword: keyword.value || undefined,
        page: homeData.value.page + 1,
        pageSize: JOB_LIST_PAGE_SIZE
      });
      if (currentVersion !== requestVersion.value) {
        return;
      }

      homeData.value = {
        ...nextHomeData,
        jobListScene: {
          ...nextHomeData.jobListScene,
          items: [...homeData.value.jobListScene.items, ...nextHomeData.jobListScene.items]
        }
      };
    } catch {
      if (currentVersion !== requestVersion.value) {
        return;
      }

      loadMoreFailed.value = true;
    } finally {
      if (currentVersion === requestVersion.value) {
        isLoadingMore.value = false;
      }
    }
  }

  function retryLoadMoreSearchResults() {
    if (loadMoreFailed.value) {
      void loadMoreSearchResults();
    }
  }

  function handleRuntimeAction() {
    retrySearch();
  }

  return {
    homeData,
    keyword,
    inputKeyword,
    runtimeCopy,
    isLoadingMore,
    loadMoreFailed,
    submitSearch,
    clearSearch,
    retrySearch,
    retryLoadMoreSearchResults,
    handleRuntimeAction,
    dispose
  };
}
