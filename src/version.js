// Phiên bản app: package.json "version" (+ mã commit ngắn), do vite.config.js đưa vào lúc build.
export const VERSION = import.meta.env.VITE_APP_VERSION || ''
export const COMMIT = import.meta.env.VITE_APP_COMMIT || ''
export const versionLabel = () => 'Phiên bản ' + VERSION + (COMMIT ? ' (' + COMMIT + ')' : '')
