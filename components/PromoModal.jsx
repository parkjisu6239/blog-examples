'use client';
import './popup.css'; // 클라이언트 컴포넌트가 직접 import하는 팝업 CSS

export default function PromoModal() {
  return (
    <div className="modal promo" style={{ position: 'relative', width: 360, height: 220, background: '#eee' }}>
      <button className="close-btn">✕</button>
    </div>
  );
}
