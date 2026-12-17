import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  Calendar,
  MapPin,
  Truck,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Printer,
  MessageSquare,
  Copy,
  Check
} from 'lucide-react';
import { useQuote } from '../context/QuoteContext';
import { printQuote } from '../utils/printQuote';
import { BUSINESS, buildSmsHref, buildMailtoHref } from '../constants/business';
import {
  createQuoteId,
  formatPhoneInput,
  formatQuoteSummaryText,
  submitToQuoteApi
} from '../utils/quoteHelpers';

export default function QuoteDrawer() {
  const {
    items,
    removeItem,
    updateQty,
    clearQuote,
    isDrawerOpen,
    setIsDrawerOpen,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    rentalDays,
    fulfillment,
    setFulfillment,
    subtotal,
    totalItemCount
  } = useQuote();

  const [step, setStep] = useState('review'); // 'review' | 'details' | 'success'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: 'Wedding',
    venueCity: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [quoteId, setQuoteId] = useState(() => createQuoteId());
  const [emailDelivered, setEmailDelivered] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!isDrawerOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Postel's Law: forgiving and auto-formatting phone input
  const handlePhoneChange = (e) => {
    setFormData(prev => ({ ...prev, phone: formatPhoneInput(e.target.value) }));
  };

  const getSummaryText = (id = quoteId) =>
    formatQuoteSummaryText({
      quoteId: id,
      items,
      startDate,
      endDate,
      rentalDays,
      fulfillment,
      subtotal,
      client: formData
    });

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const activeQuoteId = createQuoteId();
    setQuoteId(activeQuoteId);

    const result = await submitToQuoteApi({
      type: 'quote',
      quoteId: activeQuoteId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      eventType: formData.eventType,
      venueCity: formData.venueCity,
      startDate,
      endDate,
      rentalDays,
      fulfillment,
      subtotal,
      notes: formData.notes,
      items: items.map(i => ({
        id: i.id,
        name: i.name,
        category: i.category,
        price: i.price,
        quantity: i.quantity
      }))
    });

    setEmailDelivered(Boolean(result?.delivered));
    setSubmitting(false);
    setStep('success');
  };

  const generateMailto = () => {
    const subject = `Rental Quote Request (${quoteId}) - ${formData.name || 'Superior Sounds Client'}`;
    return buildMailtoHref(subject, getSummaryText());
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(getSummaryText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm flex justify-end">
      <div
        className="w-full max-w-xl bg-[#090e1a] border-l border-slate-800 h-full flex flex-col shadow-2xl animate-slideLeft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-800/90 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-950 flex items-center justify-center border border-cyan-800/60">
              <ShoppingBag className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-display font-black text-lg text-white">
                Event Rental Quote Bag
              </h3>
              <p className="text-xs text-slate-400">
                {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} • {rentalDays} {rentalDays === 1 ? 'day' : 'days'} duration
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors tap-squash"
            aria-label="Close quote drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Miller's Law: 3-Chunk Progress Bar */}
        {items.length > 0 && (
          <div className="px-6 py-2.5 bg-slate-950 border-b border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-1.5">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === 'review' ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
              }`}>
                1
              </span>
              <span className={step === 'review' ? 'text-white font-bold' : 'text-slate-400'}>
                Gear & Dates
              </span>
            </div>
            <span className="text-slate-600">→</span>
            <div className="flex items-center space-x-1.5">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === 'details' ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
              }`}>
                2
              </span>
              <span className={step === 'details' ? 'text-white font-bold' : 'text-slate-400'}>
                Event Logistics
              </span>
            </div>
            <span className="text-slate-600">→</span>
            <div className="flex items-center space-x-1.5">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === 'success' ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
              }`}>
                3
              </span>
              <span className={step === 'success' ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                Verified Quote
              </span>
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-900 flex items-center justify-center border border-slate-800">
                <ShoppingBag className="w-8 h-8 text-slate-600" />
              </div>
              <h4 className="text-white font-bold text-lg">Your quote bag is empty</h4>
              <p className="text-sm text-slate-400 max-w-xs mx-auto">
                Explore our 47 pro-audio, lighting, and DJ items and add gear to build your instant custom quote.
              </p>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20"
              >
                <span>Browse Rental Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : step === 'review' ? (
            <>
              {/* Step 1: Rental Dates Selector */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Rental Window & Duration</span>
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {rentalDays} {rentalDays === 1 ? 'Day Rental' : 'Days Rental'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Pickup / Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Return / End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Fulfillment Choice */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Fulfillment Method
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      fulfillment === 'pickup'
                        ? 'border-cyan-400 bg-cyan-950/40 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Warehouse Pickup</span>
                    </div>
                    <p className="text-[10px] text-slate-400">91 College Ave, Poughkeepsie (Free)</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      fulfillment === 'delivery'
                        ? 'border-cyan-400 bg-cyan-950/40 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <Truck className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Delivery & Setup</span>
                    </div>
                    <p className="text-[10px] text-slate-400">On-site across Hudson Valley</p>
                  </button>
                </div>
              </div>

              {/* Step 3: Equipment Items List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
                  <span>Selected Equipment</span>
                  <button
                    onClick={clearQuote}
                    className="text-slate-500 hover:text-red-400 text-xs normal-case flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear all</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-3 group"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-contain bg-slate-950 rounded-lg p-1 border border-slate-800 shrink-0"
                        onError={(e) => {
                          e.target.src = '/images/logo-cyan.png';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">
                          {item.name}
                        </h4>
                        <p className="text-xs text-slate-400">
                          ${item.price}/day • <span className="text-cyan-400 font-semibold">${item.price * item.quantity * rentalDays}</span> ({item.quantity}x for {rentalDays}d)
                        </p>
                      </div>

                      {/* Quantity Modifier */}
                      <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="p-1 text-slate-400 hover:text-white"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-white w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="p-1 text-slate-400 hover:text-white"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : step === 'details' ? (
            /* Step 4: Contact Form */
            <form id="quote-details-form" onSubmit={handleSubmitQuote} className="space-y-4">
              <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/50 text-xs text-cyan-300">
                Enter your event details below to receive your itemized quote and lock in equipment availability.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Dennis Miller"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="dennis@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    placeholder="(845) 555-0199"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Type</label>
                  <select
                    name="eventType"
                    value={formData.eventType}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Wedding">Wedding / Reception</option>
                    <option value="Private Party">Private Party / Celebration</option>
                    <option value="Live Band / Concert">Live Band / Concert</option>
                    <option value="Corporate Event">Corporate Event / Summit</option>
                    <option value="College Block Party">College / Campus Event</option>
                    <option value="Equipment Rental Only">Equipment Rental Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Venue or Town / City *</label>
                  <input
                    type="text"
                    required
                    name="venueCity"
                    value={formData.venueCity}
                    onChange={handleInputChange}
                    placeholder="e.g. Rhinebeck, Basilica Hudson..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Special Notes / Audio Needs</label>
                <textarea
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Need outdoor ceremony microphones, specific DJ hookups, or setup assistance?"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400 resize-none"
                ></textarea>
              </div>

              {/* Order Summary Recap */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-1">
                <div className="flex justify-between font-bold text-white">
                  <span>Estimated Gear Total ({rentalDays} {rentalDays === 1 ? 'day' : 'days'}):</span>
                  <span className="text-cyan-400">${subtotal}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Fulfillment:</span>
                  <span>{fulfillment === 'pickup' ? 'Poughkeepsie Warehouse' : 'Hudson Valley Delivery'}</span>
                </div>
              </div>
            </form>
          ) : (
            /* Step 5: Quote Ready / Delivery Confirmation */
            <div className="py-6 text-center space-y-5 animate-fadeIn">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
              </div>
              <div>
                <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 mb-2">
                  Quote Ref: {quoteId}
                </span>
                <h3 className="text-2xl font-display font-black text-white">
                  {emailDelivered ? 'Quote Sent to Superior Sounds!' : 'Official Quote Ready!'}
                </h3>
                <p className="text-sm text-slate-300 mt-2 max-w-sm mx-auto">
                  {emailDelivered ? (
                    <>
                      Thank you, <span className="text-white font-semibold">{formData.name}</span>! Your itemized request for <span className="text-cyan-400 font-semibold">{startDate}</span> was emailed directly to our team.
                    </>
                  ) : (
                    <>
                      Your estimate for <span className="text-cyan-400 font-semibold">{startDate}</span> is locked in below. Download the PDF or tap Text / Email to send it straight to us.
                    </>
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-left text-xs space-y-2">
                <div className="font-bold text-slate-300 border-b border-slate-800 pb-1">
                  Request Summary:
                </div>
                <p><span className="text-slate-400">Items:</span> {totalItemCount} items selected</p>
                <p><span className="text-slate-400">Duration:</span> {startDate} to {endDate} ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})</p>
                <p><span className="text-slate-400">Fulfillment:</span> {fulfillment === 'pickup' ? 'Warehouse Pickup (Poughkeepsie)' : 'Delivery & Setup'}</p>
                <p className="text-sm font-bold text-white pt-1">Estimated Total: <span className="text-cyan-400">${subtotal}</span></p>
              </div>

              {/* Fast-track confirmation actions */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => printQuote({ quoteId, items, startDate, endDate, rentalDays, fulfillment, subtotal, client: formData })}
                  className="w-full inline-flex items-center justify-center space-x-2 py-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 font-bold text-sm border border-cyan-500/50 shadow-lg shadow-cyan-950/50 transition-all tap-squash"
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span>Download / Print Official PDF Quote</span>
                </button>

                <a
                  href={buildSmsHref(getSummaryText())}
                  className="w-full inline-flex items-center justify-center space-x-2 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/20 transition-all tap-squash"
                >
                  <MessageSquare className="w-4 h-4 stroke-[2.5]" />
                  <span>Text Quote to {BUSINESS.phoneDisplay}</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={BUSINESS.phoneHref}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all tap-squash"
                  >
                    <Phone className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Call {BUSINESS.phoneDisplay}</span>
                  </a>

                  <a
                    href={generateMailto()}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all tap-squash"
                  >
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Email Copy</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full inline-flex items-center justify-center space-x-1.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-medium border border-slate-800 transition-all tap-squash"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-semibold">Quote Summary Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Itemized Quote Text</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => {
                    clearQuote();
                    setStep('review');
                    setIsDrawerOpen(false);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-300 underline"
                >
                  Close & Start a New Quote
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        {items.length > 0 && step !== 'success' && (
          <div className="p-6 border-t border-slate-800 bg-slate-900/90 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Estimated Gear Subtotal</p>
                <p className="text-2xl font-display font-black text-white">
                  ${subtotal}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-cyan-400 font-semibold">{totalItemCount} items</p>
                <p className="text-[11px] text-slate-400">{rentalDays} {rentalDays === 1 ? 'day rental' : 'days rental'}</p>
              </div>
            </div>

            {step === 'review' ? (
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => printQuote({ quoteId, items, startDate, endDate, rentalDays, fulfillment, subtotal, client: formData })}
                  className="px-3.5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-bold flex items-center justify-center space-x-1.5 transition-all"
                  title="Print or save as branded PDF"
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span className="hidden sm:inline">PDF Quote</span>
                </button>
                <button
                  onClick={() => setStep('details')}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-black text-sm flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
                >
                  <span>Continue to Event Details</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="quote-details-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-black text-sm flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all disabled:opacity-50"
                >
                  {submitting ? (
                    <span>Submitting Quote Request...</span>
                  ) : (
                    <>
                      <span>Submit Quote Request</span>
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
