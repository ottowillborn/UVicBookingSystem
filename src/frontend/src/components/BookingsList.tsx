import React, { useEffect, useState, useMemo, use } from "react";
import { Calendar, Trash2, Loader2, X, MapPin, Clock } from "lucide-react";
import { api } from '../lib/api';           
import { useErrorModal } from "../hooks/UseErrorModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import EditBookingModal from './EditBookingModal';
import { Booking, Room } from '../types/models';

export interface BookingListViewProps<T> {
  fetchBookings: () => Promise<T[]>;
  fetchRooms?: () => Promise<T[]>;
  filterFn?: (bookings: T[], filterDate: string) => T[];
  title?: string;
  renderBooking?: (booking: T) => React.ReactNode;
  onDeleteBooking?: (id: string) => Promise<void>;
  onEditBooking?: (booking: T) => void;
}

function timeStringToDate(timeStr: string) {
  const [hour, minute] = timeStr.split(":");
  const now = new Date();
  now.setHours(Number(hour), Number(minute), 0, 0);
  return now;
}



// const TIME_SLOTS = [
//   '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
//   '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
//   '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
// ];

export function BookingListView<T extends { id: string; day?: string; active?: boolean }>(
  {
    fetchBookings,
    fetchRooms,
    filterFn,
    title = "Bookings",
    renderBooking,
    onDeleteBooking,
    onEditBooking,
  }: BookingListViewProps<T>
) {
  // Get bookings variables
  const [allBookings, setAllBookings] = useState<T[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  // Calander variables
  const [filterDate, setFilterDate] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  // Modal variables
  const { showError, ErrorModal } = useErrorModal();
  const { showConfirm, ConfirmModal } = useConfirmModal();  
  // const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  // Room Variables
  // const [rooms, setRooms] = useState<Room[]>([]);
  // const [roomsLoading, setRoomsLoading] = useState(false);
  // const [roomsError, setRoomsError] = useState<string | null>(null);

  const handleDeleteBooking = async (id: string) => {
    showConfirm(
      "Are you sure you want to PERMANENTLY delete this booking?",
      "Delete Booking",
      async () => {
        try {
          await api.delete(`/bookings/${id}`);
          const updatedBookings = await fetchBookings();
          setAllBookings(updatedBookings);
        } catch (e: any) {
          showError(e?.response?.data?.message || "Failed to delete booking", "Delete error");
        }
      }
    );
  };

  const timeFmt = new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,                // force "2:30 PM"
  });

  const dateFmt = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',            // "Fri"
    month: 'short',              // "Oct"
    day: 'numeric',              // "3"
    year: 'numeric',             // "2025"
  });

  // const handleUpdateBooking = async () => {
  //     if (!editingBooking) return;
  //     try {
  //       await api.put(`/bookings/${editingBooking.id}`, {
  //         day: selectedDate,
  //         start_time: editingBooking.start_time,
  //         end_time: editingBooking.end_time,
  //         title: editingBooking.title,
  //         room_id: Number(editingBooking.room_id),
  //         id: Number(editingBooking.user_id),
  //         active: editingBooking.active,
  //       });
  
  //       await refetchBookingsForDay();
  //       setEditingBooking(null);
  //     } catch (e: any) {
  //       console.error('Update booking failed:', e?.response?.data || e);
  //       showError('Failed to update booking', "Update error");
  //     }
  //   };

  // Get room data
  // useEffect(() => {
  //   let ignore = false;
  //   (async () => {
  //     setRoomsLoading(true);
  //     setRoomsError(null);
  //     try {
  //       const { data } = await api.get<Room[]>('/rooms');
  //       if (!ignore) setRooms(data);
  //     } catch (e: any) {
  //       if (!ignore) setRoomsError(e?.response?.data?.message ?? 'Failed to load rooms');
  //     } finally {
  //       if (!ignore) setRoomsLoading(false);
  //     }
  //   })();
  //   return () => { ignore = true; };
  // }, [fetchRooms]);
  
  // Get Bookings data
  useEffect(() => {
    let ignore = false;
    (async () => {
      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const data = await fetchBookings();
        if (!ignore) setAllBookings(data);
      } catch (e: any) {
        if (!ignore) setBookingsError(e?.message || "Failed to load bookings");
      } finally {
        if (!ignore) setBookingsLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    let bookings = allBookings;
    if (filterFn) bookings = filterFn(bookings, filterDate);
    else if (filterDate) bookings = bookings.filter((b: any) => b.day === filterDate);

    if (activeFilter === "active") bookings = bookings.filter(b => b.active);
    if (activeFilter === "inactive") bookings = bookings.filter(b => !b.active);

    return bookings;
  }, [allBookings, filterDate, filterFn, activeFilter]);

  const isFiltered = !!filterDate;

  return (
    <>
        {/* Modals */}
        {ErrorModal}
        {ConfirmModal}
        {/* {editingBooking && (
          <EditBookingModal
            editingBooking={editingBooking}
            rooms={rooms}
            TIME_SLOTS={TIME_SLOTS}
            onClose={() => setEditingBooking(null)}
            onUpdate={handleUpdateBooking}
            setEditingBooking={setEditingBooking}
          />
        )} */}
        {/* Date Filter Bar */}
        <div className="flex items-center gap-4 mb-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <Calendar className="w-5 h-5 text-gray-500" />
          <div className="flex-1">
            <label htmlFor="booking-date-filter" className="block text-xs font-medium text-gray-700 mb-1">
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
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <select
              value={activeFilter}
              onChange={e => setActiveFilter(e.target.value as "all" | "active" | "inactive")}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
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
          {isFiltered ? `${title} for ${filterDate}` : `All ${title}`} ({filteredBookings.length})
          </h2>

          {bookingsError && (
          <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">
              <span className="font-medium">Error:</span> {bookingsError}
          </div>
          )}

          {bookingsLoading ? (
          <div className="flex items-center justify-center p-8 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading bookings...
          </div>
          ) : filteredBookings.length === 0 ? (
          <p className="text-gray-500">
              {isFiltered
              ? `No bookings found on ${filterDate}.`
              : "No bookings in the system."}
          </p>
          ) : (
            <div className="space-y-3">
            {filteredBookings.map((booking) =>
              renderBooking ? (
              renderBooking(booking)
              ) : (
                <div
                key={booking.id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg border
                  ${booking.active
                  ? "bg-blue-50 border-blue-200"
                  : "bg-gray-100 border-gray-300"
                  }
                  hover:bg-blue-100 transition-colors`
                }
                >
                <div className="mb-2 sm:mb-0 flex items-center gap-2">
                    {/* Status Icon */}
                    {booking.active ? (
                    <span title="Active">
                      {/* Use a filled circle for active */}
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="8" />
                      </svg>
                    </span>
                    ) : (
                    <span title="Inactive">
                      {/* Use a minus icon for inactive */}
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                    )}
                    <p className="font-semibold text-gray-900">{(booking as any).title}</p>
                </div>
                <div className="mb-2 sm:mb-0">
                  <p className="font-semibold text-gray-900">{(booking as any).title}</p>
                  <p className="text-sm text-gray-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {dateFmt.format(new Date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeFmt.format(timeStringToDate((booking as any).start_time))} – {timeFmt.format(timeStringToDate((booking as any).end_time))}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {(booking as any).room_name}
                  </span>
                  <span className="text-xs font-medium text-blue-700 bg-blue-200 px-2 py-0.5 rounded-full">
                    User: {(booking as any).user_email}
                  </span>
                  </p>
                </div>
                <div className="flex gap-3">
                  {/* <button
                    onClick={() => {setEditingBooking(editingBooking)}}
                    className="p-2 text-blue-600 bg-white hover:bg-blue-100 rounded-lg transition-colors border border-blue-300"
                    title="Edit Booking"
                    disabled={!booking.active}
                  >
                    Pencil icon (Lucide)
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                    </svg>
                  </button> */}
                  {booking.active ? (
                    <button
                      onClick={() =>
                        (onDeleteBooking ?? handleDeleteBooking)(booking.id)
                      }
                      className="p-2 text-red-600 bg-white hover:bg-red-100 rounded-lg transition-colors border border-red-300"
                      title="Delete Booking"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-gray-500 font-semibold">
                      {/* Deleted icon (Lucide XCircle) */}
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                        <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2" />
                        <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Deleted
                    </span>
                  )}
                </div>
                </div>
              )
            )}
            </div>
          )}
        </div>
      </>
  );
}