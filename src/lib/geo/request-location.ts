import { isValidCoordinates, type Coordinates } from "./distance";

export type LocationFailure = "denied" | "timeout" | "unavailable" | "inaccurate";

/**
 * Shared opt-in GPS guard. Memory only; cancellation ignores late browser callbacks.
 * Attempts high-accuracy first (4.5s), then gracefully falls back once to
 * Wi-Fi/network triangulation (3.5s) on timeout/unavailable so indoor users succeed.
 */
export function requestLocation(
  onSuccess: (position: Coordinates) => void,
  onFailure: (reason: LocationFailure) => void
): () => void {
  let active = true;
  const fail = (reason: LocationFailure) => {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    onFailure(reason);
  };

  const timer = setTimeout(() => fail("timeout"), 8000);
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    fail("unavailable");
    return () => {};
  }

  const handleSuccess = (pos: GeolocationPosition) => {
    if (!active) return;
    if (!Number.isFinite(pos.coords.accuracy) || pos.coords.accuracy > 1000) {
      fail("inaccurate");
      return;
    }
    const point = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    if (!isValidCoordinates(point)) {
      fail("unavailable");
      return;
    }
    active = false;
    clearTimeout(timer);
    onSuccess(point);
  };

  const mapError = (error: GeolocationPositionError): LocationFailure =>
    error.code === 1 ? "denied" : error.code === 3 ? "timeout" : "unavailable";

  try {
    navigator.geolocation.getCurrentPosition(
      handleSuccess,
      (error) => {
        if (!active) return;
        if (error.code === 1) {
          fail("denied");
          return;
        }
        // Fallback once to low-accuracy network geolocation for indoor/desktop reliability
        try {
          navigator.geolocation.getCurrentPosition(
            handleSuccess,
            (fallbackErr) => fail(mapError(fallbackErr)),
            { enableHighAccuracy: false, timeout: 3500, maximumAge: 120000 }
          );
        } catch {
          fail(mapError(error));
        }
      },
      { enableHighAccuracy: true, timeout: 4500, maximumAge: 60000 }
    );
  } catch {
    fail("unavailable");
  }

  return () => {
    active = false;
    clearTimeout(timer);
  };
}
