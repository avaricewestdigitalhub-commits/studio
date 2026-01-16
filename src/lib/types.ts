export type User = {
  name: string;
  email: string;
  avatarUrl: string;
};

export type Ride = {
  id: string;
  date: string;
  pickup: string;
  dropoff: string;
  fare: number;
  status: 'Completed' | 'Cancelled' | 'In Progress';
  driver: {
    name: string;
    avatarUrl: string;
  };
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  imageHint: string;
};
