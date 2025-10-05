export interface Room {
  id: number;
  name: string;
  type: string;
  capacity: number;
  building: string;
  url: string;
}

export interface Booking {
  id: number;
  room_id: number;
  user_id: number;
  start_time: string; // "10:00 AM"
  end_time: string;   // "5:30 PM"
  title: string;
  day: string;        // "YYYY-MM-DD"
  active: boolean;
}

export interface UserBookingsJoint {
  id: string;
  title: string;
  room_name: string;
  user_email: string;
  active: boolean;
  user_id: number;
  start_time: string;
  end_time: string;
  day: string;
}