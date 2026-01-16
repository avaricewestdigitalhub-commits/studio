import type { Ride, Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
const getImageHint = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageHint || '';

export const rideHistory: Ride[] = [
  {
    id: 'RIDE001',
    date: '2024-05-20',
    pickup: '123 Main St, New York, NY',
    dropoff: '456 Grand Ave, New York, NY',
    fare: 25.50,
    status: 'Completed',
    driver: { name: 'John D.', avatarUrl: getImage('driver-1') }
  },
  {
    id: 'RIDE002',
    date: '2024-05-18',
    pickup: '789 Broadway, New York, NY',
    dropoff: '101 Park Ave, New York, NY',
    fare: 18.75,
    status: 'Completed',
    driver: { name: 'Jane S.', avatarUrl: getImage('user-2') }
  },
  {
    id: 'RIDE003',
    date: '2024-05-17',
    pickup: '212 5th Ave, New York, NY',
    dropoff: '350 5th Ave, New York, NY',
    fare: 12.00,
    status: 'Cancelled',
    driver: { name: 'Mike R.', avatarUrl: getImage('driver-1') }
  },
   {
    id: 'RIDE004',
    date: '2024-05-21',
    pickup: '1 Wall Street, New York, NY',
    dropoff: 'Central Park West, New York, NY',
    fare: 35.20,
    status: 'In Progress',
    driver: { name: 'Sarah B.', avatarUrl: getImage('user-2') }
  },
];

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

export const userProfile = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatarUrl: getImage('user-1'),
  paymentMethods: [
    { type: 'Visa', last4: '4242', expiry: '12/26' },
    { type: 'MasterCard', last4: '5555', expiry: '08/25' },
  ],
};
