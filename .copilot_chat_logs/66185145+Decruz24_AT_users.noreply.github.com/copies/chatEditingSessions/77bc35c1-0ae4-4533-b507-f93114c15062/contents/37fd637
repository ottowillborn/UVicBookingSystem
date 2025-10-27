import React from "react";
import { Calendar, User, Plus, LogOut, Home } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import type { Booking } from "../types/models";

// Discriminated union for self-documenting, safe props
type BaseHeaderProps = {
  role: string;
  title: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  roomsLoading: boolean;
  roomsError: string | null;
  bookingsLoading: boolean;
  bookingsError: string | null;
  handleLogout: () => void;
  // Whether to show date picker/clock area
  setClock?: boolean;
};

type HeaderWithRoomInfo = BaseHeaderProps & {
  showRoomInfo: true;
  panelBookings: Booking[];
  showMyBookings: boolean;
  setShowMyBookings: (show: boolean) => void;
  setShowBookingModal: (show: boolean) => void;
};

type HeaderWithoutRoomInfo = BaseHeaderProps & {
  showRoomInfo?: false;
  // These are intentionally disallowed in this mode
  panelBookings?: never;
  showMyBookings?: never;
  setShowMyBookings?: never;
  setShowBookingModal?: never;
};

export type PageHeaderProps = HeaderWithRoomInfo | HeaderWithoutRoomInfo;

export function PageHeader(props: PageHeaderProps) {
  const {
    role,
    title,
    selectedDate,
    setSelectedDate,
    roomsLoading,
    roomsError,
    bookingsLoading,
    bookingsError,
    handleLogout,
  } = props;

  const setClock = props.setClock ?? true;
  const showRoomInfo = props.showRoomInfo === true;
  const navigate = useNavigate();
  const homePath = role === 'staff' ? '/bookings/staff' : (role === 'registrar' ? '/bookings/registrar' : '/admin');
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
      {/* Go Home */}
      <button
        onClick={() => navigate(homePath)}
        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
      >
        <Home className="w-4 h-4" />
        Home
      </button>

            {showRoomInfo && 'setShowMyBookings' in props && 'showMyBookings' in props && 'panelBookings' in props && (
                <button
                    onClick={() => props.setShowMyBookings(!props.showMyBookings)}
                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    <User className="w-4 h-4" />
                    {role === 'registrar' || role === 'admin' ? 'All Bookings' : 'My Bookings'} ({props.panelBookings.length})
                </button>
            )}
            
            {showRoomInfo && role === 'staff' && 'setShowBookingModal' in props && (
                <button
                onClick={() => props.setShowBookingModal(true)}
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