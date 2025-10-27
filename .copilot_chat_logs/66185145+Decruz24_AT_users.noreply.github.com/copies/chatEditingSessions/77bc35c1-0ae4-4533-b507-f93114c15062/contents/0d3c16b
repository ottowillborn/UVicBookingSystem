import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, X, Edit2, Trash2, User, LogOut } from 'lucide-react';
import { api } from '../lib/api';           
import { decodeClaims } from '../lib/auth';  
import { PageHeader } from "./PageHeader";
import { BookingListView } from './BookingsList';
import { UserBookingsJoint } from '../types/models';

type Role = 'staff' | 'registrar' | 'admin';

export default function BookingHistory() {

    // who am i
    const claims = useMemo(() => decodeClaims(localStorage.getItem('access_token')), []);
    const role = (claims?.permission as Role) || 'staff';
    const currentUserId = Number(claims?.sub ?? -1);

    // Start a empty state variable to hold all bookings
    const [bookings, setBookings] = useState<UserBookingsJoint[]>([]);
    // Is GET bookings request processing (state flag)
    const [bookingsLoading, setBookingsLoading] = useState(false);
    // Was there an error grabbing all bookings
    const [bookingsError, setBookingsError] = useState<string | null>(null);
    
    // const [selectedDate, setSelectedDate] = useState('2025-09-30');
    const [selectedDate, setSelectedDate] = useState<string>("");
    
    const asBool = (v: any) => v === true || v === 'true' || v === 1;

    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showMyBookings, setShowMyBookings] = useState(false);
    // const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

    const panelBookings = useMemo(() => {
        if (role === 'admin') {
          return bookings; // all, active+inactive
        }
        if (role === 'registrar') {
          return bookings.filter(b => b.active === true); // all active
        }
        // staff
        return bookings.filter(b => b.user_id === currentUserId && b.active === true); // my active
      }, [bookings, role, currentUserId]);


    const handleLogout = () => {
        localStorage.removeItem('access_token');
        window.location.replace('/');
    };
    
    

    // Helper to format ISO time (HH:MM) from "YYYY-MM-DDT12:00:00.000Z"
    const formatTime = (isoTime: string): string => isoTime.substring(0, 5);

    async function fetchBookings() {
        const params: any = { owner_id: Number(currentUserId) };
        const { data: rawData } = await api.get<UserBookingsJoint[]>(
            `/bookings/user/${currentUserId}`,
            { params }
        );
    
        const processedData: UserBookingsJoint[] = rawData.map((item: any) => {
            const dateString = item.day ? item.day.substring(0, 10) : "N/A";
            const timeString = item.start_time ? formatTime(item.start_time) : "N/A";
            const endTimeString = item.end_time ? formatTime(item.end_time) : "N/A";
    
            return {
                id: String(item.id),
                title: item.title,
                room_name: item.room_name,
                user_email: item.user_email,
                active: asBool(item.active),
                user_id: Number(item.user_id),
                start_time: timeString,
                end_time: endTimeString,
                day: dateString,
            } as UserBookingsJoint;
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

    return (
    <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <PageHeader
            role={role}
            title="Booking History"
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            showRoomInfo={false}
            roomsLoading={false}
            roomsError={null}
            bookingsLoading={bookingsLoading}
            bookingsError={bookingsError}
            panelBookings={panelBookings}
            showMyBookings={showMyBookings}
            setShowMyBookings={setShowMyBookings}
            setShowBookingModal={setShowBookingModal}
            handleLogout={handleLogout}
            setClock={false}
        />
        <main className="max-w-screen-2xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-4">
            <BookingListView
                title="Bookings"
                fetchBookings={fetchBookings}
                filterFn={(bookings, filterDate) =>
                    filterDate ? bookings.filter(b => b.day === filterDate) : bookings
                }
                onEditBooking={undefined}
            />
        </main>
    </div>
    )
}