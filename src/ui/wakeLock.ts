/** Не дає екрану згаснути, поки вкладка видима. */
export function keepScreenAwake(): void {
  const request = () => {
    if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {});
  };
  document.addEventListener('visibilitychange', request);
  request();
}
