import { Router, type IRouter } from "express";
import { db, bookingsTable, roomsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function generateConfirmationCode(): string {
  return "HB" + randomBytes(4).toString("hex").toUpperCase();
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = end.getTime() - start.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

router.get("/bookings", async (req, res) => {
  try {
    const { status, guestEmail } = req.query;

    let bookingsQuery = db
      .select({
        id: bookingsTable.id,
        roomId: bookingsTable.roomId,
        guestName: bookingsTable.guestName,
        guestEmail: bookingsTable.guestEmail,
        guestPhone: bookingsTable.guestPhone,
        checkIn: bookingsTable.checkIn,
        checkOut: bookingsTable.checkOut,
        nights: bookingsTable.nights,
        adults: bookingsTable.adults,
        children: bookingsTable.children,
        totalPrice: bookingsTable.totalPrice,
        status: bookingsTable.status,
        specialRequests: bookingsTable.specialRequests,
        confirmationCode: bookingsTable.confirmationCode,
        createdAt: bookingsTable.createdAt,
        room: roomsTable,
      })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .$dynamic();

    const conditions = [];

    if (status && typeof status === "string") {
      conditions.push(eq(bookingsTable.status, status));
    }

    if (guestEmail && typeof guestEmail === "string") {
      conditions.push(eq(bookingsTable.guestEmail, guestEmail));
    }

    if (conditions.length > 0) {
      bookingsQuery = bookingsQuery.where(and(...conditions));
    }

    const bookings = await bookingsQuery;

    res.json(
      bookings.map((b) => ({
        ...b,
        totalPrice: Number(b.totalPrice),
        room: b.room ? { ...b.room, pricePerNight: Number(b.room.pricePerNight) } : null,
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to fetch bookings" });
  }
});

router.post("/bookings", async (req, res) => {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut, adults, children, specialRequests } = req.body;

    if (!roomId || !guestName || !guestEmail || !guestPhone || !checkIn || !checkOut || !adults) {
      return res.status(400).json({ error: "validation_error", message: "Missing required fields" });
    }

    const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, Number(roomId)));
    if (!room) {
      return res.status(404).json({ error: "not_found", message: "Room not found" });
    }

    const conflicts = await db
      .select()
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.roomId, Number(roomId)),
          sql`${bookingsTable.checkIn} < ${checkOut}`,
          sql`${bookingsTable.checkOut} > ${checkIn}`,
          sql`${bookingsTable.status} NOT IN ('cancelled', 'checked_out')`
        )
      );

    if (conflicts.length > 0) {
      return res.status(409).json({ error: "unavailable", message: "Room is not available for the selected dates" });
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) {
      return res.status(400).json({ error: "validation_error", message: "Check-out must be after check-in" });
    }

    const totalPrice = Number(room.pricePerNight) * nights;

    const [booking] = await db
      .insert(bookingsTable)
      .values({
        roomId: Number(roomId),
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        nights,
        adults: Number(adults),
        children: Number(children ?? 0),
        totalPrice: String(totalPrice),
        status: "confirmed",
        specialRequests: specialRequests ?? null,
        confirmationCode: generateConfirmationCode(),
      })
      .returning();

    const [fullBooking] = await db
      .select({
        id: bookingsTable.id,
        roomId: bookingsTable.roomId,
        guestName: bookingsTable.guestName,
        guestEmail: bookingsTable.guestEmail,
        guestPhone: bookingsTable.guestPhone,
        checkIn: bookingsTable.checkIn,
        checkOut: bookingsTable.checkOut,
        nights: bookingsTable.nights,
        adults: bookingsTable.adults,
        children: bookingsTable.children,
        totalPrice: bookingsTable.totalPrice,
        status: bookingsTable.status,
        specialRequests: bookingsTable.specialRequests,
        confirmationCode: bookingsTable.confirmationCode,
        createdAt: bookingsTable.createdAt,
        room: roomsTable,
      })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, booking.id));

    res.status(201).json({
      ...fullBooking,
      totalPrice: Number(fullBooking.totalPrice),
      room: fullBooking.room ? { ...fullBooking.room, pricePerNight: Number(fullBooking.room.pricePerNight) } : null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to create booking" });
  }
});

router.get("/bookings/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [booking] = await db
      .select({
        id: bookingsTable.id,
        roomId: bookingsTable.roomId,
        guestName: bookingsTable.guestName,
        guestEmail: bookingsTable.guestEmail,
        guestPhone: bookingsTable.guestPhone,
        checkIn: bookingsTable.checkIn,
        checkOut: bookingsTable.checkOut,
        nights: bookingsTable.nights,
        adults: bookingsTable.adults,
        children: bookingsTable.children,
        totalPrice: bookingsTable.totalPrice,
        status: bookingsTable.status,
        specialRequests: bookingsTable.specialRequests,
        confirmationCode: bookingsTable.confirmationCode,
        createdAt: bookingsTable.createdAt,
        room: roomsTable,
      })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, id));

    if (!booking) {
      return res.status(404).json({ error: "not_found", message: "Booking not found" });
    }

    res.json({
      ...booking,
      totalPrice: Number(booking.totalPrice),
      room: booking.room ? { ...booking.room, pricePerNight: Number(booking.room.pricePerNight) } : null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to fetch booking" });
  }
});

router.put("/bookings/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updates: Record<string, unknown> = {};

    const allowed = ["status", "specialRequests", "guestName", "guestEmail", "guestPhone"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const [booking] = await db.update(bookingsTable).set(updates).where(eq(bookingsTable.id, id)).returning();

    if (!booking) {
      return res.status(404).json({ error: "not_found", message: "Booking not found" });
    }

    const [fullBooking] = await db
      .select({
        id: bookingsTable.id,
        roomId: bookingsTable.roomId,
        guestName: bookingsTable.guestName,
        guestEmail: bookingsTable.guestEmail,
        guestPhone: bookingsTable.guestPhone,
        checkIn: bookingsTable.checkIn,
        checkOut: bookingsTable.checkOut,
        nights: bookingsTable.nights,
        adults: bookingsTable.adults,
        children: bookingsTable.children,
        totalPrice: bookingsTable.totalPrice,
        status: bookingsTable.status,
        specialRequests: bookingsTable.specialRequests,
        confirmationCode: bookingsTable.confirmationCode,
        createdAt: bookingsTable.createdAt,
        room: roomsTable,
      })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, id));

    res.json({
      ...fullBooking,
      totalPrice: Number(fullBooking.totalPrice),
      room: fullBooking.room ? { ...fullBooking.room, pricePerNight: Number(fullBooking.room.pricePerNight) } : null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to update booking" });
  }
});

router.post("/bookings/:id/cancel", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [booking] = await db
      .update(bookingsTable)
      .set({ status: "cancelled" })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!booking) {
      return res.status(404).json({ error: "not_found", message: "Booking not found" });
    }

    const [fullBooking] = await db
      .select({
        id: bookingsTable.id,
        roomId: bookingsTable.roomId,
        guestName: bookingsTable.guestName,
        guestEmail: bookingsTable.guestEmail,
        guestPhone: bookingsTable.guestPhone,
        checkIn: bookingsTable.checkIn,
        checkOut: bookingsTable.checkOut,
        nights: bookingsTable.nights,
        adults: bookingsTable.adults,
        children: bookingsTable.children,
        totalPrice: bookingsTable.totalPrice,
        status: bookingsTable.status,
        specialRequests: bookingsTable.specialRequests,
        confirmationCode: bookingsTable.confirmationCode,
        createdAt: bookingsTable.createdAt,
        room: roomsTable,
      })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, id));

    res.json({
      ...fullBooking,
      totalPrice: Number(fullBooking.totalPrice),
      room: fullBooking.room ? { ...fullBooking.room, pricePerNight: Number(fullBooking.room.pricePerNight) } : null,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to cancel booking" });
  }
});

export default router;
