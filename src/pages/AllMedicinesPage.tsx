import React, { useEffect, useState, useMemo } from 'react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';
import { api, mapProduct, CatalogueFacets } from '../lib/api';

export const AllMedicinesPage: React.FC = () => {
  const { products, addToCart, navigateTo, pageParams, toggleWishlist, isWishlisted, activePincode } = useApp();

  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState(pageParams?.query || '');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('prescribed');

  // Filter states
  const [rxFilter, setRxFilter] = useState<'all' | 'rx' | 'otc'>('all');
  const [selectedDosageForms, setSelectedDosageForms] = useState<string[]>([]);
  const [selectedTherapeutics, setSelectedTherapeutics] = useState<string[]>(
    pageParams?.category ? [pageParams.category] : []
  );
  const [selectedManufacturer, setSelectedManufacturer] = useState<string[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<string>('');
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [catalogueItems, setCatalogueItems] = useState<typeof products>([]);
  const [catalogueTotal, setCatalogueTotal] = useState(0);
  const [catalogueTotalPages, setCatalogueTotalPages] = useState(1);
  const [catalogueFacets, setCatalogueFacets] = useState<CatalogueFacets>({});
  const [catalogueLoaded, setCatalogueLoaded] = useState(false);
  const [catalogueLoading, setCatalogueLoading] = useState(false);

  // Toggle helpers
  const toggleDosageForm = (form: string) => {
    setSelectedDosageForms(prev =>
      prev.includes(form) ? prev.filter(f => f !== form) : [...prev, form]
    );
  };

  const toggleTherapeutic = (cat: string) => {
    setSelectedTherapeutics(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleManufacturer = (m: string) => {
    setSelectedManufacturer(prev =>
      prev.includes(m) ? prev.filter(item => item !== m) : [...prev, m]
    );
  };

  const toggleAttribute = (name: string, value: string) => {
    setSelectedAttributes((previous) => {
      const values = previous[name] || [];
      const nextValues = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
      const next = { ...previous };
      if (nextValues.length) next[name] = nextValues;
      else delete next[name];
      return next;
    });
  };

  const clearAllFilters = () => {
    setInternalSearch('');
    setRxFilter('all');
    setSelectedDosageForms([]);
    setSelectedTherapeutics([]);
    setSelectedManufacturer([]);
    setSelectedSchedule('');
    setSelectedAttributes({});
    setCurrentPage(1);
  };

  const localFilteredProducts = useMemo(() => {
    let result = [...products];

    if (internalSearch.trim()) {
      const q = internalSearch.toLowerCase();
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.saltComposition.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.manufacturer.toLowerCase().includes(q)
      );
    }

    if (rxFilter === 'rx') {
      result = result.filter(p => p.isRxRequired);
    } else if (rxFilter === 'otc') {
      result = result.filter(p => !p.isRxRequired);
    }

    if (selectedDosageForms.length > 0) {
      result = result.filter(p => selectedDosageForms.includes(p.dosageForm));
    }

    if (selectedTherapeutics.length > 0) {
      result = result.filter(p =>
        selectedTherapeutics.some(
          t => p.category.toLowerCase().includes(t.toLowerCase()) || p.subcategory.toLowerCase().includes(t.toLowerCase())
        )
      );
    }

    if (selectedManufacturer.length > 0) {
      result = result.filter(p =>
        selectedManufacturer.some(m => p.manufacturer.toLowerCase().includes(m.toLowerCase()) || p.brand.toLowerCase().includes(m.toLowerCase()))
      );
    }

    if (selectedSchedule) {
      result = result.filter(p => p.scheduleType === selectedSchedule);
    }

    // Sorting
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      result.sort((a, b) => b.discountPercent - a.discountPercent);
    } else if (sortBy === 'prescribed') {
      result.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return result;
  }, [
    products,
    internalSearch,
    rxFilter,
    selectedDosageForms,
    selectedTherapeutics,
    selectedManufacturer,
    selectedSchedule,
    sortBy
  ]);

  const itemsPerPage = 9;
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (internalSearch.trim()) params.set('search', internalSearch.trim());
    const categoryFilter = pageParams?.category;
    if (categoryFilter) params.set('category', categoryFilter);
    if (selectedDosageForms.length) params.set('dosageForm', selectedDosageForms.join(','));
    if (selectedManufacturer.length) params.set('manufacturer', selectedManufacturer.join(','));
    if (selectedSchedule) params.set('scheduleClass', selectedSchedule);
    const attributeQuery = Object.entries(selectedAttributes).flatMap(([name, values]) => values.map((value) => `${name}:${value}`)).join(',');
    if (attributeQuery) params.set('attributes', attributeQuery);
    if (rxFilter !== 'all') params.set('requiresPrescription', rxFilter === 'rx' ? 'true' : 'false');
    const sortMap: Record<string, string> = {
      'price-low': 'sellingPrice:asc',
      'price-high': 'sellingPrice:desc',
      discount: 'sellingPrice:asc',
      prescribed: 'averageRating:desc',
    };
    const [sortByValue, sortOrder] = (sortMap[sortBy] || 'createdAt:desc').split(':');
    params.set('sortBy', sortByValue);
    params.set('sortOrder', sortOrder);
    params.set('page', String(currentPage));
    params.set('limit', String(itemsPerPage));
    setCatalogueLoading(true);
    void api.catalogue(params.toString()).then((result) => {
      if (controller.signal.aborted) return;
      setCatalogueItems(result.items.map(mapProduct));
      setCatalogueTotal(result.meta?.total || 0);
      setCatalogueTotalPages(result.meta?.totalPages || 1);
      setCatalogueFacets(result.facets || {});
      setCatalogueLoaded(true);
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogueLoaded(false);
    }).finally(() => {
      if (!controller.signal.aborted) setCatalogueLoading(false);
    });
    return () => controller.abort();
  }, [internalSearch, pageParams?.category, selectedTherapeutics, rxFilter, selectedDosageForms, selectedManufacturer, selectedSchedule, selectedAttributes, sortBy, currentPage]);

  const filteredProducts = catalogueLoaded ? catalogueItems : localFilteredProducts;
  const totalPages = catalogueLoaded ? catalogueTotalPages : Math.max(1, Math.ceil(localFilteredProducts.length / itemsPerPage));
  const currentItems = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Sub-Header Status Strip & Breadcrumbs */}
      <section className="w-full bg-surface-container-low px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs font-body-sm text-on-surface-variant flex-wrap text-[13px]">
            <button
              onClick={() => navigateTo('home')}
              className="hover:text-primary transition-colors flex items-center gap-1 font-semibold"
            >
              <span className="material-symbols-outlined text-[16px]">home</span>
              <span>Home</span>
            </button>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="hover:text-primary transition-colors">Prescription Medicines</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="font-label-sm text-on-surface font-bold">All Medicines &amp; Therapeutic Formulations</span>
          </nav>

          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest text-primary font-label-sm rounded-full shadow-sm text-body-sm text-[12px] font-bold">
              <span className="material-symbols-outlined text-primary text-[16px]">verified</span>
              100% Genuine Certified
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest text-secondary font-label-sm rounded-full shadow-sm text-body-sm text-[12px] font-bold">
              <span className="material-symbols-outlined text-primary text-[16px]">electric_bolt</span>
              Express 2-Hr Delivery Available
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest text-on-surface-variant font-label-sm rounded-full shadow-sm text-body-sm text-[12px] hidden sm:inline-flex">
              <span className="material-symbols-outlined text-primary text-[16px]">format_image_left</span>
              CDSCO &amp; WHO-GMP Compliant
            </span>
          </div>
        </div>
      </section>

      {/* Main Catalog Header & Controls Bar */}
      <section className="w-full bg-surface-container-lowest px-4 sm:px-6 py-5 shadow-sm border-b border-outline-variant/30">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight font-bold">
                  All Medicines &amp; Therapeutic Formulations
                </h1>
                <span className="font-label-sm text-label-sm text-primary bg-primary-fixed/40 px-2.5 py-0.5 rounded-full font-bold">
                  {catalogueLoaded ? catalogueTotal : filteredProducts.length} verified products
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Dispensed by licensed registered pharmacists adhering to Schedule H / H1 drug mandates
              </p>
            </div>

            {/* Sort & View Controls */}
            <div className="flex items-center gap-3 self-end lg:self-auto flex-wrap">
              <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded-xl">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="bg-transparent font-label-md text-label-md text-on-surface font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="prescribed">Doctor's Most Prescribed</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Discount Percentage</option>
                </select>
              </div>

              {/* View Mode Toggles */}
              <div className="flex items-center bg-surface-container-low p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-surface-container-lowest text-primary shadow-sm font-bold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                  title="Grid View"
                >
                  <span className="material-symbols-outlined text-[20px] block">grid_view</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-surface-container-lowest text-primary shadow-sm font-bold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                  title="List View"
                >
                  <span className="material-symbols-outlined text-[20px] block">view_list</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Filters Pill Row */}
          {(internalSearch || rxFilter !== 'all' || selectedDosageForms.length > 0 || selectedTherapeutics.length > 0 || selectedSchedule) && (
            <div className="flex items-center gap-2 flex-wrap pt-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant mr-1 font-bold">Active Filters:</span>

              {internalSearch && (
                <button
                  onClick={() => setInternalSearch('')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container text-on-surface font-label-sm text-[12px] rounded-full hover:bg-surface-container-high transition-colors group"
                >
                  <span>Search: "{internalSearch}"</span>
                  <span className="material-symbols-outlined text-[14px] text-outline group-hover:text-error">close</span>
                </button>
              )}

              {rxFilter !== 'all' && (
                <button
                  onClick={() => setRxFilter('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container text-on-surface font-label-sm text-[12px] rounded-full hover:bg-surface-container-high transition-colors group"
                >
                  <span>{rxFilter === 'rx' ? 'Prescription Required (Rx)' : 'Over The Counter (OTC)'}</span>
                  <span className="material-symbols-outlined text-[14px] text-outline group-hover:text-error">close</span>
                </button>
              )}

              {selectedDosageForms.map(form => (
                <button
                  key={form}
                  onClick={() => toggleDosageForm(form)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container text-on-surface font-label-sm text-[12px] rounded-full hover:bg-surface-container-high transition-colors group"
                >
                  <span>Form: {form}</span>
                  <span className="material-symbols-outlined text-[14px] text-outline group-hover:text-error">close</span>
                </button>
              ))}

              {selectedSchedule && (
                <button
                  onClick={() => setSelectedSchedule('')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container text-on-surface font-label-sm text-[12px] rounded-full hover:bg-surface-container-high transition-colors group"
                >
                  <span>Schedule: {selectedSchedule}</span>
                  <span className="material-symbols-outlined text-[14px] text-outline group-hover:text-error">close</span>
                </button>
              )}

              <button
                type="button"
                onClick={clearAllFilters}
                className="font-label-sm text-[12px] text-primary hover:underline ml-2 transition-colors font-bold"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Core Catalog Section (Faceted Sidebar + Product Grid) */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Faceted Filter Sidebar (3 cols on desktop) */}
          <aside className="lg:col-span-3 flex flex-col gap-5 lg:sticky lg:top-36">
            {/* Search Within Results */}
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
              <label className="block font-label-sm text-label-sm text-on-surface font-bold mb-2">
                Search Within Results
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={internalSearch}
                  onChange={e => {
                    setInternalSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search salt, brand, formula..."
                  className="w-full bg-surface-container-low px-3 py-2 pl-9 rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-outline"
                />
                <span className="material-symbols-outlined text-outline text-[18px] absolute left-2.5 top-2.5">
                  filter_alt
                </span>
              </div>
            </div>

            {/* Prescription Upload Callout Bento Card */}
            <div className="bg-gradient-to-br from-primary-container to-primary text-on-primary p-5 rounded-xl shadow-md relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-primary-fixed text-[22px]">receipt_long</span>
                <span className="font-label-md text-label-md font-bold text-surface-container-lowest">
                  Have a Prescription?
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-primary-container leading-relaxed mb-4 text-[13px]">
                Upload doctor's prescription. Our AI &amp; licensed pharmacist will auto-add verified medicines to your cart within 2 minutes.
              </p>
              <button
                type="button"
                onClick={() => setIsRxModalOpen(true)}
                className="w-full py-2.5 px-4 bg-surface-container-lowest text-primary font-label-md text-label-md rounded-lg font-bold hover:bg-surface-container-low transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                <span>Upload Rx Now</span>
              </button>
            </div>

            {/* Facet 1: Prescription Type */}
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                <span className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wide text-[12px]">
                  Prescription Type
                </span>
                <span className="material-symbols-outlined text-outline text-[18px]">expand_less</span>
              </div>
              <div className="space-y-2.5 pt-3">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="flex items-center gap-2.5 font-body-sm text-body-sm text-on-surface group-hover:text-primary">
                    <input
                      type="radio"
                      name="rxFilter"
                      checked={rxFilter === 'all'}
                      onChange={() => setRxFilter('all')}
                      className="accent-primary cursor-pointer"
                    />
                    <span>All Products</span>
                  </span>
                  <span className="text-[11px] text-outline font-mono">1,248</span>
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="flex items-center gap-2.5 font-body-sm text-body-sm text-on-surface group-hover:text-primary">
                    <input
                      type="radio"
                      name="rxFilter"
                      checked={rxFilter === 'rx'}
                      onChange={() => setRxFilter('rx')}
                      className="accent-primary cursor-pointer"
                    />
                    <span>Prescription Required (Rx)</span>
                  </span>
                  <span className="text-[11px] text-outline font-mono">820</span>
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="flex items-center gap-2.5 font-body-sm text-body-sm text-on-surface group-hover:text-primary">
                    <input
                      type="radio"
                      name="rxFilter"
                      checked={rxFilter === 'otc'}
                      onChange={() => setRxFilter('otc')}
                      className="accent-primary cursor-pointer"
                    />
                    <span>Over The Counter (OTC)</span>
                  </span>
                  <span className="text-[11px] text-outline font-mono">428</span>
                </label>
              </div>
            </div>

            {/* Facet 2: Dosage Form */}
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                <span className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wide text-[12px]">
                  Dosage Form
                </span>
                <span className="material-symbols-outlined text-outline text-[18px]">expand_less</span>
              </div>
              <div className="space-y-2.5 pt-3">
                {(catalogueFacets.dosageForms?.length ? catalogueFacets.dosageForms : ['Tablets', 'Capsules', 'Syrups', 'Inhalers', 'Device', 'Gel'].map(value => ({ value, label: value, count: 0 }))).map(facet => {
                  const form = facet.value;
                  return (
                  <label key={form} className="flex items-center justify-between cursor-pointer group">
                    <span className="flex items-center gap-2.5 font-body-sm text-body-sm text-on-surface group-hover:text-primary">
                      <input
                        type="checkbox"
                        checked={selectedDosageForms.includes(form)}
                        onChange={() => toggleDosageForm(form)}
                        className="accent-primary cursor-pointer rounded"
                      />
                      <span>{form}</span>
                    </span>
                    <span className="text-[11px] text-outline font-mono">{facet.count || '—'}</span>
                  </label>
                  );
                })}
              </div>
            </div>

            {Object.entries(catalogueFacets.attributes || {}).map(([name, values]) => (
              <div key={name} className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
                <span className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wide block mb-3 text-[12px]">
                  {name}
                </span>
                <div className="space-y-2">
                  {values.slice(0, 12).map((facet) => (
                    <label key={facet.value} className="flex items-center justify-between cursor-pointer group text-[13px]">
                      <span className="flex items-center gap-2 text-on-surface group-hover:text-primary">
                        <input
                          type="checkbox"
                          checked={(selectedAttributes[name] || []).includes(facet.value)}
                          onChange={() => toggleAttribute(name, facet.value)}
                          className="accent-primary rounded"
                        />
                        <span>{facet.label}</span>
                      </span>
                      <span className="text-[11px] text-outline font-mono">{facet.count}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            {/* Facet 3: Drug Schedule */}
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
              <span className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wide block mb-3 text-[12px]">
                Drug Schedule
              </span>
              <div className="flex flex-wrap gap-2">
                {(catalogueFacets.schedules?.length ? catalogueFacets.schedules : ['H', 'H1', 'OTC'].map(value => ({ value, label: value, count: 0 }))).map(facet => {
                  const sched = facet.value;
                  return (
                  <button
                    key={sched}
                    type="button"
                    onClick={() => setSelectedSchedule(prev => (prev === sched ? '' : sched))}
                    className={`px-3 py-1 rounded-lg font-label-sm text-[12px] transition-colors font-bold ${
                      selectedSchedule === sched
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    Schedule {sched} {facet.count ? `(${facet.count})` : ''}
                  </button>
                  );
                })}
              </div>
            </div>

            {/* Facet 4: Top Manufacturers */}
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30">
              <span className="font-label-md text-label-md font-bold text-on-surface uppercase tracking-wide block mb-3 text-[12px]">
                Top Manufacturers
              </span>
              <div className="space-y-2">
                {(catalogueFacets.manufacturers?.length ? catalogueFacets.manufacturers : ['GlaxoSmithKline', 'Sun Pharma', 'Cipla', 'Alkem', 'Mankind', 'Torrent'].map(value => ({ value, label: value, count: 0 }))).map(facet => {
                  const m = facet.value;
                  return (
                  <label key={m} className="flex items-center justify-between cursor-pointer group text-[13px]">
                    <span className="flex items-center gap-2 text-on-surface group-hover:text-primary">
                      <input
                        type="checkbox"
                        checked={selectedManufacturer.includes(m)}
                        onChange={() => toggleManufacturer(m)}
                        className="accent-primary rounded"
                      />
                      <span>{facet.label}</span>
                    </span>
                    {facet.count ? <span className="text-[11px] text-outline font-mono">{facet.count}</span> : null}
                  </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Product Grid Container (9 cols on desktop) */}
          <main className="lg:col-span-9 flex flex-col gap-6">
            {/* Top Announcement Bar within Listing */}
            <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex items-center justify-between flex-wrap gap-3 border border-outline-variant/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">local_shipping</span>
                <span className="font-body-sm text-body-sm text-on-surface">
                  {activePincode ? <>Delivering to <strong className="font-label-sm text-primary font-bold">{activePincode}</strong>. Delivery availability is checked at checkout.</> : 'Add a delivery pincode to see availability and delivery options.'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-sm text-label-sm text-on-surface-variant text-[11px]">
                  Dispensary inventory updated 4 mins ago
                </span>
              </div>
            </div>

            {/* Products Grid / List */}
            {currentItems.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-12 text-center shadow-sm">
                <span className="material-symbols-outlined text-primary text-[48px] mb-3">search_off</span>
                <h3 className="font-headline-sm text-on-surface font-bold text-[18px]">No matching medicines found</h3>
                <p className="text-body-sm text-on-surface-variant max-w-md mx-auto mt-1 mb-4">
                  Try adjusting your search keywords, clear specific dosage form filters, or upload your prescription directly.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="bg-primary text-on-primary font-label-md px-5 py-2 rounded-xl font-bold"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4' : 'flex flex-col gap-4'}>
                {currentItems.map(item => {
                  const wish = isWishlisted(item.id);
                  if (viewMode === 'list') {
                    return (
                      <article
                        key={item.id}
                        className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-stretch border border-outline-variant/30 group"
                      >
                        <div
                          onClick={() => navigateTo('product-detail', { slug: item.slug })}
                          className="w-full sm:w-44 aspect-square sm:aspect-auto bg-gradient-to-b from-surface-container-low to-surface-container-lowest/80 overflow-hidden relative flex items-center justify-center p-2 cursor-pointer shrink-0"
                        >
                          <span className="absolute top-2 left-2 px-2 py-0.5 bg-error text-on-error font-badge-xs text-[10px] font-bold rounded z-10">
                            {item.discountPercent}% OFF
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(item);
                            }}
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center transition-all z-10 active:scale-90 ${
                              wish ? 'text-red-500 shadow-sm' : 'text-on-surface-variant hover:text-red-500'
                            }`}
                            title={wish ? 'Liked! In Wishlist' : 'Add to Wishlist'}
                          >
                            <span
                              className={`material-symbols-outlined text-[16px] transition-colors ${
                                wish ? 'text-red-500' : ''
                              }`}
                              style={{ fontVariationSettings: wish ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              {wish ? 'favorite' : 'favorite_border'}
                            </span>
                          </button>
                          <img
                            src={item.primaryImage}
                            alt={item.name}
                            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300 drop-shadow-sm p-1"
                          />
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[11px] text-on-surface-variant font-medium truncate">
                                {item.manufacturer}
                              </span>
                              {item.isRxRequired ? (
                                <span className="px-2 py-0.5 bg-tertiary-fixed text-tertiary text-[10px] font-bold rounded">
                                  Rx Required
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-surface-container text-primary text-[10px] font-bold rounded">
                                  OTC
                                </span>
                              )}
                            </div>
                            <h2
                              onClick={() => navigateTo('product-detail', { slug: item.slug })}
                              className="text-base font-bold text-on-surface group-hover:text-primary transition-colors cursor-pointer"
                            >
                              {item.name}
                            </h2>
                            <p className="text-xs text-primary font-medium mt-0.5">
                              {item.saltComposition}
                            </p>
                            <p className="text-xs text-outline mt-0.5">
                              {item.packSize}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-outline-variant/20">
                            <div className="flex items-baseline gap-2">
                              <span className="text-lg font-bold text-on-surface">
                                ₹{item.price.toFixed(2)}
                              </span>
                              <span className="text-xs text-outline line-through">
                                ₹{item.mrp.toFixed(2)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(item, 1)}
                              className="py-2 px-4 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                            >
                              <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                              <span>Add to Cart</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={item.id}
                      className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group border border-outline-variant/30"
                    >
                      <div className="flex flex-col">
                        <div
                          onClick={() => navigateTo('product-detail', { slug: item.slug })}
                          className="w-full aspect-square bg-gradient-to-b from-surface-container-low to-surface-container-lowest/80 overflow-hidden relative flex items-center justify-center p-2 cursor-pointer"
                        >
                          <span className="absolute top-2 left-2 px-2 py-0.5 bg-error text-on-error font-badge-xs text-[10px] font-bold rounded-md z-10 shadow-sm">
                            {item.discountPercent}% OFF
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(item);
                            }}
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center transition-all z-10 active:scale-90 ${
                              wish ? 'text-red-500 shadow-sm' : 'text-on-surface-variant hover:text-red-500'
                            }`}
                            title={wish ? 'Liked! In Wishlist' : 'Add to Wishlist'}
                          >
                            <span
                              className={`material-symbols-outlined text-[16px] transition-colors ${
                                wish ? 'text-red-500' : ''
                              }`}
                              style={{ fontVariationSettings: wish ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              {wish ? 'favorite' : 'favorite_border'}
                            </span>
                          </button>
                          {item.isRxRequired ? (
                            <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-tertiary-fixed text-tertiary text-[9px] font-bold rounded z-10 shadow-sm">
                              Rx Required
                            </span>
                          ) : (
                            <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-surface-container text-primary text-[9px] font-bold rounded z-10 shadow-sm">
                              OTC
                            </span>
                          )}
                          <img
                            src={item.primaryImage}
                            alt={item.name}
                            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300 drop-shadow-sm p-1"
                          />
                        </div>

                        <div className="p-3 pb-0">
                          <span className="text-[10px] text-on-surface-variant font-medium block truncate">
                            {item.manufacturer}
                          </span>
                          <h2
                            onClick={() => navigateTo('product-detail', { slug: item.slug })}
                            className="text-[12px] sm:text-[14px] font-bold text-on-surface mt-0.5 group-hover:text-primary transition-colors line-clamp-1 cursor-pointer"
                            title={item.name}
                          >
                            {item.name}
                          </h2>
                          <p className="text-[10px] sm:text-[11px] text-primary font-medium mt-0.5 truncate">
                            {item.saltComposition}
                          </p>
                          <p className="text-[10px] text-outline mt-0.5">
                            {item.packSize}
                          </p>

                          {item.substitutes && item.substitutes.length > 0 && (
                            <div className="mt-2 py-1 px-1.5 bg-surface-container-low rounded-lg flex items-center justify-between text-[10px]">
                              <span className="text-on-surface-variant flex items-center gap-0.5 truncate">
                                <span className="material-symbols-outlined text-[13px] text-primary">published_with_changes</span>
                                {item.substitutes.length} Generics
                              </span>
                              <span className="text-primary font-bold shrink-0">
                                Save {item.substitutes[0].savePercent}%
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-3 pt-2 flex flex-col gap-2">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-sm sm:text-base font-bold text-on-surface">
                              ₹{item.price.toFixed(2)}
                            </span>
                            <span className="text-[11px] text-outline line-through">
                              ₹{item.mrp.toFixed(2)}
                            </span>
                          </div>
                          <span className="text-[10px] text-primary font-bold">
                            {item.inStock ? 'In Stock' : 'Out'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart(item, 1)}
                          className="w-full py-2 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 shadow-sm active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Mid-Grid Generic Molecule Substitute Finder Banner */}
            <section className="w-full bg-gradient-to-r from-surface-container-high via-surface-container to-surface-container-low rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md">
                    <span className="material-symbols-outlined text-[28px]">biotech</span>
                  </div>
                  <div>
                    <span className="bg-primary/10 text-primary font-label-sm text-body-sm uppercase tracking-wider px-2 py-0.5 rounded font-bold text-[11px]">
                      Healthy Ghar Generic API Engine
                    </span>
                    <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1">
                      Generic Molecule Substitute Finder
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mt-1 text-[13px]">
                      Save up to 70% on chronic hypertension, diabetes, and cardiovascular prescriptions with identical CDSCO-approved Active Pharmaceutical Ingredients (APIs).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('product-detail', { slug: 'augmentin-625-duo-tablet' })}
                  className="px-5 py-3 bg-primary text-on-primary font-label-md text-label-md font-bold rounded-xl hover:bg-primary-container transition-colors shadow-sm flex items-center gap-2 shrink-0"
                >
                  <span>Compare Formulations</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </section>

            {/* Pagination Controls */}
            <div className="w-full bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 border border-outline-variant/30">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Showing <strong className="text-on-surface font-semibold">{filteredProducts.length ? ((currentPage - 1) * itemsPerPage + 1) : 0} - {Math.min(catalogueLoaded ? catalogueTotal : filteredProducts.length, currentPage * itemsPerPage)}</strong> of {catalogueLoaded ? catalogueTotal : filteredProducts.length} verified products (Page {currentPage} of {totalPages})
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-9 h-9 rounded-lg font-label-sm text-body-sm font-bold transition-all ${
                      currentPage === i + 1
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Clinical Advisory & Legal Notice Box (Schedule H Guidelines) */}
      <section className="w-full bg-surface-container-low py-10 px-4 sm:px-6 mt-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex gap-3.5 border border-outline-variant/20">
            <div className="w-10 h-10 rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">gavel</span>
            </div>
            <div>
              <h4 className="font-title-md text-title-md font-bold text-on-surface">Schedule H &amp; H1 Regulatory Policy</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed text-[13px]">
                As per Drugs and Cosmetics Act &amp; CDSCO, Schedule H/H1 medications will only be dispensed against a valid prescription issued by a Registered Medical Practitioner (RMP) within the last 6 months.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex gap-3.5 border border-outline-variant/20">
            <div className="w-10 h-10 rounded-lg bg-surface-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">health_and_safety</span>
            </div>
            <div>
              <h4 className="font-title-md text-title-md font-bold text-on-surface">Registered Pharmacist Verification</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed text-[13px]">
                Every order is systematically audited by in-house licensed pharmacists. In case of dosage conflicts, our medical team conducts a telephonic doctor-patient consultation verification.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex gap-3.5 border border-outline-variant/20">
            <div className="w-10 h-10 rounded-lg bg-surface-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">thermostat</span>
            </div>
            <div>
              <h4 className="font-title-md text-title-md font-bold text-on-surface">Cold-Chain Preservation</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed text-[13px]">
                Insulins, biologics, and specialized inhalers are stored and dispatched in insulated cold-gel containers maintaining 2°C - 8°C temperature standards verified by data-loggers upon delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
