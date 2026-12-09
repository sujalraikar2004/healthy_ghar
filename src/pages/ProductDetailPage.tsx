import React, { useEffect, useState, useRef } from 'react';
import { api, mapProduct } from '../lib/api';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';
import { ProductVariant } from '../types';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    pageParams,
    addToCart,
    toggleWishlist,
    isWishlisted,
    navigateTo,
    showToast,
    activePincode
  } = useApp();

  const productSlug = pageParams?.slug;
  const [loadedProduct, setLoadedProduct] = useState<ReturnType<typeof mapProduct> | undefined>();
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoadedProduct(undefined);
    if (!productSlug) return () => { active = false; };
    void api.product(productSlug).then((remoteProduct) => {
      if (active) setLoadedProduct(mapProduct(remoteProduct));
    }).catch(() => {
      // The catalogue cache remains a useful fallback when the detail endpoint is unavailable.
    });
    return () => { active = false; };
  }, [productSlug]);

  const product = loadedProduct || (productSlug ? products.find(p => p.slug === productSlug) : undefined);

  // A product without backend ProductVariant records is sold as its base pack.
  const fallbackVariant: ProductVariant = product ? { id: '', name: product.packSize || 'Standard pack', packSize: product.packSize || '', tabletsCount: 0, mrp: product.mrp, price: product.price, discountPercent: product.discountPercent, sku: '', inStock: product.inStock } : { id: '', name: 'Standard pack', packSize: '', tabletsCount: 0, mrp: 0, price: 0, discountPercent: 0, sku: '', inStock: false };
  const variants = product?.variants?.length ? product.variants : [fallbackVariant];
  const rootVariants = variants.filter((variant) => !variant.parentVariantId || !variants.some((parent) => parent.id === variant.parentVariantId));
  const [selectedRootId, setSelectedRootId] = useState('');

  const descendantsOf = (parentId: string): ProductVariant[] => {
    const children = variants.filter((variant) => variant.parentVariantId === parentId);
    return children.flatMap((child) => [child, ...descendantsOf(child.id)]);
  };
  const groupsForVariant = (variant: ProductVariant): Array<{ name: string; value: string }> => {
    const parent = variant.parentVariantId ? variants.find((candidate) => candidate.id === variant.parentVariantId) : undefined;
    const inherited = parent ? groupsForVariant(parent) : [];
    const merged = new Map(inherited.map((group) => [group.name, group.value]));
    (variant.variantGroups || []).forEach((group) => merged.set(group.name, group.value));
    return [...merged.entries()].map(([name, value]) => ({ name, value }));
  };
  const selectedRoot = rootVariants.find((variant) => variant.id === selectedRootId);
  const selectedBranch = selectedRoot ? [selectedRoot, ...descendantsOf(selectedRoot.id)] : [];
  const rootDimensionNames = Array.from(new Set(rootVariants.flatMap((variant) => (variant.variantGroups || []).map((group) => group.name))));
  const childBranch = selectedRoot ? descendantsOf(selectedRoot.id) : [];
  const childDimensionNames = Array.from(new Set(childBranch.flatMap((variant) => (variant.variantGroups || []).map((group) => group.name))));
  const variantDimensions = [...rootDimensionNames, ...childDimensionNames.filter((name) => !rootDimensionNames.includes(name))]
    .map((name) => {
      const source = rootDimensionNames.includes(name) ? rootVariants : childBranch;
      return { name, options: Array.from(new Set(source.flatMap((variant) => (variant.variantGroups || []).filter((group) => group.name === name).map((group) => group.value)))) };
    });

  useEffect(() => {
    setSelectedRootId('');
    setSelectedOptions({});
    setSelectedPackOption(0);
  // The slug is the stable reset boundary; variants are refreshed by the detail request.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productSlug, loadedProduct]);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedPackOption, setSelectedPackOption] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const [autoRefill, setAutoRefill] = useState(false);
  const [activeTab, setActiveTab] = useState<'uses' | 'mechanism' | 'dosage' | 'sideEffects' | 'safety' | 'storage'>('uses');
  const [expandedFaq, setExpandedFaq] = useState<string | null>('faq1');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 py-20 text-center">
        <h1 className="font-headline-md text-2xl font-bold text-on-surface">Product unavailable</h1>
        <p className="text-on-surface-variant mt-2">This product could not be found in the current catalogue.</p>
        <button type="button" onClick={() => navigateTo('all-medicines')} className="mt-6 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-bold">Browse products</button>
      </div>
    );
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const matchingSelectedVariant = Object.keys(selectedOptions).length
    ? selectedBranch.find((variant) => Object.entries(selectedOptions).every(([name, value]) => groupsForVariant(variant).some((group) => group.name === name && group.value === value)))
    : undefined;
  const currentVariant = matchingSelectedVariant || selectedRoot || fallbackVariant;
  const unitPrice = currentVariant.price;
  const totalPrice = unitPrice * quantity;
  const wish = isWishlisted(product.id);
  const selectVariantOption = (dimension: string, value: string) => {
    if (rootDimensionNames.includes(dimension)) {
      const nextRoot = rootVariants.find((variant) => (variant.variantGroups || []).some((group) => group.name === dimension && group.value === value));
      if (!nextRoot) return;
      setSelectedRootId(nextRoot.id);
      setSelectedOptions(Object.fromEntries((nextRoot.variantGroups || []).map((group) => [group.name, group.value])));
      setSelectedPackOption(variants.findIndex((variant) => variant.id === nextRoot.id));
      setSelectedImageIndex(0);
      return;
    }
    const nextOptions = { ...selectedOptions, [dimension]: value };
    const matchingIndex = selectedBranch.findIndex((variant) => groupsForVariant(variant).some((group) => group.name === dimension && group.value === value) && Object.entries(nextOptions).every(([name, selectedValue]) => groupsForVariant(variant).some((group) => group.name === name && group.value === selectedValue)));
    const fallbackIndex = selectedBranch.findIndex((variant) => groupsForVariant(variant).some((group) => group.name === dimension && group.value === value));
    const nextIndex = matchingIndex >= 0 ? matchingIndex : fallbackIndex;
    if (nextIndex < 0) return;
    const selectedVariant = selectedBranch[nextIndex];
    setSelectedOptions(Object.fromEntries(groupsForVariant(selectedVariant).map((group) => [group.name, group.value])));
    setSelectedPackOption(nextIndex);
    setSelectedImageIndex(0);
  };
  const currentVariantImages = currentVariant.images?.length ? currentVariant.images : product.images;
  const currentDetails = currentVariant.productDetails || {};
  const currentDisplayName = currentDetails.name || product.name;
  const currentManufacturer = currentDetails.manufacturer || product.manufacturer;
  const currentComposition = currentDetails.composition || product.saltComposition;
  const currentDescription = currentDetails.description || currentDetails.shortDescription || product.description;
  const currentIsRxRequired = currentDetails.requiresPrescription ?? product.isRxRequired;
  const currentSchedule = currentDetails.scheduleClass || product.scheduleType;
  const currentStorageInstructions = currentDetails.storageInstructions || product.storageAdvice || 'Store below 25°C in original moisture-barrier blister. Protect from direct heat, sunlight, and moisture.';

  const handleAddToCartClick = () => {
    addToCart(product, quantity, currentVariant, autoRefill);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, currentVariant, autoRefill);
    navigateTo('cart-checkout', { step: 1 });
  };

  const handleSwitchSubstitute = (subName: string, subPrice: number) => {
    const matched = products.find(p => p.name.toLowerCase().includes(subName.toLowerCase()));
    if (matched) {
      navigateTo('product-detail', { slug: matched.slug });
      showToast(`Switched to bio-equivalent generic: ${matched.name}`);
    } else {
      showToast(`Selected ${subName} (₹${subPrice}) - generic bio-match saved!`);
    }
  };

  const addFrequentlyBoughtBundle = () => {
    const itemsToAdd = products.filter((item) => item.id !== product.id && item.inStock).slice(0, 3);
    if (!itemsToAdd.length) {
      showToast('No related in-stock products are available for this bundle.', 'info');
      return;
    }
    [product, ...itemsToAdd].forEach((item) => addToCart(item, 1));
    showToast(`${itemsToAdd.length + 1} catalogue products added to cart.`);
  };

  return (
    <div className="flex flex-col w-full pb-20">
      {/* Breadcrumbs & Compliance Ticker */}
      <div className="w-full bg-surface-container-low py-3 px-4 sm:px-6 border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-sm text-body-sm text-[13px]">
          <nav className="flex items-center flex-wrap gap-2 text-on-surface-variant font-medium">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </button>
            <span className="text-outline">/</span>
            <button onClick={() => navigateTo('all-medicines')} className="hover:text-primary transition-colors">
              Prescription Medicines
            </button>
            <span className="text-outline">/</span>
            <span className="text-on-surface font-bold truncate max-w-[240px] md:max-w-none">
                  {currentDisplayName}
            </span>
          </nav>

          <div className="flex items-center gap-4 text-secondary text-[12px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-primary">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              CDSCO &amp; WHO-GMP Certified
            </span>
            <span className="hidden sm:inline-block text-outline">|</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px]">ac_unit</span>
              {product.coldChain?.tempRange || '15°C - 25°C Temperature Monitored'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Product Hero (2-Column) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Gallery & Packaging Credentials (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-36">
            <div className="relative bg-surface-container-lowest rounded-2xl p-6 shadow-sm overflow-hidden flex flex-col items-center justify-center min-h-[380px] border border-outline-variant/30">
              {/* Badges overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                {currentIsRxRequired && (
                  <span className="bg-error text-on-error font-badge-xs text-[10px] px-2.5 py-1 rounded shadow-sm tracking-wider uppercase font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">warning</span> Schedule {currentSchedule} Rx
                  </span>
                )}
                <span className="bg-primary text-on-primary font-badge-xs text-[10px] px-2.5 py-1 rounded shadow-sm tracking-wider uppercase font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">verified_user</span> 100% Original
                </span>
              </div>

              <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm active:scale-90 ${
                    wish ? 'bg-red-50 text-red-500 ring-1 ring-red-300' : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-red-500'
                  }`}
                  title={wish ? 'Liked! In Wishlist' : 'Add to Wishlist'}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] transition-colors ${
                      wish ? 'text-red-500' : ''
                    }`}
                    style={{ fontVariationSettings: wish ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {wish ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    showToast('Medicine link copied to clipboard!');
                  }}
                  className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant transition-colors shadow-sm"
                  title="Share link"
                >
                  <span className="material-symbols-outlined text-[20px]">share</span>
                </button>
              </div>

              {/* Main Image Stage with Amazon-style Zoom */}
              <div
                ref={imageContainerRef}
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={handleMouseMove}
                className="w-full aspect-square max-h-[370px] flex items-center justify-center p-2 sm:p-4 relative overflow-hidden cursor-crosshair group select-none rounded-xl"
              >
                <img
                  src={currentVariantImages[selectedImageIndex] || currentVariantImages[0] || product.primaryImage}
                  alt={product.name}
                  style={{
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    transform: isZooming ? 'scale(2.4)' : 'scale(1)',
                    transition: isZooming ? 'transform 0.08s ease-out' : 'transform 0.3s ease-out'
                  }}
                  className="w-full h-full object-contain mix-blend-multiply drop-shadow-md pointer-events-none will-change-transform"
                />

                {/* Floating Amazon Lens Indicator & Zoom Badge */}
                {!isZooming ? (
                  <div className="absolute bottom-2 right-2 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-on-surface shadow-sm border border-outline-variant/30 flex items-center gap-1 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-[14px] text-primary">zoom_in</span>
                    <span>Hover to Zoom (2.4x)</span>
                  </div>
                ) : (
                  <div className="absolute top-2 left-2 bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded shadow-sm pointer-events-none uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">search</span>
                    <span>Magnifier Active</span>
                  </div>
                )}
              </div>

              <div className="w-full flex items-center justify-between text-on-surface-variant pt-2 border-t border-outline-variant/20 text-[11px] font-label-sm">
                <span className="flex items-center gap-1 font-semibold text-primary">
                  <span className="material-symbols-outlined text-[15px]">security</span>
                  Alu-Alu Moisture Proof Blister
                </span>
                <span className="text-outline uppercase font-mono">
                  {product.batchNumber ? `Batch: ${product.batchNumber}` : 'Batch assigned during fulfilment'}
                  {product.expiryDate ? ` • Exp: ${product.expiryDate}` : ''}
                </span>
              </div>
            </div>

            {/* Thumbnail Gallery Strip */}
            <div className="grid grid-cols-4 gap-3">
              {(currentVariantImages.length > 0 ? currentVariantImages : [product.primaryImage]).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`bg-surface-container-lowest rounded-xl p-2 shadow-sm transition-all focus:outline-none border ${
                    selectedImageIndex === idx ? 'ring-2 ring-primary border-primary' : 'border-outline-variant/30 hover:border-primary'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="h-16 w-full object-contain rounded" />
                </button>
              ))}
            </div>

            {/* Trust Badges & Storage Bento Card */}
            <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-3 border border-outline-variant/30">
              <div className="text-[13px] font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">shield_with_heart</span>
                <span>Authenticity &amp; Quality Controls</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-body-sm text-[12px]">
                <div className="bg-surface-container-lowest p-2.5 rounded-xl flex items-start gap-2 shadow-sm border border-outline-variant/20">
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">factory</span>
                  <div>
                    <p className="font-bold text-on-surface">Direct Manufacturer</p>
                    <p className="text-[10px] text-on-surface-variant">Sourced straight from certified labs</p>
                  </div>
                </div>
                <div className="bg-surface-container-lowest p-2.5 rounded-xl flex items-start gap-2 shadow-sm border border-outline-variant/20">
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">thermostat</span>
                  <div>
                    <p className="font-bold text-on-surface">Cool Storage</p>
                    <p className="text-[10px] text-on-surface-variant">Preserved below 25°C</p>
                  </div>
                </div>
                <div className="bg-surface-container-lowest p-2.5 rounded-xl flex items-start gap-2 shadow-sm border border-outline-variant/20">
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">inventory_2</span>
                  <div>
                    <p className="font-bold text-on-surface">Tamper Evident</p>
                    <p className="text-[10px] text-on-surface-variant">Holographic barcode sealed</p>
                  </div>
                </div>
                <div className="bg-surface-container-lowest p-2.5 rounded-xl flex items-start gap-2 shadow-sm border border-outline-variant/20">
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">assignment_return</span>
                  <div>
                    <p className="font-bold text-on-surface">Safety Protocol</p>
                    <p className="text-[10px] text-on-surface-variant">Verified non-returnable drug</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Specification & Order Configuration (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-secondary-container text-on-secondary-container font-label-sm text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-bold">
                  {currentManufacturer}
                </span>
                {currentIsRxRequired && (
                  <span className="bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1 font-bold">
                    <span className="material-symbols-outlined text-[13px]">receipt_long</span> Rx Prescription Mandatory
                  </span>
                )}
              </div>

              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
                {currentDisplayName}
              </h1>

              {/* Chemical Formula Callout */}
              <div className="bg-surface-container-high/60 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-outline-variant/30">
                <div>
                  <p className="text-[11px] font-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                    Active Salt Chemical Formula
                  </p>
                  <p className="font-label-md text-on-surface text-[15px] font-bold mt-0.5">
                    {currentComposition}
                  </p>
                </div>
                <span className="text-[11px] text-primary font-bold bg-primary/10 px-2.5 py-1 rounded-lg self-start sm:self-auto uppercase">
                  {product.subcategory}
                </span>
              </div>

              {/* Pack Meta & Rating */}
              <div className="flex flex-wrap items-center gap-4 text-body-sm pt-1">
                <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-lg font-bold">
                  <span className="material-symbols-outlined text-[18px] text-tertiary">star</span>
                  <span className="font-label-md text-on-surface">{product.rating}</span>
                  <span className="text-on-surface-variant text-[12px] font-normal">
                    ({product.reviewCount} ratings &amp; 382 reviews)
                  </span>
                </div>
                <span className="text-outline">|</span>
                <span className="text-on-surface-variant flex items-center gap-1 text-[13px]">
                  <span className="material-symbols-outlined text-[18px] text-secondary">medication</span>
                  {currentVariant.packSize || product.packSize}
                </span>
              </div>
              {(currentDetails.dosageForm || currentDetails.strength || currentDetails.unit || Object.keys(currentDetails.specifications || {}).length > 0) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                  {[
                    ['Dosage form', currentDetails.dosageForm],
                    ['Strength', currentDetails.strength],
                    ['Unit', currentDetails.unit],
                    ...Object.entries(currentDetails.specifications || {}).slice(0, 5),
                  ].filter(([, value]) => value).map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-surface-container-low px-3 py-2">
                      <span className="block text-[10px] uppercase tracking-wide text-on-surface-variant font-bold">{label}</span>
                      <span className="block text-[12px] text-on-surface font-semibold mt-0.5">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing & Savings Banner */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-3 border border-outline-variant/30">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-headline-xl text-headline-xl text-primary font-bold">
                  ₹{unitPrice.toFixed(2)}
                </span>
                <span className="text-body-lg text-outline line-through text-[16px]">
                  MRP ₹{currentVariant.mrp.toFixed(2)}
                </span>
                <span className="bg-error-container text-on-error-container font-label-md px-2.5 py-1 rounded-md text-[13px] font-bold">
                  SAVE {currentVariant.discountPercent}% (₹{(currentVariant.mrp - unitPrice).toFixed(2)} OFF)
                </span>
              </div>

              <p className="text-body-sm text-on-surface-variant text-[12px]">
                Inclusive of all GST &amp; Drug Levies • Effective cost{' '}
                <strong className="text-on-surface">₹{(unitPrice / Math.max(1, currentVariant.tabletsCount || 1)).toFixed(2)} / dose</strong>
              </p>

              {/* Rx Prescription Warning Card */}
              {currentIsRxRequired && (
                <div className="bg-amber-50 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-1 border border-amber-200">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 text-amber-900 rounded-lg shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[24px]">clinical_notes</span>
                    </div>
                    <div>
                      <h4 className="font-label-md text-amber-950 font-bold text-[14px]">
                        Schedule {currentSchedule} Prescription Drug
                      </h4>
                      <p className="text-body-sm text-amber-900 mt-0.5 leading-snug text-[12px]">
                        Indian law requires a valid doctor's prescription before our registered pharmacist can dispense this medication.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsRxModalOpen(true)}
                      className="px-3.5 py-2 bg-primary text-on-primary rounded-xl font-label-sm text-[12px] hover:bg-primary-container transition-colors flex items-center justify-center gap-1 shadow-sm font-bold"
                    >
                      <span className="material-symbols-outlined text-[16px]">upload_file</span>
                      <span>Upload Rx</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('consultation')}
                      className="px-3 py-2 bg-amber-100 text-amber-900 rounded-xl font-label-sm text-[12px] hover:bg-amber-200 transition-colors flex items-center justify-center gap-1 font-bold"
                    >
                      <span className="material-symbols-outlined text-[16px]">video_call</span>
                      <span>Consult Doctor (₹149)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Pack Size Selector */}
            <div className="flex flex-col gap-2.5">
              <label className="font-label-md text-on-surface flex items-center justify-between text-[13px] font-bold">
                <span>Select Packaging Option:</span>
                <span className="text-body-sm text-primary font-label-sm font-bold">
                  Doctor typically prescribes 1-2 strips
                </span>
              </label>

              {variantDimensions.map((dimension) => (
                <div key={dimension.name} className="space-y-2">
                  <div className="text-[13px] font-bold text-on-surface">Select {dimension.name}</div>
                  <div className="flex flex-wrap gap-2">
                    {dimension.options.map((option) => {
                      const selected = groupsForVariant(currentVariant).some((group) => group.name === dimension.name && group.value === option);
                      const optionSource = rootDimensionNames.includes(dimension.name) ? rootVariants : childBranch;
                      const available = optionSource.some((variant) => (variant.variantGroups || []).some((group) => group.name === dimension.name && group.value === option) && (variant.variantGroups || []).every((group) => group.name === dimension.name || !selectedOptions[group.name] || selectedOptions[group.name] === group.value));
                      return <button key={option} type="button" disabled={!available} onClick={() => selectVariantOption(dimension.name, option)} className={`px-3 py-2 rounded-lg border text-[12px] font-bold ${selected ? 'border-primary bg-primary text-on-primary' : available ? 'border-outline-variant/40 text-on-surface hover:border-primary' : 'border-outline-variant/20 text-outline cursor-not-allowed opacity-50'}`}>{option}</button>;
                    })}
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {rootVariants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      const rootGroup = (v.variantGroups || [])[0];
                      if (rootGroup) selectVariantOption(rootGroup.name, rootGroup.value);
                      else {
                        setSelectedRootId(v.id);
                        setSelectedPackOption(variants.findIndex((variant) => variant.id === v.id));
                        setSelectedOptions(Object.fromEntries((v.variantGroups || []).map((group) => [group.name, group.value])));
                        setSelectedImageIndex(0);
                      }
                    }}
                    className={`relative text-left p-3.5 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow transition-all border ${
                      selectedRoot?.id === v.id
                        ? 'ring-2 ring-primary border-primary bg-primary-fixed/10'
                        : 'border-outline-variant/30 hover:border-primary'
                    }`}
                  >
                    {idx > 0 && (
                      <span className="absolute -top-2 right-2 bg-primary text-on-primary text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shadow-sm">
                        Save {v.discountPercent}%
                      </span>
                    )}
                    <div className="font-label-md text-on-surface font-bold text-[13px]">{v.name}</div>
                    <div className="text-body-sm text-on-surface-variant mt-1 font-semibold text-[13px]">
                      ₹{v.price.toFixed(2)} <span className="line-through text-[11px] text-outline font-normal">₹{v.mrp.toFixed(2)}</span>
                    </div>
                    <span className="text-[11px] text-primary font-bold block mt-1">
                      {idx === 0 ? 'Standard course' : idx === 1 ? 'Most Prescribed' : 'Extended therapy'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper & Actions */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-4">
                {/* Stepper */}
                <div className="flex items-center bg-surface-container-low rounded-xl shadow-sm px-2 py-1 border border-outline-variant/30">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center text-primary font-bold transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <span className="material-symbols-outlined text-[18px]">remove</span>
                  </button>
                  <span className="w-10 text-center font-label-md text-on-surface font-bold text-[15px]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.min(10, q + 1))}
                    className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center text-primary font-bold transition-colors"
                    aria-label="Increase quantity"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  type="button"
                  onClick={handleAddToCartClick}
                  className="flex-1 min-w-[200px] h-12 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-label-md flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] font-bold"
                >
                  <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  <span>Add to Cart • ₹{totalPrice.toFixed(2)}</span>
                </button>

                {/* Buy Now button */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="px-6 h-12 bg-secondary-fixed hover:bg-secondary-fixed-dim text-primary rounded-xl font-label-md flex items-center justify-center gap-1.5 transition-all font-bold"
                >
                  <span className="material-symbols-outlined text-[20px]">bolt</span>
                  <span>Buy Now</span>
                </button>
              </div>

              {/* Chronic Refill Toggle */}
              <div className="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between gap-4 border border-outline-variant/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">autorenew</span>
                  </div>
                  <div>
                    <p className="font-label-sm text-on-surface font-bold text-[13px]">
                      Need recurring monthly medicine refill?
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Set automated auto-refill with guaranteed extra 5% discount
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={autoRefill}
                    onChange={e => setAutoRefill(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                </label>
              </div>
            </div>

            {/* Pincode & Delivery Velocity */}
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3 border border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-on-surface flex items-center gap-2 font-bold text-[13px]">
                  <span className="material-symbols-outlined text-primary text-[20px]">local_shipping</span>
                  Delivery Availability
                </span>
                <span className="text-body-sm text-primary font-label-sm font-bold text-[12px]">
                  Free Delivery on orders above ₹499
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={activePincode}
                    readOnly
                    className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-body-md text-on-surface font-label-md outline-none text-[13px]"
                  />
                  <span
                    onClick={() => showToast(activePincode ? `Delivery availability checked for ${activePincode}` : 'Add a delivery pincode first', activePincode ? 'success' : 'info')}
                    className="absolute right-3 top-2.5 text-primary text-body-sm font-label-sm cursor-pointer font-bold"
                  >
                    Verified
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1 text-[12px]">
                <div className="flex items-center gap-2 text-on-surface font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span>Express Dispatch Available: <strong>Delivery by Today, 6:00 PM</strong> to {activePincode}</span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant text-[11px] pl-4">
                  <span className="material-symbols-outlined text-[15px] text-primary">electric_bolt</span>
                  <span>2-Hour Hyperlocal delivery eligible from Healthy Ghar Central Hub</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cheaper Bio-Equivalent Generic Substitutes */}
      {product.substitutes && product.substitutes.length > 0 && (
        <section className="w-full bg-gradient-to-b from-surface-container-low to-surface py-12 px-4 sm:px-6 border-y border-outline-variant/20">
          <div className="max-w-7xl mx-auto flex flex-col gap-6">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full font-label-sm text-[12px] mb-2 font-bold">
                  <span className="material-symbols-outlined text-[16px]">savings</span>
                  Smart Pharmacy Choice
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Save up to 41% on Bio-Equivalent Generic Molecules
                </h2>
                <p className="text-body-md text-on-surface-variant max-w-3xl mt-1 text-[14px]">
                    Same active ingredients <strong className="text-on-surface">({currentComposition})</strong> with identical therapeutic efficacy, bioavailability, and CDSCO regulatory clearance.
                </p>
              </div>
              <span className="text-primary font-bold text-[12px] bg-surface-container-lowest px-3 py-1.5 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                100% Bio-Equivalence Certified by Indian Pharmacopoeia
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Baseline Card */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between relative ring-2 ring-primary border border-primary">
                <div className="absolute -top-2.5 left-4 bg-primary text-on-primary px-2.5 py-0.5 rounded-full font-label-sm text-[10px] uppercase tracking-wide font-bold">
                  Currently Viewing
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <span className="text-[11px] font-label-sm text-secondary uppercase font-bold">{currentManufacturer}</span>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold text-[15px]">{currentDisplayName}</h3>
                  <p className="text-[12px] text-on-surface-variant">{currentVariant.packSize || product.packSize}</p>
                  <div className="mt-2">
                    <span className="text-headline-sm font-bold text-on-surface text-[18px]">₹{unitPrice.toFixed(2)}</span>
                    <span className="block text-[11px] text-outline mt-0.5 line-through">MRP: ₹{currentVariant.mrp.toFixed(2)}</span>
                  </div>
                </div>
                <div className="mt-4 pt-3 text-center">
                  <span className="text-[12px] font-label-sm text-primary py-2 block bg-surface-container-low rounded-lg font-bold">
                    Selected Item
                  </span>
                </div>
              </div>

              {/* Substitutes */}
              {product.substitutes.map((sub, i) => (
                <div
                  key={sub.id}
                  className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative border border-outline-variant/30"
                >
                  <div className="absolute -top-2.5 left-4 bg-emerald-600 text-white px-2 py-0.5 rounded-full font-label-sm text-[10px] uppercase tracking-wide font-bold">
                    Save {sub.savePercent}%
                  </div>
                  <div className="flex flex-col gap-2 pt-2">
                    <span className="text-[11px] font-label-sm text-secondary uppercase font-bold">{sub.manufacturer}</span>
                    <h3 className="font-title-md text-title-md text-on-surface font-bold text-[15px]">{sub.name}</h3>
                    <p className="text-[12px] text-on-surface-variant">{sub.packSize}</p>
                    <div className="mt-2">
                      <span className="text-headline-sm font-bold text-emerald-700 text-[18px]">₹{sub.price.toFixed(2)}</span>
                      <span className="block text-[12px] font-semibold text-emerald-600 mt-0.5">
                        Save ₹{(product.price - sub.price).toFixed(2)} / strip
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-3">
                    <button
                      type="button"
                      onClick={() => handleSwitchSubstitute(sub.name, sub.price)}
                      className="w-full py-2 bg-secondary-fixed hover:bg-primary hover:text-on-primary text-primary rounded-xl font-label-sm text-[12px] transition-colors flex items-center justify-center gap-1 font-bold shadow-sm"
                    >
                      Switch &amp; Save ₹{(product.price - sub.price).toFixed(0)}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Clinical Pharmacology & Medical Information Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
            <div>
              <span className="font-label-sm text-[12px] text-primary uppercase tracking-widest font-bold">
                Medical Compendium
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                Clinical Pharmacology &amp; Instructions
              </h2>
            </div>
            <div className="bg-surface-container-low p-3 rounded-2xl flex items-center gap-3 shadow-sm border border-outline-variant/30">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAFShHg37Zs2y3lIYSFe9aN0zhEz93UXQIdj9_78Pg0TEcGoRQzEAa-U8Nqe6JpcRv5bt7b17_FaQn4e2lUS_XJyxgIhYXqmKufiTM8zmifjOBslTiT9Mdo7RhsWVJ1eJVk2gcRhDtfQOYWqnRhK-CxRpmW0Vxy0kWMA3fT8rXoO5xuHuJPwd5O_AoOG2it_iL5-xUB4g5Lyrvtn7UGMgGJF36j--UGgOkMAU0ZTA"
                alt="Dr. Ananya Roy MD"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="text-left leading-tight">
                <p className="font-label-sm text-on-surface text-[11px] font-bold">Medically Certified by</p>
                <p className="text-body-sm font-bold text-primary text-[12px]">Dr. Ananya Roy, MD (Pharmacology)</p>
                <p className="text-[10px] text-on-surface-variant font-mono">Reg. PH-98214-MH Verified</p>
              </div>
              <button
                type="button"
                onClick={() => showToast('Opening direct chat with certified Clinical Pharmacologist')}
                className="ml-2 bg-primary/10 hover:bg-primary/20 text-primary p-2 rounded-xl flex items-center gap-1 text-[11px] font-label-sm transition-colors font-bold"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>Ask Pharmacist</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {[
              { id: 'uses', label: 'Indications & Uses' },
              { id: 'mechanism', label: 'How It Works (MOA)' },
              { id: 'dosage', label: 'Dosage & Administration' },
              { id: 'sideEffects', label: 'Side Effects' },
              { id: 'safety', label: 'Safety Warnings & Precautions' },
              { id: 'storage', label: 'Storage & Disposal' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl font-label-md text-[13px] whitespace-nowrap shadow-sm transition-colors font-bold ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border border-outline-variant/30'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Tab Panel Container */}
          <div className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm border border-outline-variant/30">
            {activeTab === 'uses' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Therapeutic Indications for {currentDisplayName}
                  </h3>
                  <p className="text-body-md text-on-surface-variant leading-relaxed text-[14px]">
                    {currentDescription}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-surface-container-low p-4 rounded-xl flex items-start gap-3 border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[28px]">air</span>
                    <div>
                      <h4 className="font-label-md text-on-surface font-bold text-[14px]">Respiratory Tract Infections</h4>
                      <p className="text-body-sm text-on-surface-variant mt-1 text-[12px]">
                        Acute bacterial sinusitis, otitis media, tonsillitis, lobar pneumonia, and bronchitis.
                      </p>
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-4 rounded-xl flex items-start gap-3 border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[28px]">water_drop</span>
                    <div>
                      <h4 className="font-label-md text-on-surface font-bold text-[14px]">Urinary Tract Infections</h4>
                      <p className="text-body-sm text-on-surface-variant mt-1 text-[12px]">
                        Cystitis, urethritis, pyelonephritis, and female genitourinary bacterial presentations.
                      </p>
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-4 rounded-xl flex items-start gap-3 border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[28px]">dentistry</span>
                    <div>
                      <h4 className="font-label-md text-on-surface font-bold text-[14px]">Skin &amp; Dental Infections</h4>
                      <p className="text-body-sm text-on-surface-variant mt-1 text-[12px]">
                        Cellulitis, postoperative wound infections, and severe dentoalveolar abscesses.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'mechanism' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Mechanism of Action (MOA)
                  </h3>
                  <p className="text-body-md text-on-surface-variant leading-relaxed text-[14px]">
                    {product.mechanism || 'Amoxicillin inhibits bacterial cell wall synthesis, while Clavulanic Acid acts as a suicide inhibitor of beta-lactamases.'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'dosage' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Dosage &amp; Proper Administration
                  </h3>
                  <p className="text-body-md text-on-surface-variant text-[14px]">
                    {currentDetails.usageInformation || product.dosageInstructions || 'Take strictly with food or light snack twice daily to optimize clavulanic absorption and avoid nausea.'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'sideEffects' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Adverse Reactions &amp; Side Effects
                  </h3>
                  {currentDetails.sideEffectsInformation && <p className="text-body-md text-on-surface-variant text-[14px] mb-3">{currentDetails.sideEffectsInformation}</p>}
                  <ul className="list-disc list-inside space-y-1.5 text-body-sm text-on-surface-variant text-[13px]">
                    <li>Mild loose stools or nausea (mitigated when taken with meals)</li>
                    <li>Vaginal or oral thrush due to microbiome alteration</li>
                    <li>Skin rash or pruritus (discontinue if severe and alert doctor)</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Safety Warnings &amp; Precautions
                  </h3>
                  {currentDetails.warnings?.length ? (
                    <ul className="list-disc list-inside space-y-1.5 text-body-sm text-on-surface-variant text-[13px] mb-3">
                      {currentDetails.warnings.map((warning) => <li key={warning}>{warning}</li>)}
                    </ul>
                  ) : null}
                  <ul className="list-disc list-inside space-y-1.5 text-body-sm text-on-surface-variant text-[13px]">
                    <li>Strictly contraindicated if allergic to penicillins or cephalosporins.</li>
                    <li>Avoid alcohol intake during antibiotic course.</li>
                    <li>Dose adjustments mandatory for patients with GFR &lt; 30 mL/min.</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'storage' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold">
                    Storage &amp; Disposal Guidelines
                  </h3>
                  <p className="text-body-md text-on-surface-variant text-[14px]">
                    {currentStorageInstructions}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Frequently Bought Together Bundle */}
      {products.filter((item) => item.id !== product.id && item.inStock).length > 0 && <section className="w-full bg-surface-container-low py-12 px-4 sm:px-6 border-y border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          <div>
            <span className="font-label-sm text-[12px] text-primary uppercase tracking-widest font-bold">
              Synergistic Recovery Kit
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
              Frequently Bought Together for Antibiotic Care
            </h2>
            <p className="text-body-sm text-on-surface-variant text-[13px]">
              Recommended by physicians to protect the gut microbiome and relieve secondary gastric acidity.
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6 border border-outline-variant/30">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 flex-1">
              {[product, ...products.filter((item) => item.id !== product.id && item.inStock).slice(0, 3)].map((item, index, bundle) => (
                <React.Fragment key={item.id}>
                  <div className="flex flex-col items-center text-center w-36">
                    <div className="w-20 h-20 bg-surface-container-low rounded-xl p-2 flex items-center justify-center">
                      <img src={item.primaryImage} alt={item.name} className="max-h-full max-w-full object-contain" />
                    </div>
                    <p className="font-label-sm text-on-surface mt-2 truncate w-full font-bold text-[12px]">{item.name}</p>
                    <p className="text-body-sm font-bold text-primary">₹{item.price.toFixed(2)}</p>
                  </div>
                  {index < bundle.length - 1 && <span className="material-symbols-outlined text-outline text-[24px]">add</span>}
                </React.Fragment>
              ))}
            </div>

            <div className="bg-surface-container-low p-5 rounded-2xl flex flex-col gap-3 min-w-[260px] text-center lg:text-left border border-outline-variant/30">
              <div className="flex flex-col">
                <span className="text-[11px] uppercase font-label-sm text-on-surface-variant font-bold">
                  Combined Recovery Bundle
                </span>
                <div className="flex items-baseline gap-2 justify-center lg:justify-start">
                  <span className="font-headline-sm text-headline-sm font-bold text-primary text-[24px]">₹{[product, ...products.filter((item) => item.id !== product.id && item.inStock).slice(0, 3)].reduce((sum, item) => sum + item.price, 0).toFixed(2)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={addFrequentlyBoughtBundle}
                className="w-full py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-label-md text-body-sm transition-colors flex items-center justify-center gap-2 shadow-sm font-bold"
              >
                <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                <span>Add All 4 to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </section>}

      {/* FAQs Accordion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-4">
          Frequently Asked Questions on {currentDisplayName}
        </h3>
        <div className="space-y-3">
          {[
            { id: 'faq1', q: 'Why is Augmentin 625 Duo preferred over plain Amoxicillin?', a: 'Many common bacterial pathogens produce an enzyme called beta-lactamase that breaks down plain amoxicillin. Potassium clavulanate inhibits this enzyme, restoring full antibacterial potency.' },
            { id: 'faq2', q: 'Can I stop taking Augmentin once my fever or pain goes away?', a: 'No. Stopping early leaves resistant bacterial strains alive, causing relapses and antibiotic resistance. Always finish the exact duration prescribed by your doctor.' },
            { id: 'faq3', q: 'What should I do if I experience loose stools while taking this medicine?', a: 'Mild loose stools are a known side effect because broad-spectrum antibiotics affect gut bacteria. Taking a probiotic 2 hours after your dose and staying well-hydrated helps.' },
            { id: 'faq4', q: 'How does Healthy Ghar verify my prescription before delivery?', a: 'When you upload your prescription, our in-house licensed clinical pharmacist verifies the doctor\'s registration number, patient name, and dosage before dispensing with a tamper-evident seal.' }
          ].map(faq => (
            <div key={faq.id} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/30">
              <button
                type="button"
                onClick={() => setExpandedFaq(prev => (prev === faq.id ? null : faq.id))}
                className="w-full flex items-center justify-between text-left font-label-md text-on-surface font-bold"
              >
                <span>{faq.q}</span>
                <span className={`material-symbols-outlined text-[20px] text-primary transition-transform ${expandedFaq === faq.id ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </button>
              {expandedFaq === faq.id && (
                <div className="mt-3 text-body-sm text-on-surface-variant leading-relaxed text-[13px] border-t border-outline-variant/20 pt-2">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Bottom Floating Purchase Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/30 py-3 px-4 sm:px-6 shadow-2xl z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={product.primaryImage} alt={product.name} className="w-10 h-10 object-contain rounded-lg bg-surface-container-low p-1 hidden sm:block shrink-0" />
            <div className="min-w-0">
              <p className="font-label-md text-on-surface text-[14px] leading-tight font-bold truncate">
                {currentDisplayName}
              </p>
              <p className="text-[12px] text-on-surface-variant truncate">
                <span className="text-primary font-bold">₹{unitPrice.toFixed(2)}</span> • {currentVariant.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex text-[12px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-label-sm items-center gap-1 font-bold">
              <span className="material-symbols-outlined text-[14px]">bolt</span> In Stock • Delivery Today
            </span>
            <button
              type="button"
              onClick={handleAddToCartClick}
              className="px-6 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-label-md text-body-sm flex items-center gap-1.5 shadow-sm transition-all font-bold"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
