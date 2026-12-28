import { useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  PackageSearch,
  Trash2,
} from 'lucide-react';
import type { RequestStatus, ServiceRequest } from '../types/store';
import {
  formatOrderDate,
  generateRequestId,
  getRequestTypeLabel,
} from '../utils/format';

interface CustomOrderSectionProps {
  requests: ServiceRequest[];
  onCreateRequest: (request: ServiceRequest) => void;
  onUpdateStatus: (id: string, status: RequestStatus) => void;
  onUpdateNote: (id: string, note: string) => void;
  onDeleteRequest: (id: string) => void;
}

const STATUS_OPTIONS: RequestStatus[] = [
  'Yangi ariza',
  'Koʻrib chiqilmoqda',
  'Narx aytildi',
  'Bajarildi',
];

export function CustomOrderSection({
  requests,
  onCreateRequest,
  onUpdateStatus,
  onUpdateNote,
  onDeleteRequest,
}: CustomOrderSectionProps) {
  const [activeTab, setActiveTab] = useState<'custom_order' | 'trade_in'>(
    'custom_order'
  );

  // Custom order fields
  const [wantedItem, setWantedItem] = useState('');
  const [condition, setCondition] = useState('Yangi (qutida)');
  const [budget, setBudget] = useState('');
  const [orderDetails, setOrderDetails] = useState('');

  // Trade-in fields
  const [bringDevice, setBringDevice] = useState('');
  const [bringCondition, setBringCondition] = useState('Yaxshi (kam ishlatilgan)');
  const [targetDevice, setTargetDevice] = useState('');
  const [tradeNotes, setTradeNotes] = useState('');

  // Shared contact
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (activeTab === 'custom_order') {
      if (wantedItem.trim().length < 2) {
        setError('Qaysi telefon, kompyuter yoki aksessuar kerakligini yozing.');
        return;
      }
    } else {
      if (bringDevice.trim().length < 2) {
        setError('Olib kelmoqchi boʻlgan qurilmangiz nomini kiriting.');
        return;
      }
      if (targetDevice.trim().length < 2) {
        setError('Evaziga nima olmoqchi ekaningizni kiriting.');
        return;
      }
    }

    if (customerName.trim().length < 2) {
      setError('Ismingizni kiriting.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setError('Toʻgʻri telefon raqamini kiriting.');
      return;
    }

    const requestId = generateRequestId(activeTab);

    const newRequest: ServiceRequest =
      activeTab === 'custom_order'
        ? {
            id: requestId,
            type: 'custom_order',
            createdAt: new Date().toISOString(),
            status: 'Yangi ariza',
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            title: wantedItem.trim(),
            details: `${condition}${orderDetails.trim() ? ` · ${orderDetails.trim()}` : ''}`,
            budgetOrEstimate: budget.trim() ? budget.trim() : 'Kelishiladi',
          }
        : {
            id: requestId,
            type: 'trade_in',
            createdAt: new Date().toISOString(),
            status: 'Yangi ariza',
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            title: `${bringDevice.trim()} → ${targetDevice.trim()}`,
            details: `Holati: ${bringCondition}${tradeNotes.trim() ? ` · ${tradeNotes.trim()}` : ''}`,
            budgetOrEstimate: 'Usta/baholovchi narxlaydi',
          };

    onCreateRequest(newRequest);
    setSubmittedId(requestId);
    setWantedItem('');
    setBudget('');
    setOrderDetails('');
    setBringDevice('');
    setTargetDevice('');
    setTradeNotes('');
    setCustomerName('');
    setCustomerPhone('+998 ');
  };

  return (
    <section
      id="custom-order"
      className="border-t border-[#E4E6EA] bg-white scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318] text-balance">
              Buyurtma asosida topib berish va almashtirish
            </h2>
            <p className="mt-1.5 text-sm text-[#5C6370] max-w-2xl">
              Saytda yoʻq telefon, kompyuter yoki aksessuar kerakmi — soʻrov
              qoldiring, topib beramiz. Eski qurilmangizni olib kelsangiz, uni
              baholab yangi texnika yoki aksessuarga almashtirib beramiz.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#F6F7F8] rounded-md w-fit"
            role="group"
            aria-label="Soʻrov turi"
          >
            <button
              type="button"
              onClick={() => {
                setActiveTab('custom_order');
                setSubmittedId(null);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'custom_order'
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#5C6370] hover:text-[#111318]'
              }`}
            >
              <PackageSearch className="w-4 h-4" strokeWidth={1.6} />
              <span>Zakaz (topib berish)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('trade_in');
                setSubmittedId(null);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'trade_in'
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#5C6370] hover:text-[#111318]'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" strokeWidth={1.6} />
              <span>Olib kelib almashtirish</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Form */}
          <div className="lg:col-span-6 bg-[#F6F7F8] border border-[#E4E6EA] rounded-lg p-6">
            {submittedId ? (
              <div className="py-8 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#111318]">
                      Soʻrov #{submittedId} qabul qilindi
                    </h3>
                    <p className="mt-1 text-sm text-[#5C6370]">
                      Siz soʻragan mahsulot yoki almashtirish shartlarini koʻrib
                      chiqib, tez orada narxini maʼlum qilamiz.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-5 h-10 text-sm font-medium bg-white border border-[#E4E6EA] hover:border-[#111318] text-[#111318] rounded-md transition-colors cursor-pointer"
                >
                  Yangi soʻrov yuborish
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {activeTab === 'custom_order' ? (
                  <>
                    <div>
                      <label
                        htmlFor="co-wanted"
                        className="block text-xs font-semibold text-[#111318] mb-1.5"
                      >
                        Qaysi qurilma yoki aksessuar kerak?
                      </label>
                      <input
                        id="co-wanted"
                        type="text"
                        value={wantedItem}
                        onChange={(e) => setWantedItem(e.target.value)}
                        placeholder="Masalan: Samsung S24 Ultra 512GB yoki RTX 4070 videokarta"
                        className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="co-condition"
                          className="block text-xs font-semibold text-[#111318] mb-1.5"
                        >
                          Holati
                        </label>
                        <select
                          id="co-condition"
                          value={condition}
                          onChange={(e) => setCondition(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                        >
                          <option value="Yangi (qutida)">Yangi (qutida)</option>
                          <option value="Ishlatilgan (ideal)">
                            Ishlatilgan (ideal)
                          </option>
                          <option value="Farqi yoʻq">Farqi yoʻq</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="co-budget"
                          className="block text-xs font-semibold text-[#111318] mb-1.5"
                        >
                          Taxminiy byudjet (soʻm)
                        </label>
                        <input
                          id="co-budget"
                          type="text"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          placeholder="Masalan: 8 000 000 soʻm"
                          className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="co-details"
                        className="block text-xs font-semibold text-[#111318] mb-1.5"
                      >
                        Rang, xotira yoki qoʻshimcha talablar
                      </label>
                      <textarea
                        id="co-details"
                        rows={2}
                        value={orderDetails}
                        onChange={(e) => setOrderDetails(e.target.value)}
                        placeholder="Masalan: Qora rang, original zaryadlovchisi bilan..."
                        className="w-full p-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none resize-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label
                        htmlFor="ti-bring"
                        className="block text-xs font-semibold text-[#111318] mb-1.5"
                      >
                        Siz olib keladigan qurilma
                      </label>
                      <input
                        id="ti-bring"
                        type="text"
                        value={bringDevice}
                        onChange={(e) => setBringDevice(e.target.value)}
                        placeholder="Masalan: iPhone 13 128GB yoki eski noutbuk"
                        className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="ti-cond"
                          className="block text-xs font-semibold text-[#111318] mb-1.5"
                        >
                          Qurilma holati
                        </label>
                        <select
                          id="ti-cond"
                          value={bringCondition}
                          onChange={(e) => setBringCondition(e.target.value)}
                          className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                        >
                          <option value="Ideal (qutisi bor)">
                            Ideal (qutisi bor)
                          </option>
                          <option value="Yaxshi (kam ishlatilgan)">
                            Yaxshi (kam ishlatilgan)
                          </option>
                          <option value="Taʼmir talab qiladi">
                            Taʼmir talab qiladi
                          </option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="ti-target"
                          className="block text-xs font-semibold text-[#111318] mb-1.5"
                        >
                          Evaziga nima kerak?
                        </label>
                        <input
                          id="ti-target"
                          type="text"
                          value={targetDevice}
                          onChange={(e) => setTargetDevice(e.target.value)}
                          placeholder="Masalan: Apex 16 Pro yoki naushnik"
                          className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ti-notes"
                        className="block text-xs font-semibold text-[#111318] mb-1.5"
                      >
                        Qoʻshimcha maʼlumot (batareya %, aybi, komplekt)
                      </label>
                      <textarea
                        id="ti-notes"
                        rows={2}
                        value={tradeNotes}
                        onChange={(e) => setTradeNotes(e.target.value)}
                        placeholder="Masalan: Batareya 88%, hujjati va qutisi bor..."
                        className="w-full p-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none resize-none"
                      />
                    </div>
                  </>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="cr-name"
                      className="block text-xs font-semibold text-[#111318] mb-1.5"
                    >
                      Ismingiz
                    </label>
                    <input
                      id="cr-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Bekzod"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cr-phone"
                      className="block text-xs font-semibold text-[#111318] mb-1.5"
                    >
                      Telefon raqami
                    </label>
                    <input
                      id="cr-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-700">{error}</p>}

                <button
                  type="submit"
                  className="w-full h-11 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  {activeTab === 'custom_order'
                    ? 'Zakaz soʻrovini yuborish'
                    : 'Baholashga yuborish'}
                </button>
              </form>
            )}
          </div>

          {/* Right: 3-step explanation + Saved Requests Board */}
          <div className="lg:col-span-6 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-8 border-b border-[#E4E6EA]">
              <div>
                <div className="font-mono text-xs text-[#5C6370] mb-1">01.</div>
                <h3 className="text-sm font-semibold text-[#111318]">
                  Soʻrov qoldirasiz
                </h3>
                <p className="mt-1 text-xs text-[#5C6370] leading-relaxed">
                  Kerakli telefon, aksessuar yoki olib keladigan qurilmangizni
                  yozasiz.
                </p>
              </div>
              <div>
                <div className="font-mono text-xs text-[#5C6370] mb-1">02.</div>
                <h3 className="text-sm font-semibold text-[#111318]">
                  Narxni kelishamiz
                </h3>
                <p className="mt-1 text-xs text-[#5C6370] leading-relaxed">
                  Biz eng yaxshi variantni topib, narx va yetkazish vaqtini
                  aytamiz.
                </p>
              </div>
              <div>
                <div className="font-mono text-xs text-[#5C6370] mb-1">03.</div>
                <h3 className="text-sm font-semibold text-[#111318]">
                  Tekshirib olasiz
                </h3>
                <p className="mt-1 text-xs text-[#5C6370] leading-relaxed">
                  Qurilmani koʻzdan kechirib, kafolat taloni bilan qabul qilasiz.
                </p>
              </div>
            </div>

            {/* Requests Tracker (For owner & returning buyers) */}
            <div id="requests-log">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-display text-lg font-semibold text-[#111318]">
                  Qabul qilingan arizalar ({requests.length})
                </h3>
                <span className="text-xs text-[#5C6370]">
                  Usta, zakaz va almashtirish
                </span>
              </div>

              {requests.length === 0 ? (
                <div className="p-6 border border-dashed border-[#D1D5DB] rounded-lg text-center text-sm text-[#5C6370]">
                  Hozircha arizalar yoʻq. Yuqoridagi formalardan biri orqali
                  taʼmir, zakaz yoki almashtirish soʻrovi yuborib sinab koʻring.
                </div>
              ) : (
                <div className="border border-[#E4E6EA] rounded-lg divide-y divide-[#E4E6EA] max-h-[380px] overflow-y-auto bg-white">
                  {requests.map((req) => (
                    <div key={req.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6370]">
                            <span className="font-mono font-semibold text-[#111318]">
                              #{req.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{getRequestTypeLabel(req.type)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatOrderDate(req.createdAt)}
                            </span>
                          </div>
                          <h4 className="mt-1 text-sm font-semibold text-[#111318] break-words">
                            {req.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(req.id)}
                          aria-label={`Ariza #${req.id} ni oʻchirish`}
                          className="text-[#5C6370] hover:text-[#111318] p-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-[#5C6370] leading-relaxed">
                        {req.details}
                        {req.budgetOrEstimate
                          ? ` · Taxmin: ${req.budgetOrEstimate}`
                          : ''}
                        {req.deliveryOption ? ` · ${req.deliveryOption}` : ''}
                      </p>

                      <div className="pt-2 border-t border-[#E4E6EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-xs text-[#111318]">
                          <span className="font-medium">{req.customerName}</span>{' '}
                          <span className="text-[#5C6370] font-mono">
                            {req.customerPhone}
                          </span>
                        </div>

                        <select
                          value={req.status}
                          onChange={(e) =>
                            onUpdateStatus(
                              req.id,
                              e.target.value as RequestStatus
                            )
                          }
                          aria-label={`Ariza #${req.id} holati`}
                          className="h-8 px-2.5 text-xs bg-[#F6F7F8] border border-[#E4E6EA] rounded-md text-[#111318] focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <input
                          type="text"
                          value={req.ownerNote ?? ''}
                          onChange={(e) => onUpdateNote(req.id, e.target.value)}
                          placeholder="Doʻkon izohi (masalan: Narxi 2 400 000 soʻm, ertaga tayyor)"
                          aria-label={`Ariza #${req.id} uchun izoh`}
                          className="w-full h-8 px-2.5 text-xs bg-[#F6F7F8]/70 border border-[#E4E6EA] rounded-md text-[#111318] placeholder:text-[#5C6370]/80 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
