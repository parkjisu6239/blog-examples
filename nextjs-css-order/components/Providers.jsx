'use client';
import PromoModal from './PromoModal';

export default function Providers({ children }) {
  return (
    <>
      <PromoModal />
      {children}
    </>
  );
}
