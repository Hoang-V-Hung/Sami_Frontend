export function ResourceState({ busy, error, retry }: { busy: boolean; error: string; retry: () => void }) {
  return busy ? <p role="status">Đang cập nhật…</p> : error ? <p role="alert">{error} <button type="button"
    className="text-btn" onClick={retry}>Tải lại</button></p> : null
}
