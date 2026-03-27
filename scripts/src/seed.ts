import { db, roomsTable, bookingsTable } from "@workspace/db";

const sampleRooms = [
  {
    name: "Classic Standard Room",
    type: "standard",
    description: "A comfortable and well-appointed room featuring modern amenities and elegant decor. Perfect for business travelers or short stays, with a cozy queen-sized bed and city views.",
    pricePerNight: "149.00",
    capacity: 2,
    size: 28,
    floor: 2,
    imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1571508601891-ca5e7a713859?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe"],
    isAvailable: true,
    rating: 4.2,
    reviewCount: 87,
  },
  {
    name: "Deluxe Garden View",
    type: "deluxe",
    description: "Spacious deluxe room with stunning garden views. Features a king-sized bed, luxurious bathroom with separate shower and bathtub, and a private sitting area.",
    pricePerNight: "249.00",
    capacity: 2,
    size: 42,
    floor: 3,
    imageUrl: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Bathtub", "Balcony", "Room Service"],
    isAvailable: true,
    rating: 4.5,
    reviewCount: 124,
  },
  {
    name: "Executive Suite",
    type: "suite",
    description: "An exquisite suite offering panoramic city views, a separate living room, dining area, and a master bedroom with a king-sized bed. Ideal for extended stays and special occasions.",
    pricePerNight: "449.00",
    capacity: 3,
    size: 75,
    floor: 8,
    imageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Bathtub", "Balcony", "Room Service", "City View", "Concierge"],
    isAvailable: true,
    rating: 4.8,
    reviewCount: 56,
  },
  {
    name: "Royal Penthouse",
    type: "penthouse",
    description: "The pinnacle of luxury living. Our rooftop penthouse spans the entire top floor with breathtaking 360-degree views, a private terrace, heated pool, dedicated butler service, and bespoke furnishings.",
    pricePerNight: "1299.00",
    capacity: 4,
    size: 180,
    floor: 15,
    imageUrl: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Bathtub", "Balcony", "Room Service", "City View", "Ocean View", "Swimming Pool", "Concierge", "Spa"],
    isAvailable: true,
    rating: 4.9,
    reviewCount: 23,
  },
  {
    name: "Standard Twin Room",
    type: "standard",
    description: "A practical and comfortable room with two twin beds, perfect for friends or colleagues traveling together. Features all essential amenities for a pleasant stay.",
    pricePerNight: "169.00",
    capacity: 2,
    size: 30,
    floor: 2,
    imageUrl: "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1571508601891-ca5e7a713859?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Safe"],
    isAvailable: true,
    rating: 4.0,
    reviewCount: 65,
  },
  {
    name: "Deluxe Ocean View",
    type: "deluxe",
    description: "Wake up to stunning ocean panoramas in this beautifully appointed deluxe room. Features a king bed, premium bedding, and a spacious bathroom with designer toiletries.",
    pricePerNight: "329.00",
    capacity: 2,
    size: 45,
    floor: 6,
    imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Bathtub", "Balcony", "Ocean View", "Room Service"],
    isAvailable: true,
    rating: 4.7,
    reviewCount: 98,
  },
  {
    name: "Family Suite",
    type: "suite",
    description: "Spacious family suite designed for comfort and convenience. Features a master bedroom with king bed, a second room with bunk beds for kids, and a shared living area.",
    pricePerNight: "549.00",
    capacity: 5,
    size: 90,
    floor: 4,
    imageUrl: "https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Room Service", "Concierge", "King Bed"],
    isAvailable: true,
    rating: 4.6,
    reviewCount: 41,
  },
  {
    name: "Honeymoon Suite",
    type: "suite",
    description: "A romantic haven designed for couples. Features a canopy king bed, a private jacuzzi on the terrace, champagne on arrival, and exquisite rose petal turndown service.",
    pricePerNight: "699.00",
    capacity: 2,
    size: 68,
    floor: 10,
    imageUrl: "https://images.unsplash.com/photo-1562438668-bcf0ca6578f0?w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1562438668-bcf0ca6578f0?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&auto=format&fit=crop",
    ],
    amenities: ["Free WiFi", "Air Conditioning", "Flat Screen TV", "Mini Bar", "Safe", "Bathtub", "Balcony", "Ocean View", "Room Service", "Spa", "Concierge", "King Bed"],
    isAvailable: true,
    rating: 4.9,
    reviewCount: 34,
  },
];

async function seed() {
  console.log("Seeding database...");

  const existingRooms = await db.select().from(roomsTable);
  if (existingRooms.length > 0) {
    console.log(`Database already has ${existingRooms.length} rooms. Skipping seed.`);
    process.exit(0);
  }

  const rooms = await db.insert(roomsTable).values(sampleRooms).returning();
  console.log(`Inserted ${rooms.length} rooms`);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const twoWeeks = new Date(today);
  twoWeeks.setDate(twoWeeks.getDate() + 14);

  const fmt = (d: Date) => d.toISOString().split("T")[0];

  const sampleBookings = [
    {
      roomId: rooms[0].id,
      guestName: "John Smith",
      guestEmail: "john.smith@example.com",
      guestPhone: "+1 555-0101",
      checkIn: fmt(tomorrow),
      checkOut: fmt(nextWeek),
      nights: 6,
      adults: 2,
      children: 0,
      totalPrice: "894.00",
      status: "confirmed",
      specialRequests: "Non-smoking room please",
      confirmationCode: "HB001A2B3C",
    },
    {
      roomId: rooms[2].id,
      guestName: "Sarah Johnson",
      guestEmail: "sarah.j@example.com",
      guestPhone: "+1 555-0202",
      checkIn: fmt(nextWeek),
      checkOut: fmt(twoWeeks),
      nights: 7,
      adults: 2,
      children: 1,
      totalPrice: "3143.00",
      status: "confirmed",
      specialRequests: "Early check-in if possible",
      confirmationCode: "HB004D5E6F",
    },
  ];

  const bookings = await db.insert(bookingsTable).values(sampleBookings).returning();
  console.log(`Inserted ${bookings.length} bookings`);

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
