import { Router, type IRouter } from "express";
import { db, bookingsTable, roomsTable } from "@workspace/db";
import { eq, sql, count, sum } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats", async (req, res) => {
  try {
    const [roomStats] = await db
      .select({
        totalRooms: count(),
        availableRooms: sql<number>`SUM(CASE WHEN ${roomsTable.isAvailable} = true THEN 1 ELSE 0 END)::int`,
      })
      .from(roomsTable);

    const [bookingStats] = await db
      .select({
        totalBookings: count(),
        pendingBookings: sql<number>`SUM(CASE WHEN ${bookingsTable.status} = 'pending' THEN 1 ELSE 0 END)::int`,
        confirmedBookings: sql<number>`SUM(CASE WHEN ${bookingsTable.status} = 'confirmed' THEN 1 ELSE 0 END)::int`,
        checkedInBookings: sql<number>`SUM(CASE WHEN ${bookingsTable.status} = 'checked_in' THEN 1 ELSE 0 END)::int`,
        cancelledBookings: sql<number>`SUM(CASE WHEN ${bookingsTable.status} = 'cancelled' THEN 1 ELSE 0 END)::int`,
        totalRevenue: sql<number>`COALESCE(SUM(CASE WHEN ${bookingsTable.status} != 'cancelled' THEN ${bookingsTable.totalPrice}::numeric ELSE 0 END), 0)`,
      })
      .from(bookingsTable);

    const totalRooms = Number(roomStats?.totalRooms ?? 0);
    const availableRooms = Number(roomStats?.availableRooms ?? 0);
    const totalBookings = Number(bookingStats?.totalBookings ?? 0);
    const confirmedBookings = Number(bookingStats?.confirmedBookings ?? 0);
    const checkedInBookings = Number(bookingStats?.checkedInBookings ?? 0);

    const activeBookings = confirmedBookings + checkedInBookings;
    const averageOccupancy = totalRooms > 0 ? Math.round((activeBookings / totalRooms) * 100) : 0;

    res.json({
      totalRooms,
      availableRooms,
      totalBookings,
      pendingBookings: Number(bookingStats?.pendingBookings ?? 0),
      confirmedBookings,
      checkedInBookings,
      cancelledBookings: Number(bookingStats?.cancelledBookings ?? 0),
      totalRevenue: Number(bookingStats?.totalRevenue ?? 0),
      averageOccupancy,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "internal_error", message: "Failed to fetch stats" });
  }
});

export default router;
