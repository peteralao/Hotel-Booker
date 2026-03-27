import { Router, type IRouter } from "express";

const router: IRouter = Router();

const amenities = [
  { id: 1, name: "Free WiFi", icon: "wifi" },
  { id: 2, name: "Air Conditioning", icon: "wind" },
  { id: 3, name: "Swimming Pool", icon: "waves" },
  { id: 4, name: "Gym", icon: "dumbbell" },
  { id: 5, name: "Spa", icon: "spa" },
  { id: 6, name: "Restaurant", icon: "utensils" },
  { id: 7, name: "Bar & Lounge", icon: "wine" },
  { id: 8, name: "Room Service", icon: "bell" },
  { id: 9, name: "Parking", icon: "car" },
  { id: 10, name: "Concierge", icon: "user-tie" },
  { id: 11, name: "Laundry", icon: "shirt" },
  { id: 12, name: "Business Center", icon: "briefcase" },
  { id: 13, name: "Flat Screen TV", icon: "tv" },
  { id: 14, name: "Mini Bar", icon: "glass" },
  { id: 15, name: "Safe", icon: "lock" },
  { id: 16, name: "Bathtub", icon: "bath" },
  { id: 17, name: "Balcony", icon: "columns" },
  { id: 18, name: "City View", icon: "building" },
  { id: 19, name: "Ocean View", icon: "sunset" },
  { id: 20, name: "King Bed", icon: "bed" },
];

router.get("/amenities", (_req, res) => {
  res.json(amenities);
});

export default router;
