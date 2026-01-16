import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const getImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

export const marketplaceProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Universal Car Charger',
    description: 'Fast-charging USB-C and USB-A car charger for all your devices.',
    price: 19.99,
    imageUrl: getImage('product-1'),
    imageHint: getImageHint('product-1'),
  },
  {
    id: 'PROD002',
    name: 'Magnetic Phone Mount',
    description: 'Securely holds your phone on the dashboard for easy navigation.',
    price: 24.99,
    imageUrl: getImage('product-2'),
    imageHint: getImageHint('product-2'),
  },
  {
    id: 'PROD003',
    name: 'Ergonomic Travel Pillow',
    description: 'Comfort for your neck on long rides or flights.',
    price: 35.00,
    imageUrl: getImage('product-3'),
    imageHint: getImageHint('product-3'),
  },
  {
    id: 'PROD004',
    name: 'Insulated Water Bottle',
    description: 'Keep your drinks cold or hot for hours.',
    price: 29.99,
    imageUrl: getImage('product-4'),
    imageHint: getImageHint('product-4'),
  },
];
