import React, { useEffect, useState, useMemo } from "react";
import {
  // Calendar,
  // Trash2,
  User,
  LogOut,
  // Loader2,
  // X,
  // MapPin,
  // Clock,
} from "lucide-react";
import { api } from "../lib/api";
import { decodeClaims } from "../lib/auth";
import { useErrorModal } from "../hooks/UseErrorModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { BookingListView } from "./BookingsList";

// Different from Booking type as it includes user email and room name
interface AdminBooking {
  id: string;
  title: string;
  room_name: string;
  user_email: string;
  active: boolean;
  start_time: string;
  end_time: string;
  day: string; 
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
  // const [bookingsLoading, setBookingsLoading] = useState(false);
  // const [bookingsError, setBookingsError] = useState<string | null>(null);

  // Date/Filter state for admin view
  // const [filterDate, setFilterDate] = useState<string>("");

  const asBool = (v: any) => v === true || v === 'true' || v === 1;

  // Helper to format ISO time (HH:MM) from "YYYY-MM-DDT12:00:00.000Z"
 const formatTime = (isoTime: string): string => isoTime.substring(0, 5);

const { showError, ErrorModal } = useErrorModal();
  const { showConfirm, ConfirmModal } = useConfirmModal();

 async function fetchBookings() {
  const params: any = { includeMasked: "false" };
  const { data: rawData } = await api.get<AdminBooking[]>(
    "/bookings/all",
    { params }
  );

  const processedData: AdminBooking[] = rawData.map((item: any) => {
    const dateString = item.start_time ? item.start_time.substring(0, 10) : "N/A";
    const timeString = item.start_time ? formatTime(item.start_time) : "N/A";
    const endTimeString = item.end_time ? formatTime(item.end_time) : "N/A";

    return {
      id: String(item.id),
      title: item.title,
      room_name: item.room_name,
      user_email: item.user_email,
      active: asBool(item.active),
      start_time: timeString,
      end_time: endTimeString,
      day: dateString,
      
    } as AdminBooking;
  });

  // Sort the processed data
  return processedData.sort((a, b) => {
    if (a.day < b.day) return -1;
    if (a.day > b.day) return 1;
    if (a.start_time < b.start_time) return -1;
    if (a.start_time > b.start_time) return 1;
    return 0;
  });
}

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
  // const handleDeleteBooking = async (id: string) => {
  //   showConfirm(
    //   "ADMIN ACTION: Are you sure you want to PERMANENTLY delete this booking?",
    //   "Delete Booking",
    //   async () => {
    //     try {
    //       await api.delete(`/bookings/${id}`);
    //       setAllBookingsRaw(prev => prev.filter(b => b.id !== id))
    //       //TODO: add delete functionality once backend supports it
    //     } catch (e: any) {
    //       showError(e?.response?.data?.message || "Failed to delete booking", "Delete error");
    //     }
    //   }
    // );
  // };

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
        <BookingListView
          title="Bookings"
          fetchBookings={fetchBookings}
          filterFn={(bookings, filterDate) =>
            filterDate ? bookings.filter(b => b.day === filterDate) : bookings
          }
          // onDeleteBooking={handleDeleteBooking}
        />
      </main>
    </div>
  );
}
