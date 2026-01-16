export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  userType: 'rider' | 'driver';
};

export type Ride = {
  id: string;
  riderId: string;
  driverId: string;
  vehicleId: string;
  pickupLocation: string;
  dropoffLocation: string;
  requestTime: string; // ISO 8601 format
  startTime?: string;
  endTime?: string;
  status: 'requested' | 'accepted' | 'in progress' | 'completed' | 'cancelled';
  fare: number;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageHint: string;
};
