const PENDING_ADDRESS_REGION_SELECTION_STORAGE_KEY = 'nuanyi:miniapp:pending-address-region-selection';

export interface AddressRegionSelection {
  province: string;
  city: string;
  district: string;
}

export function savePendingAddressRegionSelection(selection: AddressRegionSelection) {
  uni.setStorageSync(PENDING_ADDRESS_REGION_SELECTION_STORAGE_KEY, selection);
}

export function takePendingAddressRegionSelection(): AddressRegionSelection | undefined {
  const selection = uni.getStorageSync(PENDING_ADDRESS_REGION_SELECTION_STORAGE_KEY) as AddressRegionSelection | undefined;
  uni.removeStorageSync(PENDING_ADDRESS_REGION_SELECTION_STORAGE_KEY);
  return selection;
}
