import { Router, type IRouter } from "express";
import { db, roomsTable, bookingsTable } from "@workspace/db";
import { eq, and, gte, lte, notInArray, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/rooms", async (req, res) => {
  try {
    const { type, minPrice, maxPrice, capacity, available, checkIn, checkOut } = req.query;

    let query = db.select().from(roomsTable).$dynamic();

    const conditions = [];

    if (type && typeof type === "string") {
      conditions.push(eq(roomsTable.type, type));
    }

    if (minPrice) {
      conditions.push(gte(roomsTable.pricePerNight, String(minPrice)));
    }

    if (maxPrice) {
      conditions.push(lte(roomsTable.pricePerNight, String(maxPrice)));
    }

    if (capacity) {
      conditions.push(gte(roomsTable.capacity, Number(capacity)));
    }

    if (available === "true") {
      conditions.push(eq(roomsTable.isAvailable, true));
    }

    if (checkIn && checkOut) {
      const bookedRoomIds = await db
        .select({ roomId: bookingsTable.roomId })
        .from(bookingsTable)
        .where(
          and(
            sql`${bookingsTable.checkIn} < ${checkOut}`,
            sql`${bookingsTable.checkOut} > ${checkIn}`,
            sql`${bookingsTable.status} NOT IN ('cancelled', 'checked_out')`
          )
        );
      const bookedIds = bookedRoomIds.map((b) => b.roomId);
      if (bookedIds.length > 0) {
        conditions.push(notInArray(roomsTable.id, bookedIds));
      }
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rooms = await query;

    res.json(
      rooms.map((r) => ({
        ...r,
        pricePerNight: Number(r.pricePerNight),
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to fetch rooms" });
  }
});

router.post("/rooms", async (req, res) => {
  try {
    const { name, type, description, pricePerNight, capacity, size, floor, imageUrl, images, amenities } = req.body;

    if (!name || !type || !description || !pricePerNight || !imageUrl) {
      return res.status(400).json({ error: "validation_error", message: "Missing required fields" });
    }

    const [room] = await db
      .insert(roomsTable)
      .values({
        name,
        type,
        description,
        pricePerNight: String(pricePerNight),
        capacity: capacity ?? 2,
        size: size ?? 30,
        floor: floor ?? 1,
        imageUrl,
        images: images ?? [],
        amenities: amenities ?? [],
        isAvailable: true,
        rating: 0,
        reviewCount: 0,
      })
      .returning();

    res.status(201).json({ ...room, pricePerNight: Number(room.pricePerNight) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to create room" });
  }
});

router.get("/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, id));

    if (!room) {
      return res.status(404).json({ error: "not_found", message: "Room not found" });
    }

    res.json({ ...room, pricePerNight: Number(room.pricePerNight) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to fetch room" });
  }
});

router.put("/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updates: Record<string, unknown> = {};

    const allowed = ["name", "type", "description", "pricePerNight", "capacity", "size", "floor", "imageUrl", "images", "amenities", "isAvailable"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === "pricePerNight") {
          updates[key] = String(req.body[key]);
        } else {
          updates[key] = req.body[key];
        }
      }
    }

    const [room] = await db.update(roomsTable).set(updates).where(eq(roomsTable.id, id)).returning();

    if (!room) {
      return res.status(404).json({ error: "not_found", message: "Room not found" });
    }

    res.json({ ...room, pricePerNight: Number(room.pricePerNight) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to update room" });
  }
});

router.delete("/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(roomsTable).where(eq(roomsTable.id, id));
    res.json({ success: true, message: "Room deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to delete room" });
  }
});

router.get("/rooms/:id/availability", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ error: "validation_error", message: "checkIn and checkOut are required" });
    }

    const conflicts = await db
      .select()
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.roomId, id),
          sql`${bookingsTable.checkIn} < ${checkOut}`,
          sql`${bookingsTable.checkOut} > ${checkIn}`,
          sql`${bookingsTable.status} NOT IN ('cancelled', 'checked_out')`
        )
      );

    res.json({
      available: conflicts.length === 0,
      roomId: id,
      checkIn,
      checkOut,
      conflictingBookings: conflicts.length,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to check availability" });
  }
});

export default router;
