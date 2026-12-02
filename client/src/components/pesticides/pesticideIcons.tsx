import React from 'react';
import {
  FileText,
  Bug,
  CheckCircle2,
  CloudSun,
  Hand,
  Shirt,
  Wind,
  Eye,
  Footprints,
  ClipboardCheck,
  Users,
  Wrench,
  Droplets,
  Sparkles,
  Clock,
  Lock,
  Package,
  Trash2,
  ShieldAlert,
  Waves,
  Sprout,
  Leaf,
  ShieldCheck,
} from 'lucide-react';
import { PesticideModuleSlug } from '../../data/pesticideSafetyData';

export const getModuleIcon = (slug: PesticideModuleSlug, className = 'w-6 h-6'): React.ReactNode => {
  switch (slug) {
    case 'before-using-pesticides':
      return <ClipboardCheck className={className} />;
    case 'personal-protective-equipment':
      return <ShieldCheck className={className} />;
    case 'safe-application-practices':
      return <Wind className={className} />;
    case 'after-application':
      return <Droplets className={className} />;
    case 'safe-storage-and-disposal':
      return <Lock className={className} />;
    case 'environmental-protection':
      return <Leaf className={className} />;
  }
};

export const getSafetyItemIcon = (itemId: string, className = 'w-5 h-5'): React.ReactNode => {
  switch (itemId) {
    case 'read-label':
      return <FileText className={className} />;
    case 'identify-pest':
      return <Bug className={className} />;
    case 'approved-usage':
      return <CheckCircle2 className={className} />;
    case 'check-weather':
      return <CloudSun className={className} />;
    case 'gloves':
      return <Hand className={className} />;
    case 'clothing':
      return <Shirt className={className} />;
    case 'respirator':
      return <Wind className={className} />;
    case 'goggles':
      return <Eye className={className} />;
    case 'boots':
      return <Footprints className={className} />;
    case 'follow-directions':
      return <ClipboardCheck className={className} />;
    case 'prevent-drift':
      return <Wind className={className} />;
    case 'protect-bystanders':
      return <Users className={className} />;
    case 'inspect-equipment':
      return <Wrench className={className} />;
    case 'clean-equipment':
      return <Droplets className={className} />;
    case 'personal-hygiene':
      return <Sparkles className={className} />;
    case 'waiting-intervals':
      return <Clock className={className} />;
    case 'locked-storage':
      return <Lock className={className} />;
    case 'original-containers':
      return <Package className={className} />;
    case 'responsible-disposal':
      return <Trash2 className={className} />;
    case 'water-sources':
      return <Waves className={className} />;
    case 'living-soil':
      return <Sprout className={className} />;
    case 'pollinators':
      return <Leaf className={className} />;
    default:
      return <ShieldAlert className={className} />;
  }
};
