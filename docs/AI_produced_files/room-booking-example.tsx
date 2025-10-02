import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Plus, X, Edit2, Trash2, User, LogOut } from 'lucide-react';

interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  time: string;
  endTime: string;
  title: string;
  userId: string;
  userName: string;
  date: string;
}

const ROOMS = [
  { id: 'room223', name: 'Room 223 (4)', location: 'McPherson Library - Lower Level' },
  { id: 'room270', name: 'Room 270 (6)', location: 'McPherson Library - 1st Floor' },
  { id: 'room272', name: 'Room 272 (6)', location: 'McPherson Library - 2nd Floor' },
  { id: 'room274', name: 'Room 274 (6)', location: 'Priestly Law Library - 2nd Floor' }
];

const TIME_SLOTS = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
  '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
];

export default function Home() {
  const [bookings, setBookings] = useState<Booking[]>([
    { id: '1', roomId: 'room223', roomName: 'Room 223 (4)', time: '10:00 AM', endTime: '11:30 AM', title: 'Devon', userId: 'user1', userName: 'Devon', date: '2025-09-30' },
    { id: '2', roomId: 'room270', roomName: 'Room 270 (6)', time: '10:00 AM', endTime: '10:30 AM', title: 'COM Team 33', userId: 'user2', userName: 'COM Team', date: '2025-09-30' },
    { id: '3', roomId: 'room272', roomName: 'Room 272 (6)', time: '10:00 AM', endTime: '10:30 AM', title: '3 exam preps📝', userId: 'user3', userName: 'Study Group', date: '2025-09-30' },
    { id: '4', roomId: 'room274', roomName: 'Room 274 (6)', time: '10:30 AM', endTime: '12:00 PM', title: '376 Group 3', userId: 'user4', userName: '376 Group', date: '2025-09-30' },
    { id: '5', roomId: 'room223', roomName: 'Room 223 (4)', time: '12:30 PM', endTime: '1:00 PM', title: 'math tutoring', userId: 'user1', userName: 'Devon', date: '2025-09-30' },
  ]);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [selectedDate, setSelectedDate] = useState('2025-09-30');
  const currentUserId = 'user1'; // This would come from auth context

  const [newBooking, setNewBooking] = useState({
    roomId: '',
    time: '',
    endTime: '',
    title: ''
  });

  const handleLogout = () => {
    // This would call your actual logout logic
    alert('Logout clicked - wire this to your backend');
  };

  const handleCreateBooking = () => {
    if (!newBooking.roomId || !newBooking.time || !newBooking.endTime || !newBooking.title) {
      alert('Please fill in all fields');
      return;
    }

    const room = ROOMS.find(r => r.id === newBooking.roomId);
    const booking: Booking = {
      id: Date.now().toString(),
      roomId: newBooking.roomId,
      roomName: room?.name || '',
      time: newBooking.time,
      endTime: newBooking.endTime,
      title: newBooking.title,
      userId: currentUserId,
      userName: 'You',
      date: selectedDate
    };

    setBookings([...bookings, booking]);
    setShowBookingModal(false);
    setNewBooking({ roomId: '', time: '', endTime: '', title: '' });
  };

  const handleUpdateBooking = () => {
    if (!editingBooking) return;

    setBookings(bookings.map(b => 
      b.id === editingBooking.id ? editingBooking : b
    ));
    setEditingBooking(null);
  };

  const handleDeleteBooking = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      setBookings(bookings.filter(b => b.id !== id));
    }
  };

  const myBookings = bookings.filter(b => b.userId === currentUserId);

  const getBookingForSlot = (roomId: string, time: string) => {
    return bookings.find(b => 
      b.roomId === roomId && 
      b.time === time && 
      b.date === selectedDate
    );
  };

  const getBookingSpan = (booking: Booking) => {
    const startIdx = TIME_SLOTS.indexOf(booking.time);
    const endIdx = TIME_SLOTS.indexOf(booking.endTime);
    return endIdx > startIdx ? endIdx - startIdx : 1;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Book a Study Room</h1>
            <p className="text-sm text-gray-600 mt-1 flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              Tuesday, September 30, 2025
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowMyBookings(!showMyBookings)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              My Bookings ({myBookings.length})
            </button>
            <button
              onClick={() => setShowBookingModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-lg hover:from-red-600 hover:to-orange-500 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Booking
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {showMyBookings && (
          <div className="mb-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">My Bookings</h2>
            {myBookings.length === 0 ? (
              <p className="text-gray-500">You have no bookings yet.</p>
            ) : (
              <div className="space-y-3">
                {myBookings.map(booking => (
                  <div key={booking.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-semibold text-gray-900">{booking.title}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        {booking.roomName} • <Clock className="w-3 h-3" />
                        {booking.time} - {booking.endTime}
                      </p>
                    </div>
                    <div className="flex gap-2">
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
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule Grid */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 p-3 text-left font-semibold text-gray-700 w-24">Time</th>
                  {ROOMS.map(room => (
                    <th key={room.id} className="border border-gray-300 p-3 text-center font-semibold text-gray-700">
                      <div>{room.name}</div>
                      <div className="text-xs font-normal text-gray-500 mt-1">{room.location}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((time, timeIdx) => (
                  <tr key={time}>
                    <td className="border border-gray-300 p-3 text-sm font-medium text-gray-600 bg-gray-50">
                      {time}
                    </td>
                    {ROOMS.map(room => {
                      const booking = getBookingForSlot(room.id, time);
                      const isStartOfBooking = booking && booking.time === time;
                      const isPartOfBooking = bookings.some(b => {
                        const startIdx = TIME_SLOTS.indexOf(b.time);
                        const endIdx = TIME_SLOTS.indexOf(b.endTime);
                        return b.roomId === room.id && timeIdx > startIdx && timeIdx < endIdx && b.date === selectedDate;
                      });

                      if (isPartOfBooking) {
                        return null;
                      }

                      if (isStartOfBooking && booking) {
                        const span = getBookingSpan(booking);
                        const isMyBooking = booking.userId === currentUserId;
                        
                        return (
                          <td
                            key={room.id}
                            rowSpan={span}
                            className={`border border-gray-300 p-3 ${isMyBooking ? 'bg-blue-100' : 'bg-blue-50'}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-800">{booking.title}</span>
                              {isMyBooking && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => setEditingBooking(booking)}
                                    className="p-1 text-blue-600 hover:bg-blue-200 rounded"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBooking(booking.id)}
                                    className="p-1 text-red-600 hover:bg-red-200 rounded"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={room.id} className="border border-gray-300 p-3 hover:bg-gray-50 cursor-pointer" />
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Create Booking Modal */}
      {showBookingModal && (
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
                  value={newBooking.roomId}
                  onChange={(e) => setNewBooking({ ...newBooking, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a room</option>
                  {ROOMS.map(room => (
                    <option key={room.id} value={room.id}>{room.name} - {room.location}</option>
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
                    value={newBooking.time}
                    onChange={(e) => setNewBooking({ ...newBooking, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <select
                    value={newBooking.endTime}
                    onChange={(e) => setNewBooking({ ...newBooking, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateBooking}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-lg hover:from-red-600 hover:to-orange-500 transition-colors"
                >
                  Create Booking
                </button>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Booking Modal */}
      {editingBooking && (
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
                  value={editingBooking.roomId}
                  onChange={(e) => {
                    const room = ROOMS.find(r => r.id === e.target.value);
                    setEditingBooking({ ...editingBooking, roomId: e.target.value, roomName: room?.name || '' });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {ROOMS.map(room => (
                    <option key={room.id} value={room.id}>{room.name} - {room.location}</option>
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
                    value={editingBooking.time}
                    onChange={(e) => setEditingBooking({ ...editingBooking, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {TIME_SLOTS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <select
                    value={editingBooking.endTime}
                    onChange={(e) => setEditingBooking({ ...editingBooking, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {TIME_SLOTS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleUpdateBooking}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Booking
                </button>
                <button
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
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