
import
  {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
  } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";

import ProtectedRoute from "./components/common/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyDashboard from "./pages/faculty/FacultyDashBoard";
import CoordinatorDashboard from "./pages/coordinate/CoordinatorDashboard";
import ClubDashboard from "./pages/club/ClubDashboard";

import Timetable from "./pages/Timetable";
import Bookings from "./pages/Bookings";
import Exams from "./pages/Exams";
import Rescheduling from "./pages/Rescheduling";
import Rooms from "./pages/Rooms";
import Assistant from "./pages/Assistant";

function App()
{
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Authenticated Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          {/* Role-specific dashboards */}
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["FACULTY", "ADMIN"]} />}>
            <Route path="/faculty" element={<FacultyDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["COORDINATOR"]} />}>
            <Route path="/coordinator" element={<CoordinatorDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["CLUB_REP"]} />}>
            <Route path="/club" element={<ClubDashboard />} />
          </Route>

          {/* Shared routes with specific permissions */}
          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "FACULTY", "COORDINATOR"]} />}>
            <Route path="/timetable" element={<Timetable />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "FACULTY", "COORDINATOR", "CLUB_REP"]} />}>
            <Route path="/bookings" element={<Bookings />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "FACULTY"]} />}>
            <Route path="/exams" element={<Exams />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "COORDINATOR"]} />}>
            <Route path="/rescheduling" element={<Rescheduling />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "COORDINATOR", "CLUB_REP"]} />}>
            <Route path="/rooms" element={<Rooms />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["ADMIN", "FACULTY", "COORDINATOR", "CLUB_REP"]} />}>
            <Route path="/assistant" element={<Assistant />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
