import React from "react";
import { Calendar, User, Plus, LogOut } from "lucide-react";

type PageHeaderProps = {
  role: string;
  title: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  showRoomInfo?: boolean;
  roomsLoading: boolean;    
  roomsError: string | null;
  bookingsLoading: boolean;
  bookingsError: string | null;
  panelBookings: any[]; // Replace 'any' with your booking type if available
  showMyBookings: boolean;
  setShowMyBookings: (show: boolean) => void;
  setShowBookingModal: (show: boolean) => void;
  handleLogout: () => void;
  setClock: boolean;
};

export function PageHeader({
  role,
  title,
  selectedDate,
  setSelectedDate,
  showRoomInfo = false,
  roomsLoading,
  roomsError,
  bookingsLoading,
  bookingsError,
  panelBookings,
  showMyBookings,
  setShowMyBookings,
  setShowBookingModal,
  handleLogout,
  setClock = true,
}: PageHeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-screen-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {title}
          </h1>
          <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
            {setClock && (
                <>
                    <Calendar className="w-4 h-4" />
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    {showRoomInfo && roomsLoading && <span className="text-gray-500">Loading rooms…</span>}
                    {showRoomInfo && roomsError && <span className="text-red-600">{roomsError}</span>}
                    {bookingsLoading && <span className="text-gray-500">Loading bookings…</span>}
                    {bookingsError && <span className="text-red-600">{bookingsError}</span>}
                </>
            )}
            {!setClock && (
                <>
                    <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {role === 'registrar'
                            ? 'Registrar User'
                            : role === 'staff'
                                ? 'Staff User'
                                : 'Admin User'}
                    </p>
                </>
            )}
            
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3">

            {showRoomInfo && (
                <button
                    onClick={() => setShowMyBookings(!showMyBookings)}
                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    <User className="w-4 h-4" />
                    {role === 'registrar' || role === 'admin' ? 'All Bookings' : 'My Bookings'} ({panelBookings.length})
                </button>
            )}
            
            {showRoomInfo && role === 'staff' && (
                <button
                onClick={() => setShowBookingModal(true)}
                className="px-3 py-1.5 text-sm bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-lg hover:from-red-600 hover:to-orange-500 transition-colors flex items-center gap-2"
                >
                <Plus className="w-4 h-4" />
                New Booking
                </button>
            )}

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
  );
}