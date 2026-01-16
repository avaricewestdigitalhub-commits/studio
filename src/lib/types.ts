export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  userType: 'rider' | 'driver' | 'agent';
  isVerified?: boolean;
  isSponsored?: boolean;
  isAdmin?: boolean;
  isDeactivated?: boolean;
  earnings?: number;
  theme?: string;
  currency?: 'USD' | 'KES';
  currentLocation?: string;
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

export type Vehicle = {
    id: string;
    driverId: string;
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vehicleType: string;
}

export type Message = {
  id: string;
  rideId: string;
  senderId: string;
  text: string;
  timestamp: any; // Firestore Timestamp
};

export type MessageToAdmin = {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  text: string;
  timestamp: any; // Firestore Timestamp
  isRead: boolean;
};

export type Vendor = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  earnings?: number;
};

export type Product = {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
};

export type Property = {
  id: string;
  agentId: string;
  title: string;
  description: string;
  price: number;
  status: 'For Sale' | 'For Rent';
  location: string;
  imageUrl: string;
};

export type Rating = {
    id: string;
    rideId: string;
    raterId: string;
    rateeId: string;
    ratingValue: number;
    reviewText?: string;
    ratingDate: any; // Firestore Timestamp
};

export type SafetyAlert = {
  id: string;
  rideId: string;
  triggeringUserId: string;
  timestamp: any; // Firestore Timestamp
  location?: string;
};
    
export type DriverDocument = {
    id: string;
    driverId: string;
    documentType: "Driver's License" | "Vehicle Insurance" | "Vehicle Registration" | "Profile Photo";
    fileUrl: string;
    status: 'pending' | 'approved' | 'rejected';
    uploadedAt: any; // Firestore Timestamp
};
