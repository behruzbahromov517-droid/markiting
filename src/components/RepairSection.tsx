import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Wrench } from 'lucide-react';
import { REPAIR_SERVICES } from '../data/catalog';
import type { RepairCategory, ServiceRequest } from '../types/store';
import { formatSom, generateRequestId } from '../utils/format';

interface RepairSectionProps {
  onCreateRequest: (request: ServiceRequest) => void;
}

const REPAIR_FILTERS: ('Barchasi' | RepairCategory)[] = [
  'Barchasi',
  'Smartfon',
  'Kompyuter',
  'Dasturiy',
];

export function RepairSection({ onCreateRequest }: RepairSectionProps) {
  const [filter, setFilter] = useState<'Barchasi' | RepairCategory>('Barchasi');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    REPAIR_SERVICES[0].id
  );
  const [deviceModel, setDeviceModel] = useState('');
  const [issueNote, setIssueNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [handoffMethod, setHandoffMethod] = useState<'dropoff' | 'courier'>(
    'dropoff'
  );
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const visibleServices =
    filter === 'Barchasi'
      ? REPAIR_SERVICES
      : REPAIR_SERVICES.filter((item) => item.category === filter);

  const selectedService =
    REPAIR_SERVICES.find((s) => s.id === selectedServiceId) ??
    REPAIR_SERVICES[0];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (deviceModel.trim().length < 2) {
      setError('Qurilma modelini kiriting (masalan: iPhone 13 yoki HP Pavilion).');
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Ismingizni kiriting.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setError('Toʻgʻri telefon raqamini kiriting.');
      return;
    }

    const requestId = generateRequestId('repair');
    const newRequest: ServiceRequest = {
      id: requestId,
      type: 'repair',
      createdAt: new Date().toISOString(),
      status: 'Yangi ariza',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      title: `${selectedService.name} — ${deviceModel.trim()}`,
      details:
        issueNote.trim() || `${selectedService.category} boʻyicha koʻrik va taʼmir.`,
      budgetOrEstimate:
        selectedService.priceFrom === 0
          ? 'Bepul (taʼmir bizda boʻlsa)'
          : `${formatSom(selectedService.priceFrom)} dan`,
      deliveryOption:
        handoffMethod === 'dropoff'
          ? 'Ustaxonaga olib kelish'
          : 'Kuryer olib ketadi',
    };

    onCreateRequest(newRequest);
    setSubmittedId(requestId);
    setDeviceModel('');
    setIssueNote('');
    setCustomerName('');
    setCustomerPhone('+998 ');
  };

  return (
    <section
      id="repair"
      className="border-t border-[#E4E6EA] bg-[#F6F7F8] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
              Usta xizmatlari
            </h2>
            <p className="mt-1.5 text-sm text-[#5C6370] max-w-xl">
              Smartfon, noutbuk va stol kompyuterlarini professional taʼmirlash,
              tozalash, dastur oʻrnatish va kuchaytirish. Xizmatni tanlab, darhol
              ariza qoldiring.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#ECEEF1] rounded-md w-fit"
            role="group"
            aria-label="Taʼmir turlari"
          >
            {REPAIR_FILTERS.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#5C6370] hover:text-[#111318]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Service price list */}
          <div className="lg:col-span-7 border-t border-b border-[#E4E6EA] divide-y divide-[#E4E6EA] bg-white rounded-lg border overflow-hidden">
            {visibleServices.map((service) => {
              const isSelected = service.id === selectedService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => {
                    setSelectedServiceId(service.id);
                    setSubmittedId(null);
                  }}
                  className={`w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D4ED8]/[0.05]'
                      : 'bg-white hover:bg-[#F6F7F8]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-semibold text-[#111318]">
                        {service.name}
                      </span>
                      {isSelected && (
                        <Check
                          className="w-4 h-4 text-[#1D4ED8] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#5C6370]">
                      {service.description}
                    </p>
                    <div className="mt-1.5 text-xs text-[#5C6370]">
                      {service.category} · {service.duration}
                      {service.warrantyMonths > 0
                        ? ` · ${service.warrantyMonths} oy kafolat`
                        : ''}
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <span className="font-mono text-sm sm:text-base font-semibold text-[#111318] tabular-nums whitespace-nowrap">
                      {service.priceFrom === 0
                        ? 'Bepul'
                        : `${formatSom(service.priceFrom)} dan`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Repair booking form */}
          <div className="lg:col-span-5 bg-white border border-[#E4E6EA] rounded-lg p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <Wrench className="w-5 h-5 text-[#111318]" strokeWidth={1.6} />
              <h3 className="font-display text-lg font-semibold text-[#111318]">
                Ustaga yozilish
              </h3>
            </div>

            {submittedId ? (
              <div className="py-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-display text-base font-semibold text-[#111318]">
                      Ariza #{submittedId} qabul qilindi
                    </div>
                    <p className="mt-1 text-sm text-[#5C6370]">
                      Ustamiz tez orada siz bilan bogʻlanib, aniq narx va vaqtni
                      aytadi. Arizangizni pastdagi «Arizalar» boʻlimida kuzatishingiz
                      mumkin.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="w-full h-10 text-sm font-medium border border-[#E4E6EA] hover:border-[#111318] text-[#111318] rounded-md transition-colors cursor-pointer"
                >
                  Yana ariza qoldirish
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="p-3 bg-[#F6F7F8] border border-[#E4E6EA] rounded-md text-xs">
                  <div className="text-[#5C6370]">Tanlangan xizmat</div>
                  <div className="mt-0.5 font-semibold text-[#111318] flex items-center justify-between gap-2">
                    <span className="truncate">{selectedService.name}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {selectedService.priceFrom === 0
                        ? 'Bepul'
                        : `${formatSom(selectedService.priceFrom)} dan`}
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rep-model"
                    className="block text-xs font-semibold text-[#111318] mb-1.5"
                  >
                    Qurilma modeli
                  </label>
                  <input
                    id="rep-model"
                    type="text"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    placeholder="Masalan: Redmi Note 13, MacBook Air M2..."
                    className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rep-issue"
                    className="block text-xs font-semibold text-[#111318] mb-1.5"
                  >
                    Muammo tavsifi (ixtiyoriy)
                  </label>
                  <textarea
                    id="rep-issue"
                    rows={2}
                    value={issueNote}
                    onChange={(e) => setIssueNote(e.target.value)}
                    placeholder="Ekran singan, qizib ketmoqda, zaryad olmayapti..."
                    className="w-full p-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="rep-name"
                      className="block text-xs font-semibold text-[#111318] mb-1.5"
                    >
                      Ismingiz
                    </label>
                    <input
                      id="rep-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Sardor"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rep-phone"
                      className="block text-xs font-semibold text-[#111318] mb-1.5"
                    >
                      Telefon raqami
                    </label>
                    <input
                      id="rep-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#111318] mb-1.5">
                    Topshirish usuli
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setHandoffMethod('dropoff')}
                      className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        handoffMethod === 'dropoff'
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.05] text-[#111318]'
                          : 'border-[#E4E6EA] text-[#5C6370] hover:border-[#5C6370]'
                      }`}
                    >
                      Oʻzim olib kelaman
                    </button>
                    <button
                      type="button"
                      onClick={() => setHandoffMethod('courier')}
                      className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        handoffMethod === 'courier'
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.05] text-[#111318]'
                          : 'border-[#E4E6EA] text-[#5C6370] hover:border-[#5C6370]'
                      }`}
                    >
                      Kuryer olib ketsin
                    </button>
                  </div>
                </div>

                {error && <p className="text-xs text-red-700">{error}</p>}

                <button
                  type="submit"
                  className="w-full h-11 bg-[#111318] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Ariza qoldirish
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
