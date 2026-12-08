const STATUS_PILLS = {
  scheduled: { tone: 'blue', label: 'Scheduled' },
  rescheduled: { tone: 'blue', label: 'Rescheduled' },
  completed: { tone: 'lime', label: 'Completed' },
  cancelled: { tone: 'amber', label: 'Cancelled' },
};

export const appointmentStatusPill = (status) => STATUS_PILLS[status] || { tone: 'neutral', label: status };

/** Still holds its slot. */
export const isActiveAppointment = (appointment) => appointment.status !== 'cancelled';

/** Upcoming and still changeable: can be moved, cancelled or completed. */
export const isOpenAppointment = (appointment) => ['scheduled', 'rescheduled'].includes(appointment.status);

export const isBookedByAi = (appointment) =>
  Boolean(appointment.call_id) || appointment.appointment_data?.source === 'voice_agent';
