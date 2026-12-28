import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { CategoryFilter } from '../types/store';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategory: (category: CategoryFilter) => void;
}

export function Header({
  cartCount,
  onOpenCart,
  onSelectCategory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (targetId: string, category?: CategoryFilter) => {
    setMobileMenuOpen(false);
    if (category) {
      onSelectCategory(category);
    }
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#F6F7F8]/95 backdrop-blur-sm border-b border-[#E4E6EA]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-[#111318] whitespace-nowrap shrink-0"
        >
          TexnoMarkaz
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C6370]"
        >
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('catalog', 'all');
            }}
            className="hover:text-[#111318] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Katalog
          </a>
          <a
            href="#accessories"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('accessories');
            }}
            className="hover:text-[#111318] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Aksessuarlar
          </a>
          <a
            href="#repair"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('repair');
            }}
            className="hover:text-[#111318] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Usta xizmati
          </a>
          <a
            href="#custom-order"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('custom-order');
            }}
            className="hover:text-[#111318] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Zakaz
          </a>
          <a
            href="#service"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('service');
            }}
            className="hover:text-[#111318] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Yetkazish
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Savatni ochish, ${cartCount} ta mahsulot`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-[#111318] hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span className="tabular-nums">Savat ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#111318] hover:bg-[#E4E6EA]/60 rounded-md transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobil navigatsiya"
          className="md:hidden bg-white border-b border-[#E4E6EA] px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'all')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#111318] hover:bg-[#F6F7F8] rounded-md"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('accessories')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#111318] hover:bg-[#F6F7F8] rounded-md"
          >
            Aksessuarlar
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('repair')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#111318] hover:bg-[#F6F7F8] rounded-md"
          >
            Usta xizmati
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('custom-order')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#111318] hover:bg-[#F6F7F8] rounded-md"
          >
            Zakaz va almashtirish
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('service')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#111318] hover:bg-[#F6F7F8] rounded-md"
          >
            Yetkazish va kafolat
          </button>
        </nav>
      )}
    </header>
  );
}
