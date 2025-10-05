import React, { useEffect, useState, useMemo } from "react";
import {
  Calendar,
  Trash2,
  User,
  LogOut,
  Loader2,
  X,
  MapPin,
  Clock,
} from "lucide-react";
import { api } from "../lib/api";
import { decodeClaims } from "../lib/auth";
import { useErrorModal } from "../hooks/UseErrorModal";
import { useConfirmModal } from "../hooks/useConfirmModal";

// Different from Booking type as it includes user email and room name
interface AdminBooking {
  id: string;
  title: string;
  date: string;
  time: string;
  endTime: string;
  roomName: string;
  userEmail: string;
}

type Role = "staff" | "registrar" | "admin";

export default function AdminBookingView() {
  //Authentication Check
  const claims = React.useMemo(
    () => decodeClaims(localStorage.getItem("access_token")),
    []
  );
  const role = claims?.permission as Role;

  // Holds ALL fetched bookings
  const [allBookingsRaw, setAllBookingsRaw] = useState<AdminBooking[]>([]);

  // Now holds the filtered list to be displayed.
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Date/Filter state for admin view
  const [filterDate, setFilterDate] = useState<string>("");

  // Helper to format ISO time (HH:MM) from "YYYY-MM-DDT12:00:00.000Z"
  const formatTime = (isoTime: string): string => {
    // Extracts HH:MM part from the ISO string
    return isoTime.substring(11, 16);
  };

  const { showError, ErrorModal } = useErrorModal();
  const { showConfirm, ConfirmModal } = useConfirmModal();

  useEffect(() => {
    // Only proceed with the fetch if the role is 'admin'.
    if (role !== "admin") return;

    let ignore = false;
    (async () => {
      setBookingsLoading(true);
      try {
        const params: any = { includeMasked: "false" };
        // Fetch data
        const { data: rawData } = await api.get<AdminBooking[]>(
          "/bookings/all",
          {
            params,
          }
        );

        //Transformation Step to create 'date', 'time', and 'endTime'
        const processedData: AdminBooking[] = rawData.map((item: any) => {
          // Ensure start_time exists before substring operations
          const dateString = item.start_time
            ? item.start_time.substring(0, 10)
            : "N/A";
          const timeString = item.start_time
            ? formatTime(item.start_time)
            : "N/A";
          const endTimeString = item.end_time
            ? formatTime(item.end_time)
            : "N/A";

          return {
            // Map fields returned from DB
            id: String(item.id), //Booking id
            title: item.title,
            date: dateString,
            time: timeString,
            endTime: endTimeString,
            roomName: item.room_name,
            userEmail: item.user_email,
          } as AdminBooking;
        });

        // Sort the PROCESSED data
        const sortedData = processedData.sort((a, b) => {
          if (a.date < b.date) return -1;
          if (a.date > b.date) return 1;
          if (a.time < b.time) return -1;
          if (a.time > b.time) return 1;
          return 0;
        });

        if (!ignore) setAllBookingsRaw(sortedData);
      } catch (e: any) {
        if (!ignore)
          showError(
            e?.response?.data?.message || "Failed to load all bookings"
          );
      } finally {
        if (!ignore) setBookingsLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [role]);

  //Filter the list whenever filterDate changes.
  const filteredBookings = useMemo(() => {
    // If no filter date, return all
    if (!filterDate) {
      return allBookingsRaw;
    }

    // Filter the raw list to only include bookings matching the selected date
    return allBookingsRaw.filter((booking) => {
      return booking.date === filterDate;
    });
  }, [allBookingsRaw, filterDate]);

  const isFiltered = !!filterDate;

  //Early Exit if not Admin
  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-6 bg-white rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You must be logged in as an administrator to view this page.
          </p>
          <button
            onClick={() => window.location.replace("/")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // The handleDeleteBooking handler must now update allBookingsRaw
  const handleDeleteBooking = async (id: string) => {
    showConfirm(
      "ADMIN ACTION: Are you sure you want to PERMANENTLY delete this booking?",
      "Delete Booking",
      async () => {
        try {
          await api.delete(`/bookings/${id}`);
          setAllBookingsRaw(prev => prev.filter(b => b.id !== id))
          //TODO: add delete functionality once backend supports it
        } catch (e: any) {
          showError(e?.response?.data?.message || "Failed to delete booking", "Delete error");
        }
      }
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.location.replace("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Error Modal */}
      {ErrorModal}
      {/* Confirmation Modal */}
      {ConfirmModal}
      {/* Rest of Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-screen-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              <span className="text-red-500">Admin</span>: All Bookings View
            </h1>
            <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
              <User className="w-4 h-4" />
              Administrator Access
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-4">
        {/* Date Filter Bar */}
        <div className="flex items-center gap-4 mb-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <Calendar className="w-5 h-5 text-gray-500" />
          <div className="flex-1">
            <label
              htmlFor="booking-date-filter"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Filter by Date (Optional)
            </label>
            <input
              id="booking-date-filter"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 text-sm w-full sm:w-auto"
            />
          </div>
          {filterDate && (
            <button
              onClick={() => setFilterDate("")}
              className="p-2 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Clear Filter
            </button>
          )}
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">
            {isFiltered ? `Bookings for ${filterDate}` : "All Bookings"} (
            {filteredBookings.length})
          </h2>

          {bookingsLoading ? (
            <div className="flex items-center justify-center p-8 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading all bookings...
            </div>
          ) : filteredBookings.length === 0 ? (
            <p className="text-gray-500">
              {isFiltered
                ? `No bookings found on ${filterDate}.`
                : "No bookings in the system."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                >
                  <div className="mb-2 sm:mb-0">
                    <p className="font-semibold text-gray-900">
                      {booking.title}
                    </p>
                    <p className="text-sm text-gray-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {booking.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {booking.time} - {booking.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {booking.roomName}
                      </span>
                      <span className="text-xs font-medium text-blue-700 bg-blue-200 px-2 py-0.5 rounded-full">
                        User: {booking.userEmail}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDeleteBooking(booking.id)}
                      className="p-2 text-red-600 bg-white hover:bg-red-100 rounded-lg transition-colors border border-red-300"
                      title="Delete Booking"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
