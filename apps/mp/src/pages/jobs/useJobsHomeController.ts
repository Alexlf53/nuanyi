import { computed, ref } from 'vue';
import { onHide, onLoad } from '@dcloudio/uni-app';
import { JOB_LIST_PAGE_SIZE, getJobHomeData, loadJobHomePageData } from '@/adapters/job-adapter';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';
import { listMiniappAdministrativeDivisions } from '@/adapters/miniapp-administrative-division-api';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import {
  loadJobExpectations,
} from '@/adapters/job-expectation-store';
import { setCurrentJobExpectation } from '@/adapters/job-expectation-actions';
import type { StoredJobExpectation } from '@/adapters/job-expectation-mapper';
import { navigateToMiniappPage, showMockToast } from '@/adapters/mp-navigation';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import { MiniappRequestError } from '@/adapters/mp-request-error';
import { getNearbyJobDependencyState, readPrimaryAddressWithState } from '@/adapters/address-adapter';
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
  const refreshState = ref<'idle' | 'loading' | 'success'>('idle');
  const isLoadingMore = ref(false);
  const loadMoreFailed = ref(false);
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

  const { runtimeState, runtimeMockVisible, runtimeCopy: baseRuntimeCopy, setRuntimeState, showLoading } = useRuntimeMock(homeData.value.jobListScene.runtimeCopy, {
    getEmpty: () => homeData.value.jobListScene.items.length === 0
  });
  const nearbyDependencyState = ref(getNearbyJobDependencyState());
  const nearbyRuntimeCopy = ref<RuntimeStateCopy>();
  const expectationRuntimeCopy = computed<RuntimeStateCopy | undefined>(() => expectationState.value === 'empty'
    ? {
        state: 'empty',
        title: '请先添加期望职位',
        description: '请先添加期望职位',
        actionText: '去添加'
      }
    : undefined);
  const runtimeCopy = computed(() => {
    if (expectationState.value === 'loading' || runtimeState.value === 'loading') {
      return undefined;
    }

    return expectationRuntimeCopy.value ?? nearbyRuntimeCopy.value ?? baseRuntimeCopy.value;
  });
  let isLoadingJobs = false;
  let refreshSuccessTimer: ReturnType<typeof setTimeout> | undefined;

  onLoad(() => {
    void hydrateNearbyDependency();
    void refreshExpectations();
  });

  onHide(() => {
    jobListRequestVersion.value += 1;
    expectationRequestVersion.value += 1;
    cityRequestVersion.value += 1;
    isLoadingJobs = false;
    clearRefreshFeedback();
    isLoadingMore.value = false;
    expectationActionPending.value = false;
  });

  function dispose() {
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
    void refreshJobs('query');
  }

  function clearCitySelection() {
    cityRequestVersion.value += 1;
    cityDraft.value = {};
    cityPanelState.value = 'idle';
    cityPanelError.value = undefined;
    activeQuery.value = { ...activeQuery.value, city: undefined };
    void refreshJobs('query');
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
    void refreshJobs('query');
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

      expectations.value = nextExpectations;
      expectationState.value = nextExpectations.length ? 'ready' : 'empty';
      if (nextExpectations.length) {
        syncCurrentExpectationCity(nextExpectations);
        void refreshJobs('initial');
      } else {
        clearJobsForEmptyExpectations();
      }
    } catch (error) {
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      if (error instanceof MiniappRequestError && error.kind === 'unauthenticated') {
        expectations.value = [];
        expectationState.value = 'empty';
        clearJobsForEmptyExpectations();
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

    const previousExpectations = expectations.value;
    expectations.value = expectations.value.map((item) => ({ ...item, isCurrent: item.id === expectationId }));

    try {
      const nextExpectations = await setCurrentJobExpectation(expectationId);
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      expectations.value = nextExpectations;
      expectationState.value = 'ready';
      expectationActionPending.value = false;
      pendingExpectationId.value = undefined;
      syncCurrentExpectationCity(nextExpectations);
      void refreshJobs('pull-down');
    } catch (error) {
      if (requestVersion !== expectationRequestVersion.value) {
        return;
      }

      expectationActionPending.value = false;
      expectations.value = previousExpectations;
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

  function applyExpectations(nextExpectations: StoredJobExpectation[]) {
    expectations.value = nextExpectations;
    expectationState.value = nextExpectations.length ? 'ready' : 'empty';
    expectationError.value = undefined;
    if (nextExpectations.length) {
      syncCurrentExpectationCity(nextExpectations);
      void refreshJobs('query');
    } else {
      clearJobsForEmptyExpectations();
    }
  }

  function clearJobsForEmptyExpectations() {
    jobListRequestVersion.value += 1;
    isLoadingJobs = false;
    isLoadingMore.value = false;
    loadMoreFailed.value = false;
    nearbyRuntimeCopy.value = undefined;
    homeData.value = {
      ...homeData.value,
      page: 1,
      hasMore: false,
      totalItems: 0,
      jobListScene: {
        ...homeData.value.jobListScene,
        items: []
      }
    };
    setRuntimeState('empty');
  }

  function syncCurrentExpectationCity(items: StoredJobExpectation[]) {
    const current = items.find((item) => item.isCurrent);
    if (current) {
      activeQuery.value = { ...activeQuery.value, city: current.location.cityName };
    }
  }

  function clearRefreshFeedback() {
    refreshState.value = 'idle';
    if (refreshSuccessTimer) {
      clearTimeout(refreshSuccessTimer);
      refreshSuccessTimer = undefined;
    }
  }

  async function refreshJobs(source: 'initial' | 'show' | 'pull-down' | 'retry' | 'query') {
    if (!expectations.value.length) {
      clearJobsForEmptyExpectations();
      return;
    }

    if (isLoadingJobs && source !== 'query') {
      return;
    }

    if (source === 'query') {
      jobListRequestVersion.value += 1;
    }

    isLoadingJobs = true;
    clearRefreshFeedback();
    if (source === 'pull-down') {
      refreshState.value = 'loading';
    }
    nearbyRuntimeCopy.value = undefined;
    isLoadingMore.value = false;
    loadMoreFailed.value = false;
    const requestVersion = jobListRequestVersion.value + 1;
    jobListRequestVersion.value = requestVersion;

    if (source === 'initial' || source === 'retry') {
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
      if (source === 'pull-down') {
        refreshState.value = 'success';
        refreshSuccessTimer = setTimeout(() => {
          clearRefreshFeedback();
        }, 1500);
      }
    } catch (error) {
      if (requestVersion !== jobListRequestVersion.value) {
        return;
      }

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
      if (requestVersion === jobListRequestVersion.value) {
        isLoadingJobs = false;
        if (refreshState.value === 'loading') {
          refreshState.value = 'idle';
        }
      }
    }
  }

  async function loadMoreJobs() {
    if (!expectations.value.length || isLoadingJobs || isLoadingMore.value || runtimeState.value !== 'ready' || !homeData.value.hasMore) {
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
    if (expectationRuntimeCopy.value) {
      navigateToMiniappPage('/pages/jobs/expectations?mode=list');
      return;
    }

    if (nearbyRuntimeCopy.value) {
      navigateToMiniappPage('/pages/profile/address');
      return;
    }

    if (runtimeState.value === 'empty') {
      showMockToast('当前没有符合条件的职位，稍后下拉刷新再试');
      return;
    }

    if (runtimeState.value === 'error') {
      void refreshJobs('retry');
    }
  }

  function loadMore() {
    void loadMoreJobs();
  }

  function refreshFromPullDown() {
    void refreshJobs('pull-down');
  }

  function syncNearbyDependency() {
    nearbyDependencyState.value = getNearbyJobDependencyState();
  }

  async function hydrateNearbyDependency() {
    const result = await readPrimaryAddressWithState();
    if (result.source !== 'error') {
      syncNearbyDependency();
    }
  }

  function applyQuery(query: MiniappJobListQuery) {
    activeQuery.value = { ...query };
    void refreshJobs('query');
  }

  function isNearbyAddressError(error: unknown) {
    return error instanceof MiniappRequestError && /请先保存当前住址|当前住址坐标无效|附近职位需要有效住址/.test(error.message);
  }

  return {
    homeData,
    activeQuery,
    nearbyDependencyState: computed(() => nearbyDependencyState.value.state),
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
    refreshState,
    loadMoreFailed,
    runtimeState,
    runtimeMockVisible,
    runtimeCopy,
    setRuntimeState,
    handleRuntimeAction,
    loadMore,
    refreshFromPullDown,
    syncNearbyDependency,
    selectExpectation,
    retryExpectations,
    applyExpectations,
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
