'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const lowerMobilePaths = ['/assistencia', '/checkout', '/carrinho', '/vendas'];

export default function WhatsAppFloatingButton() {
  const pathname = usePathname();
  const shouldLiftOnMobile = lowerMobilePaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return (
    <Link
      href="https://wa.me/5500000000000?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20CM%20Smart%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className={`fixed right-4 z-[999] flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_16px_rgba(37,211,102,0.35)] transition duration-200 hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:right-6 sm:h-14 sm:w-14 ${shouldLiftOnMobile ? 'bottom-20 sm:bottom-6' : 'bottom-5 sm:bottom-6'}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.031-.967-.273-.099-.471-.149-.67.149-.198.297-.768.967-.941 1.166-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.149-.174.199-.297.299-.495.099-.198.049-.372-.025-.521-.074-.149-.67-1.612-.92-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.521.074-.793.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.099 3.2 5.077 4.487.709.306 1.262.49 1.695.628.712.227 1.36.196 1.872.119.572-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.123-.272-.198-.57-.347z" />
        <path d="M20.52 3.48A11.94 11.94 0 0 0 12 0C5.373 0 0 5.373 0 12c0 2.11.55 4.09 1.51 5.84L0 24l6.29-1.65A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12 0-3.19-1.24-6.2-3.48-8.52ZM12 21.6c-1.91 0-3.78-.51-5.41-1.47l-.39-.23-3.72.97.99-3.63-.25-.39A9.6 9.6 0 0 1 2.4 12c0-5.3 4.3-9.6 9.6-9.6 2.56 0 4.97 1 6.79 2.81A9.58 9.58 0 0 1 21.6 12c0 5.3-4.3 9.6-9.6 9.6Z" />
      </svg>
    </Link>
  );
}
