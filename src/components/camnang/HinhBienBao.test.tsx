// Kiểm tra mọi biển trong content/bien-bao.json đều có hình vẽ: ký hiệu khai báo phải vẽ ra được nét.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HinhBienBao } from './HinhBienBao';
import { bienBao } from '../../data';

describe('Hình biển báo', () => {
  it('mỗi ký hiệu được khai báo đều vẽ ra hình', () => {
    const thieu = bienBao
      .filter((b) => b.hinh.kyHieu && b.hinh.kyHieu !== 'trong')
      .filter((b) => {
        const co = renderToStaticMarkup(<HinhBienBao hinh={b.hinh} ma={b.ma} />);
        const khong = renderToStaticMarkup(<HinhBienBao hinh={{ ...b.hinh, kyHieu: undefined }} ma={b.ma} />);
        return co === khong;
      })
      .map((b) => `${b.ma} (${b.hinh.kyHieu})`);
    expect(thieu).toEqual([]);
  });

  it('đủ 5 nhóm biển, mã không trùng', () => {
    const nhom = new Set(bienBao.map((b) => b.nhom));
    expect([...nhom].sort()).toEqual(['I', 'P', 'R', 'S', 'W']);
    expect(new Set(bienBao.map((b) => b.ma)).size).toBe(bienBao.length);
  });
});
