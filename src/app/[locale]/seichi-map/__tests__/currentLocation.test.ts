import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatStraightLineDistance,
  getBearingDegrees,
  getCompassDirection,
  getNearbyLocations,
  getStraightLineDistanceMeters,
  requestCurrentLocation,
  shouldRefreshNearbyLocations,
  updateCurrentLocationControl,
  watchCurrentLocation,
} from "../currentLocation";

const labels = {
  locating: "現在地を取得中",
  show: "現在地を表示",
  unavailable: "現在地を取得できません",
};

afterEach(() => {
  vi.useRealTimers();
});

describe("requestCurrentLocation", () => {
  it("位置情報の許可待ちが続いてもUI側のタイムアウトで操作可能に戻す", () => {
    vi.useFakeTimers();
    const control = document.createElement("button");
    const getCurrentPosition = vi.fn();

    requestCurrentLocation({
      control,
      geolocation: { getCurrentPosition },
      labels,
      onSuccess: vi.fn(),
      timeoutMs: 100,
    });

    expect(control.disabled).toBe(true);
    expect(control.title).toBe(labels.locating);
    expect(control.style.cursor).toBe("wait");

    vi.advanceTimersByTime(100);

    expect(control.disabled).toBe(false);
    expect(control.title).toBe(labels.unavailable);
    expect(control.style.cursor).toBe("pointer");
  });

  it("位置情報の取得に成功したら通常表示へ戻して座標を渡す", () => {
    const control = document.createElement("button");
    const coords = { latitude: 35, longitude: 139 } as GeolocationCoordinates;
    const onSuccess = vi.fn();

    requestCurrentLocation({
      control,
      geolocation: {
        getCurrentPosition: (success) =>
          success({ coords } as GeolocationPosition),
      },
      labels,
      onSuccess,
    });

    expect(control.disabled).toBe(false);
    expect(control.title).toBe(labels.show);
    expect(onSuccess).toHaveBeenCalledWith(coords);
  });
});

describe("updateCurrentLocationControl", () => {
  it("読み込み状態と通常状態を切り替える", () => {
    const control = document.createElement("button");

    updateCurrentLocationControl(control, labels.locating, true);
    expect(control.disabled).toBe(true);
    expect(control.getAttribute("aria-label")).toBe(labels.locating);

    updateCurrentLocationControl(control, labels.show, false);
    expect(control.disabled).toBe(false);
    expect(control.getAttribute("aria-label")).toBe(labels.show);
  });
});

describe("nearby locations", () => {
  it("直線距離をmまたはkmで表示する", () => {
    expect(formatStraightLineDistance(49.6)).toBe("50m");
    expect(formatStraightLineDistance(1_300)).toBe("1.3km");
    expect(formatStraightLineDistance(10_000)).toBe("10km");
  });

  it("現在地から10km以内の聖地だけを近い順に返す", () => {
    const currentPosition = { latitude: 35, longitude: 139 };
    const locations = [
      { id: "far", latitude: 35.11, longitude: 139 },
      { id: "near", latitude: 35.00045, longitude: 139 },
      { id: "middle", latitude: 35.045, longitude: 139 },
    ];

    const nearbyLocations = getNearbyLocations(currentPosition, locations);

    expect(nearbyLocations.map(({ location }) => location.id)).toEqual([
      "near",
      "middle",
    ]);
    expect(nearbyLocations[0].distanceMeters).toBeCloseTo(50, 0);
  });

  it("Haversine式で直線距離を計算する", () => {
    expect(
      getStraightLineDistanceMeters(
        { latitude: 0, longitude: 0 },
        { latitude: 0, longitude: 0.008993 },
      ),
    ).toBeCloseTo(1_000, -1);
  });
});

describe("watchCurrentLocation", () => {
  it("位置が変わるたびに知らせ、止めると追跡を解除する", () => {
    let report: PositionCallback = () => undefined;
    const watchPosition = vi.fn((success: PositionCallback) => {
      report = success;
      return 7;
    });
    const clearWatch = vi.fn();
    const onPosition = vi.fn();

    const stop = watchCurrentLocation({
      geolocation: { watchPosition, clearWatch },
      onPosition,
    });
    report({ coords: { latitude: 35, longitude: 139 } } as GeolocationPosition);
    report({
      coords: { latitude: 35.001, longitude: 139 },
    } as GeolocationPosition);

    expect(onPosition).toHaveBeenCalledTimes(2);
    expect(onPosition).toHaveBeenLastCalledWith(
      expect.objectContaining({ latitude: 35.001 }),
    );
    stop();
    expect(clearWatch).toHaveBeenCalledWith(7);
  });
});

describe("shouldRefreshNearbyLocations", () => {
  const origin = { latitude: 35, longitude: 139 };

  it("まだ並べていなければ並べる", () => {
    expect(shouldRefreshNearbyLocations(null, origin)).toBe(true);
  });

  it("50m 未満の移動では並べ直さず、50m 以上で並べ直す", () => {
    // 緯度 0.0001 度はおよそ 11m
    expect(
      shouldRefreshNearbyLocations(origin, {
        latitude: 35.0003,
        longitude: 139,
      }),
    ).toBe(false);
    expect(
      shouldRefreshNearbyLocations(origin, {
        latitude: 35.0005,
        longitude: 139,
      }),
    ).toBe(true);
  });
});

describe("getBearingDegrees", () => {
  const origin = { latitude: 35, longitude: 139 };

  it("北が 0 度、東が 90 度、南が 180 度、西が 270 度になる", () => {
    expect(
      getBearingDegrees(origin, { latitude: 35.01, longitude: 139 }),
    ).toBeCloseTo(0, 0);
    expect(
      getBearingDegrees(origin, { latitude: 35, longitude: 139.01 }),
    ).toBeCloseTo(90, 0);
    expect(
      getBearingDegrees(origin, { latitude: 34.99, longitude: 139 }),
    ).toBeCloseTo(180, 0);
    expect(
      getBearingDegrees(origin, { latitude: 35, longitude: 138.99 }),
    ).toBeCloseTo(270, 0);
  });
});

describe("getCompassDirection", () => {
  it("8 方位にまとめ、360 度近くは北に戻す", () => {
    expect(getCompassDirection(0)).toBe("n");
    expect(getCompassDirection(44)).toBe("ne");
    expect(getCompassDirection(135)).toBe("se");
    expect(getCompassDirection(250)).toBe("w");
    expect(getCompassDirection(350)).toBe("n");
  });
});
