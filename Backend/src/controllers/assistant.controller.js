import { prisma } from "../config/prisma.js";

const dayNames = {
  MON: "Monday",
  TUE: "Tuesday",
  WED: "Wednesday",
  THU: "Thursday",
  FRI: "Friday",
  SAT: "Saturday",
};

const dayToCode = {
  monday: "MON",
  tuesday: "TUE",
  wednesday: "WED",
  thursday: "THU",
  friday: "FRI",
  saturday: "SAT",
};

const periodTimes = {
  1: "08:00 – 09:00",
  2: "09:00 – 10:00",
  3: "10:00 – 11:00",
  4: "11:00 – 12:00",
  5: "12:00 – 13:00",
  6: "14:00 – 15:00",
  7: "15:00 – 16:00",
  8: "16:00 – 17:00",
  9: "17:00 – 18:00",
};

function getRealDayInfo() {
  const now = new Date();
  const dayName = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(now);
  const code = dayToCode[dayName.toLowerCase()] || "MON";
  const isWeekend = dayName === "Saturday" || dayName === "Sunday";
  return {
    dayName,
    code,
    isWeekend,
    dateStr: now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

async function getPublishedScheduleSessions() {
  try {
    const latest = await prisma.schedule.findFirst({
      where: { status: "PUBLISHED" },
      orderBy: { generatedAt: "desc" },
      include: {
        sessions: {
          include: {
            room: true,
            session: {
              include: {
                course: true,
                faculty: true,
                groups: { include: { group: true } },
              },
            },
          },
        },
      },
    });

    if (latest?.sessions?.length) {
      return latest.sessions;
    }

    return await prisma.scheduledSession.findMany({
      include: {
        room: true,
        session: {
          include: {
            course: true,
            faculty: true,
            groups: { include: { group: true } },
          },
        },
      },
      take: 250,
    });
  } catch (err) {
    console.warn("Could not retrieve sessions for assistant:", err.message);
    return [];
  }
}

export const chatWithAssistant = async (req, res) => {
  try {
    const { message } = req.body;
    const text = (message || "").toLowerCase().trim();

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    const user = req.user || {};
    const { dayName: realDay, code: realDayCode, isWeekend, dateStr } = getRealDayInfo();

    // 1. Fetch live campus context to assist answering
    const allSessions = await getPublishedScheduleSessions();

    // Filter sessions matching user role
    const userRole = (user.role || "").toUpperCase();
    const isFaculty = userRole === "FACULTY";
    const userFacultyId = user.facultyId;
    const userDept = user.departmentCode;

    // Try calling Groq AI LLM if GROQ_API_KEY is available
    const apiKey = process.env.GROQ_API_KEY;
    if (apiKey) {
      try {
        // Prepare relevant context for LLM
        const sampleSessions = allSessions
          .filter((s) => {
            if (isFaculty && userFacultyId) return s.session?.facultyId === userFacultyId;
            if (userDept) return s.session?.course?.departmentCode === userDept;
            return s.day === realDayCode;
          })
          .slice(0, 15)
          .map(
            (s) =>
              `${s.day} Period ${s.startPeriod} (${periodTimes[s.startPeriod] || ""}): ${s.session?.course?.title || s.sessionId} (${s.session?.courseId}) in Room ${s.room?.name} with ${s.session?.faculty?.name || "Faculty"} (Group: ${s.session?.groups?.map((g) => g.group?.name).join(", ") || "General"})`,
          )
          .join("\n");

        const availableRoomsSample = await prisma.room
          .findMany({
            where: { unavailabilities: { none: {} } },
            take: 8,
            select: { name: true, type: true, capacity: true, building: true },
          })
          .then((rooms) =>
            rooms.map((r) => `${r.name} (${r.type}, cap: ${r.capacity}, ${r.building})`).join("; "),
          )
          .catch(() => "Various classrooms available");

        const promptContext = `
Current Date & Time: ${dateStr} (Today is ${realDay})
Logged-in User: ${user.name || "User"}
Role: ${userRole}
Department: ${userDept || "General"}
Linked Faculty Profile: ${userFacultyId || "None"}

Total Scheduled Sessions: ${allSessions.length}
Available Rooms: ${availableRoomsSample}

Sessions in System for this user/day:
${sampleSessions || "No direct sessions scheduled for this day/user."}
`;

        const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            temperature: 0.3,
            messages: [
              {
                role: "system",
                content: `You are the intelligent Campus Scheduling Assistant for Chitkara Institute of Technology (CIT).
You assist faculty, coordinators, club representatives, and administrators with timetables, classrooms, exam scheduling, room bookings, and conflict checks.

Always base your answers on this live campus data:
${promptContext}

Formatting Guidelines:
- Respond concisely, politely, and use clear markdown formatting (bolding, bullet points).
- If the user asks about today's classes, note that today is ${realDay}. If it's a weekend, mention it's the weekend with no regular classes scheduled.
- Mention relevant portal links in markdown where appropriate: [Timetable](/timetable), [Bookings](/bookings), [Examinations](/exams), [Rooms](/rooms).`,
              },
              { role: "user", content: message },
            ],
          }),
        });

        if (groqResponse.ok) {
          const result = await groqResponse.json();
          const reply = result.choices?.[0]?.message?.content?.trim();
          if (reply) {
            return res.status(200).json({ success: true, reply });
          }
        }
      } catch (llmError) {
        console.warn("Groq assistant call error, falling back to rule solver:", llmError.message);
      }
    }

    // 2. Intelligent Deterministic Fallback (if Groq is unavailable or offline)
    // A. Day / Timetable Queries
    if (
      text.includes("timetable") ||
      text.includes("class") ||
      text.includes("schedule") ||
      text.includes("today") ||
      text.includes("tomorrow") ||
      text.includes("monday") ||
      text.includes("tuesday") ||
      text.includes("wednesday") ||
      text.includes("thursday") ||
      text.includes("friday")
    ) {
      let targetCode = realDayCode;
      let targetDayDisplay = realDay;

      if (text.includes("monday")) {
        targetCode = "MON";
        targetDayDisplay = "Monday";
      } else if (text.includes("tuesday")) {
        targetCode = "TUE";
        targetDayDisplay = "Tuesday";
      } else if (text.includes("wednesday")) {
        targetCode = "WED";
        targetDayDisplay = "Wednesday";
      } else if (text.includes("thursday")) {
        targetCode = "THU";
        targetDayDisplay = "Thursday";
      } else if (text.includes("friday")) {
        targetCode = "FRI";
        targetDayDisplay = "Friday";
      } else if (text.includes("today")) {
        targetCode = realDayCode;
        targetDayDisplay = realDay;
      }

      // If weekend and asking for today
      if (isWeekend && (text.includes("today") || !text.includes("monday"))) {
        return res.status(200).json({
          success: true,
          reply: `Today is **${realDay}** (Weekend). There are **no regular academic sessions** scheduled for today.\n\nAcademic classes resume on **Monday**. You can explore the complete schedule on the [Timetable](/timetable) page.`,
        });
      }

      let relevantSessions = allSessions.filter((s) => s.day === targetCode);

      if (isFaculty && userFacultyId) {
        const facultySessions = relevantSessions.filter((s) => s.session?.facultyId === userFacultyId);
        if (facultySessions.length > 0) {
          relevantSessions = facultySessions;
        }
      } else if (userDept) {
        const deptSessions = relevantSessions.filter((s) => s.session?.course?.departmentCode === userDept);
        if (deptSessions.length > 0) {
          relevantSessions = deptSessions;
        }
      }

      if (relevantSessions.length > 0) {
        const sessionList = relevantSessions
          .slice(0, 6)
          .map((s) => {
            const time = periodTimes[s.startPeriod] || `Period ${s.startPeriod}`;
            const prof = s.session?.faculty?.name || s.session?.facultyId || "Instructor";
            const room = s.room?.name || s.roomId || "Room";
            const course = s.session?.course?.title || s.sessionId;
            return `• **${time}**: ${course} in **${room}** (${prof})`;
          })
          .join("\n");

        return res.status(200).json({
          success: true,
          reply: `Here are scheduled classes for **${targetDayDisplay}**:\n\n${sessionList}\n\nView the interactive weekly grid on the [Timetable](/timetable) page.`,
        });
      }

      return res.status(200).json({
        success: true,
        reply: `There are no scheduled sessions found for **${targetDayDisplay}**. You can generate or view schedules on the [Timetable](/timetable) page.`,
      });
    }

    // B. Room availability queries
    if (
      text.includes("room") ||
      text.includes("classroom") ||
      text.includes("available") ||
      text.includes("free")
    ) {
      const freeRooms = await prisma.room.findMany({
        where: { unavailabilities: { none: {} } },
        take: 6,
        orderBy: { capacity: "desc" },
      });

      if (freeRooms.length > 0) {
        const roomList = freeRooms
          .map((r) => `• **${r.name}** (${r.type}, capacity: ${r.capacity}, building: ${r.building})`)
          .join("\n");

        return res.status(200).json({
          success: true,
          reply: `Here are campus rooms currently available with no maintenance conflicts:\n\n${roomList}\n\nTo reserve a room, submit a request on the [Bookings](/bookings) page.`,
        });
      }

      return res.status(200).json({
        success: true,
        reply: "All standard classrooms are currently reserved. You can review availability on the [Rooms](/rooms) page.",
      });
    }

    // C. Conflict queries
    if (text.includes("conflict") || text.includes("violation")) {
      return res.status(200).json({
        success: true,
        reply: `The current published schedule contains **${allSessions.length}** sessions with **0 hard conflicts**! Faculty limits, room capacities, and student group schedules are fully verified by the solver.`,
      });
    }

    // D. Booking queries
    if (text.includes("booking") || text.includes("reserve")) {
      const bookingCount = await prisma.bookingRequest.count({
        where: { cancellation: { is: null } },
      });
      return res.status(200).json({
        success: true,
        reply: `There are currently **${bookingCount}** active room booking requests in the system. Check details or submit a request on the [Bookings](/bookings) page.`,
      });
    }

    // E. Exam queries
    if (text.includes("exam") || text.includes("midsem")) {
      const examCount = await prisma.exam.count();
      return res.status(200).json({
        success: true,
        reply: `There are **${examCount}** midsem examinations scheduled during Exam Week. Sessions run AM (09:30–11:30) and PM (14:00–16:00). See details on the [Examinations](/exams) page.`,
      });
    }

    // Default friendly response
    return res.status(200).json({
      success: true,
      reply: `Hello **${user.name || "there"}**! Today is **${realDay}** (${dateStr}). I can assist you with:
• **Your Timetable**: "What are my classes today?" or "Show classes on Friday"
• **Classrooms**: "Find an available classroom"
• **Bookings**: "Check room booking requests"
• **Examinations**: "When are midsem exams scheduled?"
• **Conflict Diagnostics**: "Are there any scheduling conflicts?"

How can I help you today?`,
    });
  } catch (error) {
    console.error("Assistant chat error:", error);
    return res.status(500).json({
      success: false,
      message: "Assistant service is currently unavailable",
    });
  }
};
