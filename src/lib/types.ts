
export type User = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
    avatarImageId?: string;
    priorStay?: boolean;
    daysSinceLastStay?: number;
    isAdmin?: boolean;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    gstin?: string;
};
  
export type Staff = {
  id: string;
  name: string;
  email: string;
  role: 'Manager' | 'Housekeeping' | 'Front Desk' | 'Maintenance';
  avatarImageId: string;
};

export type Room = {
    id: string;
    roomNumber: string;
    roomType: string;
    capacity: number;
    pricePerNight: number;
    amenities: string[];
    imageUrls?: string[];
};
  
export type Reservation = {
    id: string;
    userId: string;
    roomId: string;
    checkInDate: string; // Stored as ISO string
    checkOutDate: string; // Stored as ISO string
    numberOfGuests: number;
    totalPrice: number;
    reservationDate: string; // Stored as ISO string
    breakfastIncluded?: boolean;
    dinnerIncluded?: boolean;
};
  
export type GalleryImage = {
    id: string;
    title: string;
    imageUrl: string;
    imageHint?: string;
    linkUrl?: string;
};

export type ServiceRequest = {
    id: string;
    userId: string;
    roomId: string; // Can be Room number, Table number, or 'Pickup'
    requestType: string;
    requestDetails: string;
    requestDate: string;
    status: 'Pending' | 'In Progress' | 'Completed';
    totalPrice?: number;
  };

export type MenuItem = {
    id: string;
    name: string;
    description?: string;
    price: number;
    category: string;
    available: boolean;
    imageUrl?: string;
};

export type Event = {
    id: string;
    name: string;
    date: string; // ISO String
    location: string;
    description: string;
    interestedCount: number;
};

export type TouristAttraction = {
    id: string;
    name: string;
    description: string;
    imageId: string;
    category: 'Nature and wildlife' | 'History and architecture' | 'Other points of interest';
    distance: string;
    directionsUrl: string;
};

export type Notification = {
    id: string;
    userId: string;
    message: string;
    isRead: boolean;
    createdAt: string; // ISO String
    link?: string;
};

export type Invoice = {
    id: string;
    reservationId: string;
    userId: string;
    issuedDate: string; // ISO String
    totalAmount: number;
    pdfUrl?: string;
};
    
