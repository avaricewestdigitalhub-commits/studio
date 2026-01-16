export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  userType: 'rider' | 'driver' | 'vendor';
  isVerified?: boolean;
  earnings?: number;
};

export type Ride = {
  id: string;
  riderId: string;
  driverId?: string;
  vehicleId?: string;
  pickupLocation: string;
  dropoffLocation: string;
  requestTime: string; // ISO 8601 format
  startTime?: string;
  endTime?: string;
  status: 'requested' | 'accepted' | 'in progress' | 'completed' | 'cancelled';
  fare: number;
  payoutStatus?: 'pending' | 'completed';
};

export type Product = {
  id: string;
  vendorId: string;
  vendorName: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageHint: string;
};

export type Vendor = {
  id: string;
  userId: string;
  storeName: string;
  storeDescription: string;
};

export type Message = {
  id: string;
  rideId: string;
  senderId: string;
  text: string;
  timestamp: any; // Firestore Timestamp
};

    