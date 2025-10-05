import React, { Dispatch, SetStateAction } from 'react';
import { X } from 'lucide-react';
import { Room, Booking } from '../types/models';

interface EditBookingModalProps {
  editingBooking: Booking;
  rooms: Room[];
  TIME_SLOTS: string[];
  onClose: () => void;
  onUpdate: () => void;
  setEditingBooking: Dispatch<SetStateAction<Booking | null>>;
}

const EditBookingModal: React.FC<EditBookingModalProps> = ({
  editingBooking,
  rooms,
  TIME_SLOTS,
  onClose,
  onUpdate,
  setEditingBooking,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Edit Booking</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Room */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
            <select
              value={editingBooking.room_id}
              onChange={(e) =>
                setEditingBooking(prev =>
                  prev ? { ...prev, room_id: Number(e.target.value) } : prev
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} – {room.building}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title/Purpose</label>
            <input
              type="text"
              value={editingBooking.title}
              onChange={(e) =>
                setEditingBooking(prev =>
                  prev ? { ...prev, title: e.target.value } : prev
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Times */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <select
                value={editingBooking.start_time}
                onChange={(e) =>
                  setEditingBooking(prev =>
                    prev ? { ...prev, start_time: e.target.value } : prev
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {TIME_SLOTS.map((time) => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <select
                value={editingBooking.end_time}
                onChange={(e) =>
                  setEditingBooking(prev =>
                    prev ? { ...prev, end_time: e.target.value } : prev
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {TIME_SLOTS.map((time) => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onUpdate}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Update Booking
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditBookingModal;