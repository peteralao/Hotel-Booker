import { pgTable, serial, text, numeric, integer, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roomsTable = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("standard"),
  description: text("description").notNull(),
  pricePerNight: numeric("price_per_night", { precision: 10, scale: 2 }).notNull(),
  capacity: integer("capacity").notNull().default(2),
  size: real("size").notNull().default(30),
  floor: integer("floor").notNull().default(1),
  imageUrl: text("image_url").notNull(),
  images: text("images").array().notNull().default([]),
  amenities: text("amenities").array().notNull().default([]),
  isAvailable: boolean("is_available").notNull().default(true),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRoomSchema = createInsertSchema(roomsTable).omit({ id: true, createdAt: true });
export const updateRoomSchema = insertRoomSchema.partial();
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type UpdateRoom = z.infer<typeof updateRoomSchema>;
export type Room = typeof roomsTable.$inferSelect;
