import React from 'react';
import {
  Armchair,
  Baby,
  BookOpen,
  Car,
  Dumbbell,
  Footprints,
  Gamepad2,
  Laptop,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Tv,
  UtensilsCrossed,
  Watch,
} from 'lucide-react';

const ICON_MAP = {
  Tv,
  Smartphone,
  Laptop,
  Shirt,
  Footprints,
  Watch,
  Sparkles,
  UtensilsCrossed,
  Armchair,
  ShoppingBasket,
  Dumbbell,
  Car,
  Gamepad2,
  Baby,
  BookOpen,
};

export default function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const IconComponent = ICON_MAP[name] || Tv;
  return <IconComponent className={className} />;
}
