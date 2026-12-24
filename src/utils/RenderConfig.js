export function getSafePixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
  return Math.min(dpr, isMobile ? 2 : 2.5);
}
