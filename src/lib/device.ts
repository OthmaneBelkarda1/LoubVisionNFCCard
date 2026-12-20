/**
 * "Lite" rendering for Android phones (and low-memory devices).
 *
 * Android GPUs (Mali / Adreno) are much slower than iPhones at CSS filters,
 * blend modes, backdrop-filter and WebGL shader compilation: the same hero that
 * is instant on an iPhone stalls a Samsung for seconds. In lite mode the page
 * keeps its look but drops the costly effects, and the 3D glasses load only
 * when the visitor taps them (the poster is identical to the first 3D frame).
 *
 * Test on desktop with `?lite`; force the full version on Android with `?lite=0`.
 */
export const isLite: boolean = (() => {
  if (typeof window === 'undefined') return false
  const flag = new URLSearchParams(window.location.search).get('lite')
  if (flag !== null) return flag !== '0'
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return /Android/i.test(navigator.userAgent) || (memory !== undefined && memory <= 4)
})()
