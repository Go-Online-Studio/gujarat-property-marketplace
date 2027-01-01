import React from 'react';
import {
  AirVent,
  ArrowUpDown,
  Bath,
  BedDouble,
  Blinds,
  Building2,
  Bus,
  Car,
  Cctv,
  CheckCircle2,
  Compass,
  Droplets,
  Dumbbell,
  Flame,
  GraduationCap,
  Hospital,
  LampDesk,
  Microwave,
  Plane,
  Refrigerator,
  Shield,
  ShoppingBag,
  Sofa,
  Sparkles,
  Sun,
  Trees,
  Tv,
  Utensils,
  WashingMachine,
  Wifi,
  Zap,
} from 'lucide-react';
import type { NearbyLocationType } from '@/types/property';

/**
 * Returns a consistent lucide-react icon element matching highlights, amenities, or furnishing items.
 */
export function getFeatureIcon(label: string): React.ReactNode {
  const lower = label.toLowerCase();
  const cls = 'h-4 w-4';

  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet') || lower.includes('broadband')) {
    return <Wifi className={cls} />;
  }
  if (lower.includes('ac') || lower.includes('air') || lower.includes('cooling') || lower.includes('split')) {
    return <AirVent className={cls} />;
  }
  if (lower.includes('cctv') || lower.includes('camera') || lower.includes('surveillance')) {
    return <Cctv className={cls} />;
  }
  if (lower.includes('security') || lower.includes('guard') || lower.includes('gated') || lower.includes('biometric')) {
    return <Shield className={cls} />;
  }
  if (lower.includes('lift') || lower.includes('elevator')) {
    return <ArrowUpDown className={cls} />;
  }
  if (lower.includes('parking') || lower.includes('car') || lower.includes('garage') || lower.includes('two-wheeler') || lower.includes('bay')) {
    return <Car className={cls} />;
  }
  if (lower.includes('gym') || lower.includes('fitness')) {
    return <Dumbbell className={cls} />;
  }
  if (lower.includes('pool') || lower.includes('water') || lower.includes('ro ') || lower.includes('purifier')) {
    return <Droplets className={cls} />;
  }
  if (lower.includes('power') || lower.includes('backup') || lower.includes('generator') || lower.includes('kva') || lower.includes('dg ')) {
    return <Zap className={cls} />;
  }
  if (lower.includes('solar') || lower.includes('light') || lower.includes('sun') || lower.includes('ventilation')) {
    return <Sun className={cls} />;
  }
  if (lower.includes('garden') || lower.includes('park') || lower.includes('lawn') || lower.includes('green') || lower.includes('terrace')) {
    return <Trees className={cls} />;
  }
  if (lower.includes('bed') || lower.includes('mattress')) {
    return <BedDouble className={cls} />;
  }
  if (lower.includes('sofa') || lower.includes('lounge') || lower.includes('seating') || lower.includes('wardrobe') || lower.includes('cupboard')) {
    return <Sofa className={cls} />;
  }
  if (lower.includes('tv') || lower.includes('television')) {
    return <Tv className={cls} />;
  }
  if (lower.includes('fridge') || lower.includes('refrigerator')) {
    return <Refrigerator className={cls} />;
  }
  if (lower.includes('washing') || lower.includes('laundry')) {
    return <WashingMachine className={cls} />;
  }
  if (lower.includes('microwave') || lower.includes('chimney') || lower.includes('oven')) {
    return <Microwave className={cls} />;
  }
  if (lower.includes('gas') || lower.includes('geyser') || lower.includes('stove') || lower.includes('fire')) {
    return <Flame className={cls} />;
  }
  if (lower.includes('meal') || lower.includes('food') || lower.includes('kitchen') || lower.includes('dining') || lower.includes('pantry') || lower.includes('tiffin')) {
    return <Utensils className={cls} />;
  }
  if (lower.includes('desk') || lower.includes('study') || lower.includes('work') || lower.includes('table') || lower.includes('chair')) {
    return <LampDesk className={cls} />;
  }
  if (lower.includes('curtain') || lower.includes('blind') || lower.includes('fan')) {
    return <Blinds className={cls} />;
  }
  if (lower.includes('bath') || lower.includes('washroom') || lower.includes('shower')) {
    return <Bath className={cls} />;
  }
  if (lower.includes('facing') || lower.includes('vastu') || lower.includes('corner') || lower.includes('road')) {
    return <Compass className={cls} />;
  }
  if (lower.includes('clean') || lower.includes('housekeeping') || lower.includes('furnished')) {
    return <Sparkles className={cls} />;
  }

  return <CheckCircle2 className={cls} />;
}

/**
 * Returns a consistent lucide-react icon for nearby landmark types.
 */
export function getNearbyIcon(type: NearbyLocationType): React.ReactNode {
  const cls = 'h-4 w-4';
  switch (type) {
    case 'school':
    case 'college':
      return <GraduationCap className={cls} />;
    case 'hospital':
      return <Hospital className={cls} />;
    case 'transit':
    case 'highway':
      return <Bus className={cls} />;
    case 'airport':
      return <Plane className={cls} />;
    case 'market':
    case 'mall':
      return <ShoppingBag className={cls} />;
    case 'park':
      return <Trees className={cls} />;
    case 'industrial':
    default:
      return <Building2 className={cls} />;
  }
}
