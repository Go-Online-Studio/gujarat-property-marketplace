'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Info,
  Instagram,
  MapPin,
  Plus,
  RectangleHorizontal,
  RectangleVertical,
  Trash2,
  Youtube,
} from 'lucide-react';
import {
  sellEnquirySchema,
  submitDemoEnquiry,
  type SellEnquiryFormData,
} from '@/lib/validation/enquiry';
import { SUBTYPE_OPTIONS_BY_CATEGORY } from '@/components/search/PropertySearch';
import {
  TENANT_PREFERENCE_LABELS,
  toGoogleMapsEmbedUrl,
  toInstagramEmbedUrl,
  toYouTubeEmbedUrl,
} from '@/lib/embeds/url-converters';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { CONSTRUCTION_STATUS_LABELS } from '@/lib/search/search-engine';
import type {
  ConstructionStatus,
  PostedByType,
  PropertyCategory,
  PropertyRecord,
  PropertySubtype,
  RoomType,
  TenantPreference,
} from '@/types/property';

const FIELD_CLASS =
  'h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none';

interface PreviewMediaItem {
  url: string;
  alt: string;
}

export function SellPropertyForm({
  defaultIntent = 'sell',
  defaultCategory = 'residential',
  defaultRole = 'owner',
}: {
  defaultIntent?: 'sell' | 'rent' | 'lease';
  defaultCategory?: PropertyCategory;
  defaultRole?: PostedByType;
}) {
  const { addDemoListing } = usePreferences();
  const [role, setRole] = useState<PostedByType>(defaultRole);
  const [zeroBrokerage, setZeroBrokerage] = useState(defaultRole !== 'dealer');
  const [has3DFloorPlan, setHas3DFloorPlan] = useState(false);
  const [areaSqFt, setAreaSqFt] = useState('1200');
  const [depositLabel, setDepositLabel] = useState('');
  const [roomType, setRoomType] = useState<RoomType>('private');
  const [tenantPrefs, setTenantPrefs] = useState<TenantPreference[]>([]);
  const [furnishing, setFurnishing] = useState<'furnished' | 'semi-furnished' | 'unfurnished'>('semi-furnished');
  const [constructionStatus, setConstructionStatus] = useState<ConstructionStatus>('ready-to-move');
  const [possessionLabel, setPossessionLabel] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [reraPhase, setReraPhase] = useState('Phase 1');
  const [brochureTitle, setBrochureTitle] = useState('');
  const [nearbyInput, setNearbyInput] = useState('');

  // Images (URLs + local file previews via Object URLs)
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState('');
  const [images, setImages] = useState<PreviewMediaItem[]>([
    { url: '/images/apartment-living.jpg', alt: 'Sample listing interior' },
  ]);

  // YouTube video & Shorts links (auto-detected orientation & timestamp)
  const [ytInput, setYtInput] = useState('');
  const [ytError, setYtError] = useState('');
  const [ytLinks, setYtLinks] = useState<string[]>([]);

  // Instagram video links only (reject direct video files and stories) + owner/dealer orientation choice
  const [igInput, setIgInput] = useState('');
  const [igOrientation, setIgOrientation] = useState<'vertical' | 'horizontal'>('vertical');
  const [igError, setIgError] = useState('');
  const [igLinks, setIgLinks] = useState<string[]>([]);
  const [igOrientations, setIgOrientations] = useState<Record<string, 'vertical' | 'horizontal'>>({});

  // Google Maps link auto-converted to embed
  const [mapUrl, setMapUrl] = useState('');

  const [previewProperty, setPreviewProperty] = useState<PropertyRecord | null>(null);
  const [confirmation, setConfirmation] = useState<{ demoReference: string; message: string } | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SellEnquiryFormData>({
    resolver: zodResolver(sellEnquirySchema),
    defaultValues: {
      intent: defaultIntent,
      category: defaultCategory,
      subtype: SUBTYPE_OPTIONS_BY_CATEGORY[defaultCategory][0]?.label ?? 'Flat / Apartment',
      city: 'Vadodara',
      locality: '',
      expectedPrice: '',
      name: '',
      phone: '',
      email: '',
      message: '',
      consent: false,
    },
  });

  const selectedCategory = (useWatch({ control, name: 'category' }) ?? 'residential') as PropertyCategory;
  const selectedIntent = useWatch({ control, name: 'intent' }) ?? 'sell';
  const selectedSubtypeLabel = useWatch({ control, name: 'subtype' }) ?? '';
  const watchedCity = useWatch({ control, name: 'city' }) ?? 'Vadodara';
  const watchedLocality = useWatch({ control, name: 'locality' }) ?? '';
  const subtypes = SUBTYPE_OPTIONS_BY_CATEGORY[selectedCategory];
  const isRentOrLease = selectedIntent === 'rent' || selectedIntent === 'lease';
  const isPg = selectedSubtypeLabel.toLowerCase().includes('pg');

  const mapsPreview = useMemo(
    () =>
      toGoogleMapsEmbedUrl(
        mapUrl,
        `${watchedLocality || 'Gotri'}, ${watchedCity || 'Vadodara'}, Gujarat, India`
      ),
    [mapUrl, watchedLocality, watchedCity]
  );

  const handleAddImageUrl = () => {
    setImageError('');
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/|^\/images\//i.test(trimmed)) {
      setImageError('Enter a valid http(s) image URL.');
      return;
    }
    setImages((prev) => [...prev, { url: trimmed, alt: `${watchedLocality || 'Property'} photo ${prev.length + 1}` }]);
    setImageUrlInput('');
  };

  const handleLocalImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const added = files
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({ url: URL.createObjectURL(f), alt: f.name }));
    if (added.length < files.length) {
      setImageError('Only image files are accepted here. Video files cannot be uploaded directly — paste Instagram links below.');
    } else {
      setImageError('');
    }
    setImages((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const handleAddYtLink = () => {
    setYtError('');
    const check = toYouTubeEmbedUrl(ytInput);
    if (!check.valid || !check.item) {
      setYtError(check.error ?? 'Enter a valid YouTube video or Shorts URL.');
      return;
    }
    const normalized = check.item.watchUrl;
    if (ytLinks.some((existing) => toYouTubeEmbedUrl(existing).item?.id === check.item?.id)) {
      setYtError('This YouTube video is already added.');
      return;
    }
    setYtLinks((prev) => [...prev, normalized]);
    setYtInput('');
  };

  const handleAddIgLink = () => {
    setIgError('');
    const check = toInstagramEmbedUrl(igInput);
    if (!check.valid || !check.originalUrl) {
      setIgError(check.error ?? 'Enter a valid Instagram reel or post link.');
      return;
    }
    if (igLinks.includes(check.originalUrl)) {
      setIgError('This Instagram link is already added.');
      return;
    }
    setIgLinks((prev) => [...prev, check.originalUrl!]);
    setIgOrientations((prev) => ({ ...prev, [check.originalUrl!]: igOrientation }));
    setIgInput('');
  };

  const setSingleIgOrientation = (url: string, orientation: 'vertical' | 'horizontal') => {
    setIgOrientations((prev) => ({ ...prev, [url]: orientation }));
  };

  const toggleTenantPref = (tp: TenantPreference) => {
    setTenantPrefs((prev) =>
      prev.includes(tp) ? prev.filter((x) => x !== tp) : [...prev, tp]
    );
  };

  const onSubmit = async (data: SellEnquiryFormData) => {
    const res = await submitDemoEnquiry({ source: `listing-intake-${role}` });
    const numericPrice = Number(String(data.expectedPrice ?? '').replace(/[^0-9]/g, ''));
    const numericArea = Math.max(100, Number(areaSqFt) || 1200);
    const matchedSubtype =
      subtypes.find((s) => s.label === data.subtype)?.value ?? ('apartment' as PropertySubtype);

    const nearbyList = nearbyInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name, distance: 'Approx.', type: 'market' as const }));

    const isLand = data.category === 'land';
    const effectiveConstructionStatus = isLand ? undefined : constructionStatus;
    const effectivePossessionLabel = isLand
      ? undefined
      : possessionLabel.trim() ||
        (effectiveConstructionStatus ? CONSTRUCTION_STATUS_LABELS[effectiveConstructionStatus] : undefined);
    const trimmedBuilding = buildingName.trim();

    const preview: PropertyRecord = {
      id: res.demoReference,
      slug: 'preview-demo-listing',
      title: `${data.subtype} in ${data.locality}, ${data.city}`,
      summary: data.message.slice(0, 120) || 'Preview generated from listing intake form.',
      description: data.message,
      intent: data.intent === 'sell' ? 'buy' : data.intent,
      category: data.category,
      subtype: matchedSubtype,
      subtypeLabel: data.subtype,
      listingStatus: 'available',
      constructionStatus: effectiveConstructionStatus,
      possessionLabel: effectivePossessionLabel,
      citySlug: data.city.toLowerCase().replace(/\s+/g, '-'),
      city: data.city,
      localitySlug: data.locality.toLowerCase().replace(/\s+/g, '-'),
      locality: data.locality,
      addressDisplay: trimmedBuilding
        ? `${trimmedBuilding}, ${data.locality}, ${data.city}, Gujarat (Preview)`
        : `${data.locality}, ${data.city}, Gujarat (Preview)`,
      price: {
        amount: numericPrice > 0 ? numericPrice : undefined,
        currency: 'INR',
        frequency: isPg ? 'bed' : data.intent === 'sell' ? 'total' : 'month',
        priceOnRequest: numericPrice <= 0,
        depositLabel: isRentOrLease && depositLabel.trim() ? depositLabel.trim() : undefined,
      },
      area: {
        carpetSqFt: numericArea,
        displayValue: numericArea,
        displayUnit: 'sqft',
        primaryBasis: 'carpet',
      },
      furnishing: data.category === 'residential' || data.category === 'commercial' ? furnishing : undefined,
      postedByType: role,
      advertiserLabel: `${data.name} (${role})`,
      advertiserProfile: {
        name: data.name,
        roleLabel: role === 'owner' ? 'Owner' : 'Dealer',
        localitiesServed: [data.locality, data.city],
      },
      zeroBrokerage,
      has3DFloorPlan,
      brochureTitle: brochureTitle.trim() || undefined,
      highlights: [
        'Submitted via demo intake form',
        ...(effectiveConstructionStatus
          ? [
              effectivePossessionLabel && effectivePossessionLabel !== CONSTRUCTION_STATUS_LABELS[effectiveConstructionStatus]
                ? `${CONSTRUCTION_STATUS_LABELS[effectiveConstructionStatus]} · ${effectivePossessionLabel}`
                : CONSTRUCTION_STATUS_LABELS[effectiveConstructionStatus],
            ]
          : []),
      ],
      nearbyLocations: nearbyList.length > 0 ? nearbyList : undefined,
      amenities: {},
      residential:
        data.category === 'residential'
          ? {
              bhk: isPg ? undefined : 2,
              bathrooms: 2,
              roomType: isPg ? roomType : undefined,
              tenantPreference: isRentOrLease ? tenantPrefs : undefined,
            }
          : undefined,
      legal: {
        reraStatus: reraNumber.trim() ? 'registered-demo-note' : 'not-provided',
        reraNumber: reraNumber.trim() || undefined,
        reraPhase: reraNumber.trim() ? reraPhase : undefined,
        reraPortalUrl: reraNumber.trim() ? 'https://gujrera.gujarat.gov.in/' : undefined,
        reraNote: reraNumber.trim()
          ? 'Verify supplied registration reference on GujRERA.'
          : 'No RERA number entered.',
        verificationNote: 'Live client-side preview only — not published.',
      },
      media: {
        gallery: images.length > 0 ? images : [{ url: '/images/apartment-living.jpg', alt: 'Preview photo' }],
        youtubeVideos: ytLinks.length > 0 ? ytLinks : undefined,
        instagramVideos: igLinks.length > 0 ? igLinks : undefined,
        instagramVideoOrientations: igLinks.length > 0 ? igOrientations : undefined,
        mapUrl: mapUrl.trim() || undefined,
      },
      postedDate: '2026-12-31',
      updatedDate: '2026-12-31',
      isDemoData: true,
    };

    addDemoListing(preview);
    setPreviewProperty(preview);
    setConfirmation({ demoReference: res.demoReference, message: res.message });
    reset();
  };

  if (confirmation) {
    return (
      <div className="space-y-6">
        <div role="status" className="rounded-2xl border border-[#B9E2CE] bg-[#EAF7F1] p-6 text-[#115E40]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="text-lg font-bold">
                Listing intake recorded in demo ({confirmation.demoReference})
              </h2>
              <p className="text-sm leading-relaxed">{confirmation.message}</p>
              <p className="text-xs font-medium">
                Frontend prototype only: this does NOT publish to a live database. Your phone number stays hidden until a buyer submits a property-linked enquiry.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setPreviewProperty(null);
                  }}
                  className="inline-block text-sm font-semibold underline underline-offset-2"
                >
                  Submit another listing preview
                </button>
                <Link
                  href="/admin"
                  className="inline-flex items-center rounded-lg bg-[#142238] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#243857]"
                >
                  Review in Main Admin Console
                </Link>
              </div>
            </div>
          </div>
        </div>

        {previewProperty && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#142238]">
                Live gallery layout preview (based on your selected Vertical / Horizontal orientations):
              </h3>
              <PropertyGallery
                title={previewProperty.title}
                gallery={previewProperty.media.gallery}
                youtubeVideos={previewProperty.media.youtubeVideos}
                instagramVideos={previewProperty.media.instagramVideos}
                instagramVideoOrientations={previewProperty.media.instagramVideoOrientations}
                isDemoData
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#142238]">
                Live preview of how your card appears (equal placement, no tiers or verified tag):
              </h3>
              <div className="max-w-md">
                <PropertyCard property={previewProperty} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Equal Role Selector */}
      <div>
        <span className="block text-xs font-bold uppercase tracking-wider text-[#667386] mb-2">
          Listing as (All shown equally — no paid tiers)
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['owner', 'Owner'],
              ['dealer', 'Dealer'],
            ] as [PostedByType, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setRole(val);
                if (val === 'owner') setZeroBrokerage(true);
              }}
              className={`h-10 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                role === val
                  ? 'border-[#246BFD] bg-[#EEF4FF] text-[#1857D6]'
                  : 'border-[#CBD5E1] bg-white text-[#526277] hover:bg-[#F8FAFC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Core Property Details */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-intent" className="block text-xs font-semibold text-[#142238] mb-1.5">
            I want to *
          </label>
          <select id="sell-intent" {...register('intent')} className={FIELD_CLASS}>
            <option value="sell">Sell property</option>
            <option value="rent">Rent out / PG</option>
            <option value="lease">Lease commercial / industrial</option>
          </select>
        </div>

        <div>
          <label htmlFor="sell-category" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Property category *
          </label>
          <select id="sell-category" {...register('category')} className={FIELD_CLASS}>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
            <option value="land">Plots / Land</option>
          </select>
        </div>

        <div>
          <label htmlFor="sell-subtype" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Property subtype *
          </label>
          <select id="sell-subtype" {...register('subtype')} className={FIELD_CLASS}>
            {subtypes.map((opt) => (
              <option key={opt.value} value={opt.label}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.subtype && <p className="mt-1 text-xs text-[#C03221]">{errors.subtype.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-price" className="block text-xs font-semibold text-[#142238] mb-1.5">
            {isPg ? 'Monthly rent per bed (INR)' : 'Expected price / rent (INR)'}
          </label>
          <input
            id="sell-price"
            type="text"
            {...register('expectedPrice')}
            placeholder={isPg ? 'e.g. 7500' : 'e.g. 8500000 or 28000'}
            className={FIELD_CLASS}
          />
        </div>

        <div>
          <label htmlFor="sell-area" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Area (sq.ft.)
          </label>
          <input
            id="sell-area"
            type="number"
            min={50}
            value={areaSqFt}
            onChange={(e) => setAreaSqFt(e.target.value)}
            placeholder="e.g. 1200"
            className={FIELD_CLASS}
          />
        </div>

        {(selectedCategory === 'residential' || selectedCategory === 'commercial') && (
          <div>
            <label htmlFor="sell-furnishing" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Furnishing status
            </label>
            <select
              id="sell-furnishing"
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value as 'furnished' | 'semi-furnished' | 'unfurnished')}
              className={FIELD_CLASS}
            >
              <option value="furnished">Fully Furnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="unfurnished">Unfurnished</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor="sell-city" className="block text-xs font-semibold text-[#142238] mb-1.5">
            City *
          </label>
          <input
            id="sell-city"
            type="text"
            {...register('city')}
            placeholder="Vadodara, Ahmedabad, Surat..."
            className={FIELD_CLASS}
          />
          {errors.city && <p className="mt-1 text-xs text-[#C03221]">{errors.city.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-locality" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Locality / GIDC Estate *
          </label>
          <input
            id="sell-locality"
            type="text"
            {...register('locality')}
            placeholder="e.g. Gotri, Alkapuri, Makarpura GIDC"
            className={FIELD_CLASS}
          />
          {errors.locality && <p className="mt-1 text-xs text-[#C03221]">{errors.locality.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sell-building" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Society / Building / Complex Name (optional)
          </label>
          <input
            id="sell-building"
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
            placeholder="e.g. Sunrise Residency, Tower B or GIDC Plot 42"
            className={FIELD_CLASS}
          />
        </div>
      </div>

      {/* Construction / Possession Status (directly on listing — no separate Projects section) */}
      {selectedCategory !== 'land' && (
        <div className="rounded-xl border border-[#E1E7EF] bg-[#F8FAFC] p-4 space-y-3">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-[#526277]">
              Construction &amp; Possession Status
            </span>
            <p className="mt-0.5 text-[11px] text-[#667386]">
              Shown directly on the property card and detail page so buyers can filter Ready to Move, Under Construction, New Launch, or Resale.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Construction status">
            {(
              [
                'ready-to-move',
                'under-construction',
                'new-booking',
                'resale',
              ] as ConstructionStatus[]
            ).map((statusVal) => {
              const active = constructionStatus === statusVal;
              return (
                <button
                  key={statusVal}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setConstructionStatus(statusVal)}
                  className={`h-10 rounded-lg border px-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#142238] bg-[#142238] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#526277] hover:border-[#246BFD] hover:text-[#142238]'
                  }`}
                >
                  {CONSTRUCTION_STATUS_LABELS[statusVal]}
                </button>
              );
            })}
          </div>
          <div>
            <label htmlFor="sell-possession" className="block text-xs font-semibold text-[#142238] mb-1.5">
              {constructionStatus === 'under-construction' || constructionStatus === 'new-booking'
                ? 'Expected possession timeline (e.g. Dec 2027)'
                : 'Possession / availability note (optional)'}
            </label>
            <input
              id="sell-possession"
              type="text"
              value={possessionLabel}
              onChange={(e) => setPossessionLabel(e.target.value)}
              placeholder={
                constructionStatus === 'under-construction' || constructionStatus === 'new-booking'
                  ? 'e.g. Indicative Dec 2027'
                  : 'e.g. Immediate / Ready to Move'
              }
              className={FIELD_CLASS}
            />
          </div>
        </div>
      )}

      {/* Rental / PG Specific Options */}
      {isRentOrLease && (
        <div className="rounded-xl border border-[#E1E7EF] bg-[#F8FAFC] p-4 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#526277]">
            Rental &amp; PG Details
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sell-deposit" className="block text-xs font-semibold text-[#142238] mb-1.5">
                Security deposit note
              </label>
              <input
                id="sell-deposit"
                type="text"
                value={depositLabel}
                onChange={(e) => setDepositLabel(e.target.value)}
                placeholder="e.g. 2 Months Deposit or ₹10,000"
                className={FIELD_CLASS}
              />
            </div>

            {isPg && (
              <div>
                <span className="block text-xs font-semibold text-[#142238] mb-1.5">Room type</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['private', 'shared'] as RoomType[]).map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setRoomType(rt)}
                      className={`h-10 rounded-lg border text-xs font-semibold ${
                        roomType === rt
                          ? 'border-[#142238] bg-[#142238] text-white'
                          : 'border-[#CBD5E1] bg-white text-[#526277]'
                      }`}
                    >
                      {rt === 'private' ? 'Private Room' : 'Shared Room'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {selectedCategory === 'residential' && (
            <div>
              <span className="block text-xs font-semibold text-[#142238] mb-2">
                Tenant preference tags
              </span>
              <div className="flex flex-wrap gap-2">
                {(['boys-only', 'girls-only', 'family-only', 'students-only', 'working-professionals'] as TenantPreference[]).map((tp) => {
                  const active = tenantPrefs.includes(tp);
                  return (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => toggleTenantPref(tp)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#246BFD] bg-[#EEF4FF] text-[#1857D6]'
                          : 'border-[#CBD5E1] bg-white text-[#526277]'
                      }`}
                    >
                      {TENANT_PREFERENCE_LABELS[tp]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Listing Tags & RERA */}
      <div className="rounded-xl border border-[#E1E7EF] bg-[#F8FAFC] p-4 space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#526277]">
          Tags, Nearby Landmarks &amp; RERA Details
        </p>
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#142238]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={zeroBrokerage}
              onChange={(e) => setZeroBrokerage(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F5132]"
            />
            Zero Brokerage
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={has3DFloorPlan}
              onChange={(e) => setHas3DFloorPlan(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
            />
            3D Floor Plan Available
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sell-rera" className="block text-xs font-semibold text-[#142238] mb-1.5">
              GujRERA Reg. No. (optional)
            </label>
            <input
              id="sell-rera"
              type="text"
              value={reraNumber}
              onChange={(e) => setReraNumber(e.target.value)}
              placeholder="e.g. DEMO-RAA11108/210426/311229"
              className={`${FIELD_CLASS} font-mono text-xs`}
            />
          </div>
          <div>
            <label htmlFor="sell-rera-phase" className="block text-xs font-semibold text-[#142238] mb-1.5">
              RERA Phase label
            </label>
            <input
              id="sell-rera-phase"
              type="text"
              value={reraPhase}
              onChange={(e) => setReraPhase(e.target.value)}
              placeholder="e.g. Phase 1"
              className={FIELD_CLASS}
            />
          </div>
          <div>
            <label htmlFor="sell-nearby" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Nearby locations (comma separated)
            </label>
            <input
              id="sell-nearby"
              type="text"
              value={nearbyInput}
              onChange={(e) => setNearbyInput(e.target.value)}
              placeholder="e.g. Gotri Hospital, Metro Station, School"
              className={FIELD_CLASS}
            />
          </div>
          <div>
            <label htmlFor="sell-brochure" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Brochure / fact-sheet title (optional)
            </label>
            <input
              id="sell-brochure"
              type="text"
              value={brochureTitle}
              onChange={(e) => setBrochureTitle(e.target.value)}
              placeholder="e.g. Property Floor Plan & Specs PDF"
              className={FIELD_CLASS}
            />
          </div>
        </div>
      </div>

      {/* MEDIA SECTION: Photos + Instagram Video Links ONLY (No direct video files!) + Google Maps Embed */}
      <div className="space-y-5 border-t border-[#EEF2F7] pt-5">
        <h3 className="text-sm font-bold text-[#142238]">
          Photos, YouTube &amp; Instagram Links &amp; Map Location
        </h3>

        {/* Photos */}
        <div className="rounded-xl border border-[#E1E7EF] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142238]">
              <ImagePlus className="h-4 w-4 text-[#246BFD]" />
              Property Photos ({images.length})
            </span>
            <label className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#142238] hover:border-[#246BFD]">
              Add local image
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleLocalImages}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Paste image URL (https://...)"
              className={`${FIELD_CLASS} flex-1`}
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg bg-[#142238] px-3.5 text-xs font-semibold text-white hover:bg-[#246BFD]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          {imageError && (
            <p className="flex items-center gap-1.5 text-xs text-[#C03221]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {imageError}
            </p>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
              {images.map((img, i) => (
                <div key={`${img.url}-${i}`} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#E1E7EF] bg-[#EEF2F7]">
                  <img
                    src={img.url}
                    alt={img.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#C03221]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* YouTube Video & Shorts Links (auto-converted to privacy-enhanced embeds) */}
        <div className="rounded-xl border border-[#E1E7EF] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142238]">
              <Youtube className="h-4 w-4 text-[#DC2626]" />
              YouTube Video / Shorts Links (Optional)
            </span>
            <span className="text-[11px] text-[#667386]">
              Supports watch?v=, youtu.be/, /shorts/, /live/, &amp; t= timestamps
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={ytInput}
              onChange={(e) => {
                setYtInput(e.target.value);
                if (ytError) setYtError('');
              }}
              placeholder="https://www.youtube.com/watch?v=... or /shorts/..."
              className={`${FIELD_CLASS} flex-1`}
            />
            <button
              type="button"
              onClick={handleAddYtLink}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg bg-[#142238] px-3.5 text-xs font-semibold text-white hover:bg-[#246BFD]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Video
            </button>
          </div>
          {ytError && (
            <p role="alert" className="flex items-start gap-1.5 rounded-lg border border-[#F2C7C2] bg-[#FEF3F2] px-3 py-2 text-xs text-[#991B1B]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C03221]" />
              <span>{ytError}</span>
            </p>
          )}
          {ytLinks.length > 0 && (
            <ul className="space-y-2">
              {ytLinks.map((url) => {
                const item = toYouTubeEmbedUrl(url).item;
                if (!item) return null;
                return (
                  <li
                    key={url}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D8E2F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            item.orientation === 'vertical'
                              ? 'rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-bold text-[#246BFD]'
                              : 'rounded bg-[#142238]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#142238]'
                          }
                        >
                          {item.orientation === 'vertical' ? '9:16 Short' : '16:9 Video'}
                        </span>
                        {item.startSeconds > 0 && (
                          <span className="rounded bg-[#FEF6E4] px-1.5 py-0.5 text-[10px] font-semibold text-[#7A5000]">
                            Starts at {item.startSeconds}s
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] font-semibold text-[#142238] truncate">
                        {item.embedUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setYtLinks((prev) => prev.filter((x) => x !== url))}
                      className="text-[#C03221] hover:underline font-semibold"
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Instagram Video Links (NO direct video files or Stories allowed!) */}
        <div className="rounded-xl border border-[#E1E7EF] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142238]">
              <Instagram className="h-4 w-4 text-[#246BFD]" />
              Instagram Reel / Post Links (Optional · No direct .mp4/.mov files)
            </span>
            <span className="text-[11px] text-[#667386]">
              Supports /reel/, /reels/, /p/, /tv/ (with username); /stories/ rejected
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="url"
              value={igInput}
              onChange={(e) => {
                setIgInput(e.target.value);
                if (igError) setIgError('');
              }}
              placeholder="https://www.instagram.com/reel/SHORTCODE/"
              className={`${FIELD_CLASS} flex-1`}
            />
            <div
              role="group"
              aria-label="Instagram video orientation"
              className="inline-flex h-10 shrink-0 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-0.5"
            >
              <button
                type="button"
                aria-pressed={igOrientation === 'vertical'}
                onClick={() => setIgOrientation('vertical')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  igOrientation === 'vertical'
                    ? 'bg-[#142238] text-white shadow-sm'
                    : 'text-[#526277] hover:text-[#142238]'
                }`}
              >
                <RectangleVertical className="h-3.5 w-3.5" />
                <span>Vertical</span>
              </button>
              <button
                type="button"
                aria-pressed={igOrientation === 'horizontal'}
                onClick={() => setIgOrientation('horizontal')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                  igOrientation === 'horizontal'
                    ? 'bg-[#142238] text-white shadow-sm'
                    : 'text-[#526277] hover:text-[#142238]'
                }`}
              >
                <RectangleHorizontal className="h-3.5 w-3.5" />
                <span>Horizontal</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddIgLink}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg bg-[#142238] px-3.5 text-xs font-semibold text-white hover:bg-[#246BFD]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Reel
            </button>
          </div>
          {igError && (
            <p role="alert" className="flex items-start gap-1.5 rounded-lg border border-[#F2C7C2] bg-[#FEF3F2] px-3 py-2 text-xs text-[#991B1B]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C03221]" />
              <span>{igError}</span>
            </p>
          )}
          {igLinks.length > 0 && (
            <ul className="space-y-2">
              {igLinks.map((url) => {
                const conv = toInstagramEmbedUrl(url);
                const orientation = igOrientations[url] ?? 'vertical';
                return (
                  <li
                    key={url}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D8E2F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            orientation === 'vertical'
                              ? 'rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-bold text-[#246BFD]'
                              : 'rounded bg-[#142238]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#142238]'
                          }
                        >
                          {orientation === 'vertical' ? '9:16 Vertical' : '16:9 Horizontal'}
                        </span>
                        <span className="text-[10px] text-[#0F766E] font-semibold">
                          Auto-converted ({conv.kind === 'reel' ? 'Reel' : conv.kind === 'tv' ? 'TV' : 'Post'})
                        </span>
                      </div>
                      <p className="font-mono text-[11px] font-semibold text-[#142238] truncate">
                        {conv.embedUrl}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div
                        role="group"
                        aria-label={`Orientation for ${url}`}
                        className="inline-flex rounded-md border border-[#CBD5E1] bg-white p-0.5"
                      >
                        <button
                          type="button"
                          aria-pressed={orientation === 'vertical'}
                          onClick={() => setSingleIgOrientation(url, 'vertical')}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            orientation === 'vertical'
                              ? 'bg-[#246BFD] text-white'
                              : 'text-[#526277] hover:text-[#142238]'
                          }`}
                        >
                          Vertical
                        </button>
                        <button
                          type="button"
                          aria-pressed={orientation === 'horizontal'}
                          onClick={() => setSingleIgOrientation(url, 'horizontal')}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            orientation === 'horizontal'
                              ? 'bg-[#246BFD] text-white'
                              : 'text-[#526277] hover:text-[#142238]'
                          }`}
                        >
                          Horizontal
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIgLinks((prev) => prev.filter((x) => x !== url));
                          setIgOrientations((prev) => {
                            const next = { ...prev };
                            delete next[url];
                            return next;
                          });
                        }}
                        className="text-[#C03221] hover:underline font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Google Maps Link Insertion with Live Auto-Converted Embed Preview */}
        <div className="rounded-xl border border-[#E1E7EF] bg-white p-4 space-y-3">
          <label htmlFor="sell-map-url" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142238]">
            <MapPin className="h-4 w-4 text-[#0F766E]" />
            Google Maps Link (standard URL auto-converts to embed)
          </label>
          <input
            id="sell-map-url"
            type="text"
            value={mapUrl}
            onChange={(e) => setMapUrl(e.target.value)}
            placeholder="Paste Google Maps share/place URL or <iframe src='...'> snippet"
            className={FIELD_CLASS}
          />
          {mapsPreview.isShortLinkFallback && (
            <p className="text-[11px] text-[#7A5000] bg-[#FEF6E4] border border-[#F0D59B] rounded-lg px-3 py-2">
              Shortened `maps.app.goo.gl` link detected — preview centers on your locality name while keeping your exact short link on the &quot;Open in Google Maps&quot; button.
            </p>
          )}
          <div className="overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#EEF2F7]">
            <iframe
              src={mapsPreview.embedUrl}
              title="Live Google Maps embed preview"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[220px] w-full border-0"
            />
          </div>
          <a
            href={mapsPreview.openUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#246BFD] hover:underline"
          >
            Test link in Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Contact Information (Hidden until user enquiry) */}
      <div className="border-t border-[#EEF2F7] pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-name" className="block text-xs font-semibold text-[#142238] mb-1.5">
            {role === 'owner' ? 'Owner name *' : 'Dealer / firm name *'}
          </label>
          <input id="sell-name" type="text" {...register('name')} placeholder="Full name or firm" className={FIELD_CLASS} />
          {errors.name && <p className="mt-1 text-xs text-[#C03221]">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-phone" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Indian mobile (+91) * <span className="font-normal text-[#667386]">(hidden publicly)</span>
          </label>
          <input id="sell-phone" type="tel" {...register('phone')} placeholder="98XXXXXXXX" className={`${FIELD_CLASS} tabular-nums`} />
          {errors.phone && <p className="mt-1 text-xs text-[#C03221]">{errors.phone.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sell-email" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Email (optional)
          </label>
          <input id="sell-email" type="email" {...register('email')} placeholder="name@example.com" className={FIELD_CLASS} />
          {errors.email && <p className="mt-1 text-xs text-[#C03221]">{errors.email.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sell-msg" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Property description &amp; highlights *
          </label>
          <textarea
            id="sell-msg"
            rows={4}
            {...register('message')}
            placeholder="Share room configuration, amenities, parking, rules, possession status, or nearby landmarks..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
          />
          {errors.message && <p className="mt-1 text-xs text-[#C03221]">{errors.message.message}</p>}
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#667386] cursor-pointer">
        <input type="checkbox" {...register('consent')} className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]" />
        <span>
          I acknowledge this prototype validates locally, generates a card preview only, does not upload videos or publish live listings, and I have read the{' '}
          <Link href="/privacy-policy" className="underline hover:text-[#142238]">draft privacy policy</Link>.
        </span>
      </label>
      {errors.consent && <p className="text-xs text-[#C03221]">{errors.consent.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-11 rounded-lg bg-[#246BFD] px-6 text-sm font-semibold text-white hover:bg-[#1857D6] transition-colors disabled:opacity-60"
      >
        {isSubmitting ? 'Preparing preview...' : 'Submit & Preview Listing Card (Demo)'}
      </button>

      <p className="flex items-start gap-1.5 text-xs text-[#667386]">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>Do not enter Aadhaar, PAN, bank account numbers, or sensitive documents. Nothing entered here is saved to LocalStorage.</span>
      </p>
    </form>
  );
}
