// Made with the help of prompt 
import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, X, Edit2, Trash2, User, LogOut } from 'lucide-react';
import { api } from '../lib/api';           
import { decodeClaims } from '../lib/auth';  
import { useErrorModal } from "../hooks/UseErrorModal";
import { useConfirmModal } from "../hooks/useConfirmModal";

type Role = 'staff' | 'registrar' | 'admin';

type RawBooking = {
  id: number;
  room_id: number;
  user_id: number;
  day: string;
  start_time: string;   /// "10:00 AM"
  end_time: string;     // "5:30 PM"
  title?: string;
};

// The minimal shape  UI will use
interface Booking {
  id: number;
  room_id: number;
  user_id: number;
  start_time: string;       // "10:00 AM"
  end_time: string;    // "5:30 PM"
  title: string;
  day: string;       // "YYYY-MM-DD"
}

interface Room {
  id: number;
  name: string;
  type: string;
  capacity: number;
  building: string;
  url: string;
}

const TIME_SLOTS = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
  '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
];

// turn "10:30:00" or ISO "...T10:30:00Z" into "10:30 AM"
function toSlotLabel(input: string): string {
  // already like "h:mm AM/PM"
  const ampm = input.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampm) {
    const h = String(Number(ampm[1])); // normalize 01 -> 1
    return `${h}:${ampm[2]} ${ampm[3].toUpperCase()}`;
  }
  // "HH:MM" or "HH:MM:SS"
  let m = input.match(/^(\d{2}):(\d{2})(?::\d{2})?$/);
  // ISO "...T HH:MM[:SS]"
  if (!m) m = input.match(/T(\d{2}):(\d{2})/);
  if (m) {
    let H = Number(m[1]); const M = m[2];
    const ap = H >= 12 ? 'PM' : 'AM';
    H = H % 12; if (H === 0) H = 12;
    return `${H}:${M} ${ap}`;
  }
  return input; 
}

export default function RoomBookingHome() {

  // who am i
  const claims = useMemo(() => decodeClaims(localStorage.getItem('access_token')), []);
  
  const role = (claims?.permission as Role) || 'staff';
  const currentUserId = Number(claims?.sub ?? -1);

  const { showError, ErrorModal } = useErrorModal();
  const { showConfirm, ConfirmModal } = useConfirmModal();

  // Rooms (server)
  // Start a empty state variable to hold all rooms
  const [rooms, setRooms] = useState<Room[]>([]);
  // Is GET rooms request processing (state flag)
  const [roomsLoading, setRoomsLoading] = useState(false);
  // Was there an error grabbing all rooms
  const [roomsError, setRoomsError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      setRoomsLoading(true);
      setRoomsError(null);
      try {
        const { data } = await api.get<Room[]>('/rooms');
        if (!ignore) setRooms(data);
      } catch (e: any) {
        if (!ignore) setRoomsError(e?.response?.data?.message ?? 'Failed to load rooms');
      } finally {
        if (!ignore) setRoomsLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, []);


  // bookings (server)
  // Start a empty state variable to hold all bookings
  const [bookings, setBookings] = useState<Booking[]>([]);
  // Is GET bookings request processing (state flag)
  const [bookingsLoading, setBookingsLoading] = useState(false);
  // Was there an error grabbing all bookings
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  // const [selectedDate, setSelectedDate] = useState('2025-09-30');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10)); // YYYY-MM-DD

  const mapRawBooking = (b: RawBooking): Booking => {
    // b.start_time / b.end_time are naive local timestamps from DB
    return {
      id: Number(b.id),
      room_id: Number(b.room_id),
      user_id: Number(b.user_id),
      start_time: toSlotLabel(b.start_time),
      end_time: toSlotLabel(b.end_time),
      title: b.title ?? 'Reserved',
      day: b.day.slice(0, 10),
    };
  };
  

  useEffect(() => {
    let ignore = false;
    (async () => {
      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const params: any = { date: selectedDate };
        // if (role === 'staff') params.includeMasked = 'true';

        const { data } = await api.get<RawBooking[]>('/bookings', { params });
        const mapped = data.map(mapRawBooking);

        if (!ignore) setBookings(mapped);
      } catch (e: any) {
        if (!ignore) setBookingsError(e?.response?.data?.message || 'Failed to load bookings');
      } finally {
        if (!ignore) setBookingsLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [selectedDate, role]);

  const roomById = useMemo(
    () => new Map(rooms.map(r => [r.id, r])),
    [rooms]
  );

  // UI state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  

  const [newBooking, setNewBooking] = useState({
    room_id: '',
    day: '',
    start_time: '',
    end_time: '',
    title: ''
  });

  // Only show MY bookings in the panel (unless registrar/admin)
  const panelBookings = useMemo(() => {
    if (role === 'registrar' || role === 'admin') return bookings;
    return bookings.filter(b => b.user_id === currentUserId);
  }, [bookings, role, currentUserId]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    window.location.replace('/');
  };

  const handleCreateBooking = async () => {
    if (role !== 'staff') return; // registrar cannot create
    const { room_id, start_time, end_time, title } = newBooking;
    if (!room_id || !start_time || !end_time || !title) return alert('Please fill in all fields');
    try {
      await api.post('/bookings', {
        day: selectedDate,          
        start_time: start_time,
        end_time: end_time,
        title: title,
        room_id: Number(room_id),
      });

      await refetchBookingsForDay();
      setShowBookingModal(false);
      setNewBooking({ room_id: '', day: '', start_time: '', end_time: '', title: '' });
    } catch (e: any) {
      console.error('Create booking failed:', e?.response?.data || e);

      if (e?.response?.status === 409) {
        showError("The requested time slot for this room is already booked.", "Booking error");
      }
      else if (e?.response?.data?.message) {
        showError(e?.response?.data?.message , "Booking error");
      }
      else {
        showError("An unknown error occurred while creating the booking.", "Booking error");
      }
    }
  };

  const handleUpdateBooking = async () => {
    if (role !== 'staff' || !editingBooking) return;
    try {
      await api.put(`/bookings/${editingBooking.id}`, {
        date: selectedDate,
        time: editingBooking.start_time,
        endTime: editingBooking.end_time,
        title: editingBooking.title,
        room_id: Number(editingBooking.room_id),
      });

      await refetchBookingsForDay();
      setEditingBooking(null);
    } catch (e: any) {
      console.error('Update booking failed:', e?.response?.data || e);
      showError('Failed to update booking', "Update error");
    }
  };

  const handleDeleteBooking = async (id: number) => {
    showConfirm(
      "Are you sure you want to PERMANENTLY delete this booking?",
      "Delete Booking",
      async () => { // this happens if confirmed
        try {
          await api.delete(`/bookings/${id}`);
          await refetchBookingsForDay();
        } catch (e: any) {
          console.error('Delete booking failed:', e?.response?.data || e);
          showError(e?.response?.data?.message || 'Failed to delete booking', "Delete error");
        }
      }
    );
  };

  const refetchBookingsForDay = async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const params: any = { date: selectedDate };
      // if (role === 'staff') params.includeMasked = 'true';
      const { data } = await api.get<RawBooking[]>('/bookings', { params });
      setBookings(data.map(mapRawBooking));
    } catch (e: any) {
      setBookingsError(e?.response?.data?.message || 'Failed to load bookings');
    } finally {
      setBookingsLoading(false);
    }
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

  // top of file, outside component
  function dateFromDayAndSlot(dayIsoOrYmd: string, slot: string): Date {
    const d = new Date(dayIsoOrYmd); // "YYYY-MM-DD" or ISO
    const y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate();
    const mm = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!mm) return new Date(NaN);
    let h = Number(mm[1]) % 12;
    if (mm[3].toUpperCase() === 'PM') h += 12;
    const min = Number(mm[2]);
    return new Date(y, m, dd, h, min, 0, 0);
  }


  // Normalize selected date to "YYYY-MM-DD"
  const normalizedSelDate =
    typeof selectedDate === 'string'
      ? selectedDate.slice(0, 10)
      : new Date(selectedDate).toISOString().slice(0, 10);

  // Find booking that starts at this slot
  const getBookingForSlot = (roomId: number, timeLabel: string) =>
    bookings.find(b =>
      b.room_id === roomId &&
      b.day === normalizedSelDate &&
      b.start_time === timeLabel
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Error Modal */}
      {ErrorModal}
      {/* Confirm Modal */}
      {ConfirmModal}
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-screen-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {role === 'registrar' ? 'Manage Study Room Bookings' : 'Book a Study Room'}
            </h1>
            <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              />
              {roomsLoading && <span className="text-gray-500">Loading rooms…</span>}
              {roomsError && <span className="text-red-600">{roomsError}</span>}
              {bookingsLoading && <span className="text-gray-500">Loading bookings…</span>}
              {bookingsError && <span className="text-red-600">{bookingsError}</span>}
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={() => setShowMyBookings(!showMyBookings)}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              {role === 'registrar' || role === 'admin' ? 'All Bookings' : 'My Bookings'} ({panelBookings.length})
            </button>

            {role === 'staff' && (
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

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-4">
        {showMyBookings && (
          <div className="mb-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">
              {role === 'registrar' || role === 'admin' ? 'All Bookings' : 'My Bookings'}
            </h2>

            {panelBookings.length === 0 ? (
              <p className="text-gray-500">
                {role === 'registrar' || role === 'admin'
                  ? 'No bookings on this date.'
                  : 'You have no bookings yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {panelBookings.map((booking) => {
                  const start = dateFromDayAndSlot(booking.day, booking.start_time);
                  const end   = dateFromDayAndSlot(booking.day, booking.end_time);

                  return (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">{booking.title}</p>

                        <p className="text-sm text-gray-600 flex flex-wrap items-center gap-2">
                          <MapPin className="w-3 h-3" />
                          {(roomById.get(booking.room_id)?.name ?? 'Unknown room')}
                          •
                          {/* date */}
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {dateFmt.format(start)}
                          </span>
                          •
                          {/* time range */}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeFmt.format(start)} – {timeFmt.format(end)}
                          </span>
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {/* Staff can edit/cancel their own bookings */}
                        {role === 'staff' && booking.user_id === currentUserId && (
                          <>
                            <button
                              onClick={() => setEditingBooking(booking)}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteBooking(booking.id)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        {/* Registrar/Admin can cancel any booking */}
                        {(role === 'registrar' || role === 'admin') && (
                          <button
                            onClick={() => handleDeleteBooking(booking.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Schedule Grid */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="relative overflow-auto bg-white max-h-[calc(100vh-220px)]">
            <table className="w-full border-collapse bg-white table-fixed">
              <colgroup>
                <col className="w-28" />
                {rooms.map(rm => (
                  <col key={rm.id} className="w-[200px]" />
                ))}
              </colgroup>

              <thead>
                <tr className="bg-gray-100">
                  <th
                    className="sticky left-0 top-0 z-[80] bg-gray-100 border border-gray-300 p-3 text-left text-gray-700 w-28"
                  >
                    <div className="font-semibold">Room ➡️</div>
                    <div className="font-semibold">Time ⬇️</div>
                  </th>
                  {/* Map rooms to headers */}
                  {rooms.map(room => (
                    <th
                      key={room.id}
                      className="sticky top-0 z-[60] bg-gray-100 border border-gray-300 p-3 text-center font-semibold text-gray-700"
                    >
                      <div>{room.name}</div>
                      <div className="text-xs font-normal text-gray-500 mt-1 leading-tight">
                        <span className="block capitalize">{room.building || '—'}</span>
                        {room.type && <span className="block capitalize">{room.type}</span>}
                        <span className="block">Capacity: {room.capacity ?? '—'}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              
              {/* Time slots for the grid */}
              <tbody>
                {TIME_SLOTS.map((time, timeIdx) => (
                  <tr key={time}>
                    <td
                      className="sticky left-0 z-[50] bg-gray-50 border border-gray-300 p-3 text-sm font-medium text-gray-600"
                    >
                      {time}
                    </td>

                    {rooms.map(room => {
                      const booking = getBookingForSlot(room.id, time);
                      const isStartOfBooking = Boolean(booking);
                      const timeIdx = TIME_SLOTS.indexOf(time);
                      
                      // Check if booking exist for time slot
                      const isPartOfBooking = bookings.some(b => {
                        if (b.room_id !== room.id) return false;
                        if (b.day !== normalizedSelDate) return false;

                        const startIdx = TIME_SLOTS.indexOf(b.start_time.slice(0, 5));
                        const endIdx = TIME_SLOTS.indexOf(b.end_time.slice(0, 5));
                        return startIdx !== -1 && endIdx !== -1 && timeIdx > startIdx && timeIdx < endIdx;
                      });
                      if (isPartOfBooking) return null;
                      
                      if (isStartOfBooking && booking) { // Timeslot needs to be filled
                        const span = 
                          TIME_SLOTS.indexOf(booking.end_time) - 
                          TIME_SLOTS.indexOf(booking.start_time);

                        const isMyBooking = booking.user_id === currentUserId;
                        return (
                          <td
                            key={room.id}
                            rowSpan={Math.max(1, span)}
                            className={`border border-gray-300 p-3 ${isMyBooking ? 'bg-blue-100' : 'bg-blue-50'}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-800">{booking.title}</span>
                              <div className="flex gap-1">
                                {role === 'staff' && isMyBooking && (
                                  <>
                                    <button onClick={() => setEditingBooking(booking)} className="p-1 text-blue-600 hover:bg-blue-200 rounded">
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button onClick={() => handleDeleteBooking(booking.id)} className="p-1 text-red-600 hover:bg-red-200 rounded">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </>
                                )}
                                {role === 'registrar' && (
                                  <button onClick={() => handleDeleteBooking(booking.id)} className="p-1 text-red-600 hover:bg-red-200 rounded">
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={room.id}
                          className="border border-gray-300 p-3 hover:bg-gray-50 cursor-pointer"
                        />
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* left guard mask ON TOP */}
            {/* <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-white z-[90]" /> */}
          </div>
        </div>
      </main>

      {/* Create Booking Modal (staff only) */}
      {role === 'staff' && showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Create New Booking</h2>
              <button onClick={() => setShowBookingModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                <select
                  value={newBooking.room_id}
                  onChange={(e) => setNewBooking({ ...newBooking, room_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a room</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>
                      {room.name} – {room.building}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title/Purpose</label>
                <input
                  type="text"
                  value={newBooking.title}
                  onChange={(e) => setNewBooking({ ...newBooking, title: e.target.value })}
                  placeholder="e.g., Group Study, Math Tutoring"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <select
                    value={newBooking.start_time}
                    onChange={(e) => setNewBooking({ ...newBooking, start_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(time => <option key={time} value={time}>{time}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <select
                    value={newBooking.end_time}
                    onChange={(e) => setNewBooking({ ...newBooking, end_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(time => <option key={time} value={time}>{time}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                
                <button onClick={handleCreateBooking} className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-lg hover:from-red-600 hover:to-orange-500 transition-colors">
                  Create Booking
                </button>
                <button onClick={() => setShowBookingModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Booking Modal (staff + owner) */}
      {role === 'staff' && editingBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Edit Booking</h2>
              <button onClick={() => setEditingBooking(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                <select
                  value={editingBooking.room_id}
                  onChange={(e) => setEditingBooking({ ...editingBooking, room_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>
                      {room.name} – {room.building}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title/Purpose</label>
                <input
                  type="text"
                  value={editingBooking.title}
                  onChange={(e) => setEditingBooking({ ...editingBooking, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <select
                    value={editingBooking.start_time}
                    onChange={(e) => setEditingBooking({ ...editingBooking, start_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {TIME_SLOTS.map(time => <option key={time} value={time}>{time}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <select
                    value={editingBooking.end_time}
                    onChange={(e) => setEditingBooking({ ...editingBooking, end_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {TIME_SLOTS.map(time => <option key={time} value={time}>{time}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={handleUpdateBooking} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Update Booking
                </button>
                <button onClick={() => setEditingBooking(null)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

}
