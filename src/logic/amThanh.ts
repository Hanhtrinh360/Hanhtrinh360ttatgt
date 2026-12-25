/*
  ÂM THANH ĐÚNG / SAI – tạo bằng Web Audio (không cần file âm thanh).
  Bật/tắt lưu trên máy (localStorage). Trình duyệt điện thoại chỉ cho phát tiếng sau một lần chạm,
  nên gọi moKhoaAmThanh() trong sự kiện bấm (chọn đáp án, bấm Bắt đầu).
*/
import { useSyncExternalStore } from 'react';

const KHOA = 'atgt-am-thanh';
let ctx: AudioContext | null = null;
const nghe = new Set<() => void>();
let bat = (() => { try { return localStorage.getItem(KHOA) !== 'tat'; } catch { return true; } })();

export function moKhoaAmThanh() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* trình duyệt không hỗ trợ */ }
}

function not(tanSo: number, batDau: number, dai: number, kieu: OscillatorType, to = 0.18) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = kieu; o.frequency.setValueAtTime(tanSo, ctx.currentTime + batDau);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + batDau);
  g.gain.exponentialRampToValueAtTime(to, ctx.currentTime + batDau + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + batDau + dai);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + batDau); o.stop(ctx.currentTime + batDau + dai + 0.05);
}

/** Đúng: hai nốt đi lên vui tai. Sai: hai nốt trầm đi xuống. */
export function phatAmThanh(loai: 'dung' | 'sai') {
  if (!bat) return;
  moKhoaAmThanh();
  if (!ctx) return;
  if (loai === 'dung') { not(660, 0, 0.16, 'sine'); not(990, 0.12, 0.28, 'sine'); }
  else { not(220, 0, 0.18, 'triangle', 0.22); not(165, 0.14, 0.3, 'triangle', 0.22); }
}

export function datAmThanh(v: boolean) {
  bat = v;
  try { localStorage.setItem(KHOA, v ? 'bat' : 'tat'); } catch { /* bỏ qua */ }
  if (v) moKhoaAmThanh();
  nghe.forEach((f) => f());
}
export function useAmThanh(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, () => bat, () => true);
  return [v, datAmThanh];
}
