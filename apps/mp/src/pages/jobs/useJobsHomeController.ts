import { computed, ref } from 'vue';
import { onHide, onLoad, onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app';
import { JOB_LIST_PAGE_SIZE, getJobHomeData, loadJobHomePageData } from '@/adapters/job-adapter';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';
import { listMiniappAdministrativeDivisions } from '@/adapters/miniapp-administrative-division-api';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import {
  loadJobExpectations,
  markCurrentJobExpectation,
} from '@/adapters/job-expectation-store';
import type { StoredJobExpectation } from '@/adapters/job-expectation-mapper';
import { showMockToast } from '@/adapters/mp-navigation';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import { MiniappRequestError } from '@/adapters/mp-request-error';
import { getNearbyJobDependencyState } from '@/adapters/address-adapter';
import type { RuntimeStateCopy } from '@/types/models';

export interface JobHomeCityDraft {
  province?: AdministrativeDivisionDto;
  city?: AdministrativeDivisionDto;
  district?: AdministrativeDivisionDto;
}

const DEFAULT_JOB_HOME_QUERY: MiniappJobListQuery = { sort: 'recommended' };

export function useJobsHomeController() {
  const homeData = ref(getJobHomeData());
  const activeQuery = ref<MiniappJobListQuery>({ ...DEFAULT_JOB_HOME_QUERY });
  const hasLoadedOnce = ref(false);
  const hasShownOnce = ref(false);
  const isRefreshing = ref(false);
  const isLoadingMore = ref(false);
  const loadMoreFailed = ref(false);
  const refreshFeedbackState = ref<'idle' | 'loading' | 'updated'>('idle');
  const jobListRequestVersion = ref(0);
  const expectations = ref<StoredJobExpectation[]>([]);
  const expectationState = ref<'loading' | 'ready' | 'empty' | 'error'>('loading');
  const expectationError = ref<string>();
  const expectationActionPending = ref(false);
  const pendingExpectationId = ref<string>();
  const expectationRequestVersion = ref(0);
  const cityPanelState = ref<'idle' | 'loading' | 'ready' | 'error' | 'empty'>('idle');
  const cityPanelError = ref<string>();
  const cityProvinceOptions = ref<AdministrativeDivisionDto[]>([]);
  const cityCityOptions = ref<AdministrativeDivisionDto[]>([]);
  const cityDistrictOptions = ref<AdministrativeDivisionDto[]>([]);
  const cityDraft = ref<JobHomeCityDraft>({});
  const cityRequestVersion = ref(0);
  let refreshFeedbackTimer: ReturnType<typeof setTimeout> | undefined;

  function preserveExpectationOrder(nextExpectations: StoredJobExpectation[]) {
    if (!expectations.value.length) {
      return nextExpectations;
    }

    const nextById = new Map(nextExpectations.map((item) => [item.id, item]));
    const existing = expectations.value
      .map((item) => nextById.get(item.id))
      .filter((item): item is StoredJobExpectation => Boolean(item));
    const existingIds = new Set(existing.map((item) => item.id));
    return [...existing, ...nextExpectations.filter((item) => !existingIds.has(item.id))];
  }

  const { runtimeState, runtimeMockVisible, runtimeCopy: baseRuntimeCopy, setRuntimeState, showLoading } = useRuntimeMock(homeData.value.jobListScene.runtimeCopy, {
    getEmpty: () => homeData.value.jobListScene.items.length === 0
  });
  const nearbyDependencyState = ref(getNearbyJobDependencyState());
  const nearbyRuntimeCopy = ref<RuntimeStateCopy>();
  const runtimeCopy = computed(() => nearbyRuntimeCopy.value ?? baseRuntimeCopy.value);

  onLoad(() => {
    nearbyDependencyState.value = getNearbyJobDependencyState();
    void refreshExpectations();
    void refreshJobs({ source: 'initial' });
  });

  onShow(() => {
    nearbyDependencyState.value = getNearbyJobDependencyState();
    if (!hasShownOnce.value) {
      hasShownOnce.value = true;
      return;
    }

    if (!hasLoadedOnce.value) {
      return;
    }

    void refreshExpectations();
    void refreshJobs({ source: 'show' });
  });

  onPullDownRefresh(() => {
    void refreshJobs({ source: 'pull-down' });
  });

  onReachBottom(() => {
    void loadMoreJobs();
  });

  onHide(() => {
    jobListRequestVersion.value += 1;
    expectationRequestVersion.value += 1;
    cityRequestVersion.value += 1;
    isRefreshing.value = false;
    isLoadingMore.value = false;
    expectationActionPending.value = false;
    clearRefreshFeedbackTimer();
    refreshFeedbackState.value = 'idle';
  });

  function clearRefreshFeedbackTimer() {
    if (refreshFeedbackTimer) {
      clearTimeout(refreshFeedbackTimer);
      refreshFeedbackTimer = undefined;
    }
  }

  function dispose() {
    clearRefreshFeedbackTimer();
    expectationRequestVersion.value += 1;
    cityRequestVersion.value += 1;
  }

  async function openCityPanel() {
    cityDraft.value = {};
    cityCityOptions.value = [];
    cityDistrictOptions.value = [];
    cityPanelState.value = 'loading';
    cityPanelError.value = undefined;
    const requestVersion = cityRequestVersion.value + 1;
    cityRequestVersion.value = requestVersion;

    try {
      const provinces = await listMiniappAdministrativeDivisions();
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityProvinceOptions.value = provinces;
      cityPanelState.value = provinces.length ? 'ready' : 'empty';
    } catch (error) {
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityPanelState.value = 'error';
      cityPanelError.value = error instanceof Error ? error.message : '省级行政区加载失败，请重试。';
    }
  }

  async function selectCityProvince(code: string) {
    const province = cityProvinceOptions.value.find((item) => item.code === code);
    if (!province) {
      return;
    }

    cityDraft.value = { province };
    cityDistrictOptions.value = [];
    cityPanelState.value = 'loading';
    cityPanelError.value = undefined;
    const requestVersion = cityRequestVersion.value + 1;
    cityRequestVersion.value = requestVersion;

    try {
      const cities = await listMiniappAdministrativeDivisions(province.code);
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityCityOptions.value = cities;
      cityPanelState.value = cities.length ? 'ready' : 'empty';
    } catch (error) {
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityPanelState.value = 'error';
      cityPanelError.value = error instanceof Error ? error.message : '城市加载失败，请重试。';
    }
  }

  async function selectCityCity(code: string) {
    const city = cityCityOptions.value.find((item) => item.code === code);
    if (!city) {
      return;
    }

    cityDraft.value = { province: cityDraft.value.province, city };
    cityDistrictOptions.value = [];
    cityPanelState.value = 'loading';
    cityPanelError.value = undefined;
    const requestVersion = cityRequestVersion.value + 1;
    cityRequestVersion.value = requestVersion;

    try {
      const districts = await listMiniappAdministrativeDivisions(city.code);
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityDistrictOptions.value = districts;
      cityPanelState.value = 'ready';
    } catch (error) {
      if (requestVersion !== cityRequestVersion.value) {
        return;
      }

      cityPanelState.value = 'error';
      cityPanelError.value = error instanceof Error ? error.message : '区县加载失败，请重试。';
    }
  }

  function selectCityDistrict(code: string) {
    const district = cityDistrictOptions.value.find((item) => item.code === code);
    if (!district) {
      return;
    }

    cityDraft.value = { ...cityDraft.value, district };
  }

  function cancelCityPanel() {
    cityRequestVersion.value += 1;
    cityPanelState.value = 'idle';
    cityPanelError.value = undefined;
  }

  function applyCitySelection() {
    const city = cityDraft.value.city;
    if (!city) {
      uni.showToast({ title: '请选择城市后再应用', icon: 'none' });
      return;
    }

    cityRequestVersion.value += 1;
    activeQuery.value = { ...activeQuery.value, city: city.name };
    cityPanelState.value = 'idle';
    void refreshJobs({ source: 'query' });
  }

  function clearCitySelection() {
    cityRequestVersion.value += 1;
    cityDraft.value = {};
    cityPanelState.value = 'idle';
    cityPanelError.value = undefined;
    activeQuery.value = { ...activeQuery.value, city: undefined };
    void refreshJobs({ source: 'query' });
  }

  function clearAllQuery() {
    cityRequestVersion.value += 1;
    cityDraft.value = {};
    cityProvinceOptions.value = [];
    cityCityOptions.value = [];
    cityDistrictOptions.value = [];
    cityPanelState.value = 'idle';
    cityPanelError.value = undefined;
    activeQuery.value = { ...DEFAULT_JOB_HOME_QUERY };
    void refreshJobs({ source: 'query' });
  }

  function retryCityPanel() {
    const { province, city } = cityDraft.value;
    if (city) {
      void selectCityCity(city.code);
      return;
    }

    if (province) {
      void selectCityProvince(province.code);
      return;
    }

    void openCityPanel();
  }

  async function refreshExpectations() {
    const requestVersion = expectationRequestVersion.value + 1;
    expectationRequestVersion.value = requestVersion;
    expectationState.value = 'loading';
    expectationError.value = undefined;
    expectationActionPending.value = false;
    pendingExpectationId.value = undefined;

    try {
      const nextExpectations = await loadJobExpectations();
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      expectations.value = preserveExpectationOrder(nextExpectations);
      expectationState.value = 'ready';
    } catch (error) {
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      if (error instanceof MiniappRequestError && error.kind === 'unauthenticated') {
        expectations.value = [];
        expectationState.value = 'empty';
        return;
      }

      expectationState.value = 'error';
      expectationError.value = error instanceof Error ? error.message : '求职期望加载失败，请稍后重试。';
    }
  }

  async function selectExpectation(expectationId: string) {
    if (expectationActionPending.value || (expectationState.value !== 'ready' && expectationId !== pendingExpectationId.value)) {
      return;
    }

    const selected = expectations.value.find((item) => item.id === expectationId);
    if (!selected || selected.isCurrent) {
      return;
    }

    const requestVersion = expectationRequestVersion.value + 1;
    expectationRequestVersion.value = requestVersion;
    expectationActionPending.value = true;
    pendingExpectationId.value = expectationId;
    expectationError.value = undefined;

    try {
      const nextExpectations = await markCurrentJobExpectation(expectationId);
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      expectations.value = preserveExpectationOrder(nextExpectations);
      expectationState.value = 'ready';
      expectationActionPending.value = false;
      pendingExpectationId.value = undefined;
      uni.showToast({ title: '已切换当前期望；职位接口暂不支持按期望筛选', icon: 'none' });
      void refreshJobs({ source: 'query' });
    } catch (error) {
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      expectationActionPending.value = false;
      expectationState.value = 'error';
      expectationError.value = error instanceof Error ? error.message : '当前期望切换失败，请重试。';
    }
  }

  function retryExpectations() {
    if (pendingExpectationId.value) {
      void selectExpectation(pendingExpectationId.value);
      return;
    }

    void refreshExpectations();
  }

  function showUpdatedRefreshFeedback() {
    clearRefreshFeedbackTimer();
    refreshFeedbackState.value = 'updated';
    refreshFeedbackTimer = setTimeout(() => {
      refreshFeedbackState.value = 'idle';
      refreshFeedbackTimer = undefined;
    }, 1000);
  }

  async function refreshJobs(options: { source: 'initial' | 'show' | 'pull-down' | 'retry' | 'query' }) {
    if (isRefreshing.value) {
      if (options.source === 'pull-down') {
        uni.stopPullDownRefresh();
      }

      if (options.source === 'query') {
        jobListRequestVersion.value += 1;
        isRefreshing.value = false;
      } else {
        return;
      }
    }

    isRefreshing.value = true;
    nearbyRuntimeCopy.value = undefined;
    isLoadingMore.value = false;
    loadMoreFailed.value = false;
    const requestVersion = jobListRequestVersion.value + 1;
    jobListRequestVersion.value = requestVersion;

    if (options.source === 'pull-down') {
      clearRefreshFeedbackTimer();
      refreshFeedbackState.value = 'loading';
    } else {
      refreshFeedbackState.value = 'idle';
    }

    if (options.source === 'initial' || options.source === 'retry' || options.source === 'query') {
      showLoading();
    }

    try {
      const nextHomeData = await loadJobHomePageData({
        ...activeQuery.value,
        page: 1,
        pageSize: JOB_LIST_PAGE_SIZE
      });
      if (requestVersion !== jobListRequestVersion.value) {
        return;
      }

      homeData.value = nextHomeData;
      hasLoadedOnce.value = true;
      setRuntimeState('ready');
      if (options.source === 'pull-down') {
        showUpdatedRefreshFeedback();
      }
    } catch (error) {
      if (requestVersion !== jobListRequestVersion.value) {
        return;
      }

      refreshFeedbackState.value = 'idle';
      if (isNearbyAddressError(error)) {
        nearbyRuntimeCopy.value = {
          state: 'error',
          title: '附近职位暂不可用',
          description: error instanceof Error ? error.message : '请先维护有效住址后再试。',
          actionText: '去维护住址'
        };
      }
      setRuntimeState('error');
    } finally {
      if (options.source === 'pull-down') {
        uni.stopPullDownRefresh();
      }

      if (requestVersion === jobListRequestVersion.value) {
        isRefreshing.value = false;
      }
    }
  }

  async function loadMoreJobs() {
    if (isRefreshing.value || isLoadingMore.value || runtimeState.value !== 'ready' || !homeData.value.hasMore) {
      return;
    }

    isLoadingMore.value = true;
    loadMoreFailed.value = false;
    const requestVersion = jobListRequestVersion.value;

    try {
      const nextPageData = await loadJobHomePageData({
        ...activeQuery.value,
        page: homeData.value.page + 1,
        pageSize: JOB_LIST_PAGE_SIZE
      });
      if (requestVersion !== jobListRequestVersion.value) {
        return;
      }

      homeData.value = {
        ...nextPageData,
        jobListScene: {
          ...nextPageData.jobListScene,
          items: [...homeData.value.jobListScene.items, ...nextPageData.jobListScene.items]
        }
      };
    } catch (error) {
      if (requestVersion !== jobListRequestVersion.value) {
        return;
      }

      loadMoreFailed.value = true;
      uni.showToast({ title: isNearbyAddressError(error) ? '附近职位需要有效住址，请先维护住址' : '更多职位加载失败，请稍后重试', icon: 'none' });
    } finally {
      if (requestVersion === jobListRequestVersion.value) {
        isLoadingMore.value = false;
      }
    }
  }

  function handleRuntimeAction() {
    if (nearbyRuntimeCopy.value) {
      uni.navigateTo({ url: '/pages/profile/address' });
      return;
    }

    if (runtimeState.value === 'empty') {
      showMockToast('当前没有符合条件的职位，稍后下拉刷新再试');
      return;
    }

    if (runtimeState.value === 'error') {
      void refreshJobs({ source: 'retry' });
    }
  }

  function retryLoadMoreJobs() {
    if (!loadMoreFailed.value) {
      return;
    }

    void loadMoreJobs();
  }

  function applyQuery(query: MiniappJobListQuery) {
    activeQuery.value = { ...query };
    void refreshJobs({ source: 'query' });
  }

  function isNearbyAddressError(error: unknown) {
    return error instanceof MiniappRequestError && /请先保存当前住址|当前住址坐标无效|附近职位需要有效住址/.test(error.message);
  }

  return {
    homeData,
    activeQuery,
    nearbyAvailable: computed(() => nearbyDependencyState.value.state === 'ready'),
    expectations,
    expectationState,
    expectationError,
    expectationActionPending,
    cityPanelState,
    cityPanelError,
    cityProvinceOptions,
    cityCityOptions,
    cityDistrictOptions,
    cityDraft,
    isLoadingMore,
    loadMoreFailed,
    refreshFeedbackState,
    runtimeState,
    runtimeMockVisible,
    runtimeCopy,
    setRuntimeState,
    handleRuntimeAction,
    retryLoadMoreJobs,
    selectExpectation,
    retryExpectations,
    openCityPanel,
    selectCityProvince,
    selectCityCity,
    selectCityDistrict,
    cancelCityPanel,
    applyCitySelection,
    clearCitySelection,
    clearAllQuery,
    retryCityPanel,
    applyQuery,
    dispose
  };
}
