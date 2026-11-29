
import {
  createBookingRequest,
  getBookingRequests,
  getBookingRequestById,
} from "../services/booking.service.js";
import { parseBookingRequestText } from "../services/bookingParser.service.js";

export const parseBookingRequest = async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (!text || text.length > 4000) {
    return res.status(400).json({
      success: false,
      message: "Enter a request between 1 and 4000 characters.",
    });
  }

  try {
    const draft = await parseBookingRequestText(text);
    return res.status(200).json({ success: true, data: draft });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Booking request parsing error:", error);
    return res.status(502).json({
      success: false,
      message: "The booking parser is temporarily unavailable.",
    });
  }
};

// Submit a booking request
export const submitBooking = async (req, res) => {
  try {
    const {
      requestedCategory,
      title,
      attendance,
      durationPeriods,
      windows,
      roomTypes,
      needs,
      requestedRoomId,
      seriesId,
      rawText,
      mandatoryGroupIds,
      departmentCode,
      requester,
    } = req.body;

    if (
      !requestedCategory ||
      !title ||
      !Number.isInteger(attendance) ||
      attendance <= 0 ||
      !Number.isInteger(durationPeriods) ||
      durationPeriods <= 0 ||
      !windows
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details (title, attendance, duration, date/time)",
      });
    }

    // Validate requestedRoomId if provided
    let finalRoomId = null;
    if (requestedRoomId && typeof requestedRoomId === "string" && requestedRoomId.trim()) {
      const room = await prisma.room.findUnique({
        where: { id: requestedRoomId.trim() },
      });
      if (room) {
        finalRoomId = room.id;
      } else {
        const roomByName = await prisma.room.findFirst({
          where: {
            OR: [
              { id: { equals: requestedRoomId.trim(), mode: "insensitive" } },
              { name: { contains: requestedRoomId.trim(), mode: "insensitive" } },
            ],
          },
        });
        if (roomByName) {
          finalRoomId = roomByName.id;
        } else {
          return res.status(400).json({
            success: false,
            message: `Room "${requestedRoomId}" does not exist. Please select a valid campus room (e.g. SH-1, SH-2, AUD, LH-1) or leave it empty to let the system assign a room.`,
          });
        }
      }
    }

    // Validate departmentCode
    let finalDeptCode = null;
    const deptToCheck = departmentCode || req.user.departmentCode;
    if (deptToCheck && typeof deptToCheck === "string" && deptToCheck.trim()) {
      const dept = await prisma.department.findUnique({
        where: { code: deptToCheck.trim().toUpperCase() },
      });
      if (dept) {
        finalDeptCode = dept.code;
      }
    }

    const booking = await createBookingRequest({
      requester: requester || req.user.name,
      role: req.user.role,
      departmentCode: finalDeptCode,
      requestedCategory,
      title,
      attendance,
      durationPeriods,
      windows,
      roomTypes,
      needs,
      requestedRoomId: finalRoomId,
      seriesId,
      rawText,
      mandatoryGroupIds,
    });

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Submit booking error:", error);

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to submit booking request",
    });
  }
};

// Get booking requests
export const listBookings = async (req, res) => {
  try {
    const filters =
      req.user.role === "ADMIN"
        ? {}
        : { requester: req.user.name };

    const bookings = await getBookingRequests(filters);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("List bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve booking requests",
    });
  }
};

// Get a booking request by ID
export const getBookingDetails = async (req, res) => {
  try {
    const booking = await getBookingRequestById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking request not found",
      });
    }

    // Non-admin users can only view their own requests
    if (
      req.user.role !== "ADMIN" &&
      booking.requester !== req.user.name
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot view this booking request",
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Booking details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve booking details",
    });
  }
};
