export const CURRENT_LOCATION_REQUEST_TIMEOUT_MS = 10_000;
export const NEARBY_LOCATION_MAX_DISTANCE_METERS = 10_000;

type Coordinates = {
  latitude: number;
  longitude: number;
};

type CurrentLocationLabels = {
  locating: string;
  show: string;
  unavailable: string;
};

type RequestCurrentLocationOptions = {
  control: HTMLButtonElement | null;
  geolocation: Pick<Geolocation, "getCurrentPosition">;
  labels: CurrentLocationLabels;
  onSuccess: (coords: GeolocationCoordinates) => void;
  onUnavailable?: () => void;
  timeoutMs?: number;
};

export const updateCurrentLocationControl = (
  control: HTMLButtonElement,
  label: string,
  loading: boolean,
) => {
  control.disabled = loading;
  control.style.cursor = loading ? "wait" : "pointer";
  control.style.opacity = loading ? "0.7" : "1";
  control.title = label;
  control.setAttribute("aria-label", label);
};

export const requestCurrentLocation = ({
  control,
  geolocation,
  labels,
  onSuccess,
  onUnavailable,
  timeoutMs = CURRENT_LOCATION_REQUEST_TIMEOUT_MS,
}: RequestCurrentLocationOptions) => {
  let active = true;
  let timeoutId: number | null = null;

  const complete = (label: string) => {
    if (!active) return false;

    active = false;
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (control) {
      updateCurrentLocationControl(control, label, false);
    }
    return true;
  };

  if (control) {
    updateCurrentLocationControl(control, labels.locating, true);
  }
  timeoutId = window.setTimeout(() => {
    if (complete(labels.unavailable)) {
      onUnavailable?.();
    }
  }, timeoutMs);

  geolocation.getCurrentPosition(
    ({ coords }) => {
      if (!complete(labels.show)) return;
      onSuccess(coords);
    },
    () => {
      if (complete(labels.unavailable)) {
        onUnavailable?.();
      }
    },
    {
      enableHighAccuracy: true,
      maximumAge: 30_000,
      timeout: timeoutMs,
    },
  );

  return () => {
    if (!active) return;
    active = false;
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (control) {
      updateCurrentLocationControl(control, labels.show, false);
    }
  };
};

/** 近所の聖地の一覧を並べ直すまでに動く距離（m）。細かい揺れで一覧がちらつかないようにする */
export const NEARBY_LOCATION_REFRESH_DISTANCE_METERS = 50;

/**
 * 現在地を追いかける。位置が変わるたびに onPosition を呼び、止める関数を返す。
 * 一時的に取れないときは前の位置のままにする（エラーは無視する）。
 */
export const watchCurrentLocation = ({
  geolocation,
  onPosition,
}: {
  geolocation: Pick<Geolocation, "watchPosition" | "clearWatch">;
  onPosition: (coords: GeolocationCoordinates) => void;
}) => {
  const watchId = geolocation.watchPosition(
    ({ coords }) => onPosition(coords),
    () => undefined,
    { enableHighAccuracy: true, maximumAge: 5_000 },
  );
  return () => geolocation.clearWatch(watchId);
};

/** 近所の聖地の一覧を並べ直すか。前に並べたときの位置から一定距離動いたら並べ直す */
export const shouldRefreshNearbyLocations = (
  previous: Coordinates | null,
  next: Coordinates,
  thresholdMeters = NEARBY_LOCATION_REFRESH_DISTANCE_METERS,
) =>
  !previous || getStraightLineDistanceMeters(previous, next) >= thresholdMeters;

export const getStraightLineDistanceMeters = (
  from: Coordinates,
  to: Coordinates,
) => {
  const earthRadiusMeters = 6_371_000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  const clampedHaversine = Math.min(1, haversine);

  return (
    earthRadiusMeters *
    2 *
    Math.atan2(Math.sqrt(clampedHaversine), Math.sqrt(1 - clampedHaversine))
  );
};

/** from から to を見た方角（度）。北が 0、東が 90 で、時計回りに 0〜360 未満 */
export const getBearingDegrees = (from: Coordinates, to: Coordinates) => {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const y = Math.sin(longitudeDelta) * Math.cos(toLatitude);
  const x =
    Math.cos(fromLatitude) * Math.sin(toLatitude) -
    Math.sin(fromLatitude) * Math.cos(toLatitude) * Math.cos(longitudeDelta);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

export const SEICHI_MAP_COMPASS_DIRECTIONS = [
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
  "nw",
] as const;

export type SeichiMapCompassDirection =
  (typeof SEICHI_MAP_COMPASS_DIRECTIONS)[number];

/** 方角（度）を 8 方位にまとめる（読み上げ用） */
export const getCompassDirection = (
  bearingDegrees: number,
): SeichiMapCompassDirection =>
  SEICHI_MAP_COMPASS_DIRECTIONS[Math.round(bearingDegrees / 45) % 8];

export const formatStraightLineDistance = (distanceMeters: number) => {
  if (distanceMeters < 1_000) {
    return `${Math.round(distanceMeters)}m`;
  }

  const distanceKilometers = Math.round(distanceMeters / 100) / 10;
  return `${distanceKilometers}km`;
};

export const getNearbyLocations = <
  T extends { latitude: number; longitude: number },
>(
  currentPosition: Coordinates,
  locations: T[],
  maxDistanceMeters = NEARBY_LOCATION_MAX_DISTANCE_METERS,
) => {
  return locations
    .map((location) => ({
      location,
      distanceMeters: getStraightLineDistanceMeters(currentPosition, location),
      bearingDegrees: getBearingDegrees(currentPosition, location),
    }))
    .filter(({ distanceMeters }) => distanceMeters <= maxDistanceMeters)
    .sort((left, right) => left.distanceMeters - right.distanceMeters);
};
