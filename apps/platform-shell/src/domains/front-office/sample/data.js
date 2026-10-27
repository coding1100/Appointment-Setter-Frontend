// Placeholder content for the parts of the workspace that have no backend yet
// (voice call log, reminders, waitlist, reporting, knowledge base, EHR).
// Every screen that renders these values labels them with <SampleBadge />.
// Replace each block with a real query as the backend lands.

export const SAMPLE_FRONT_DESK = {
  callsHandled: 142,
  missed: 0,
  slotsRefilled: { refilled: 5, cancelled: 6 },
  cancellation: {
    provider: 'Dr. Ahmed',
    slot: '3:30 PM',
    offers: [
      { name: 'Daniel Kim', outcome: 'Accepted' },
      { name: 'Priya Shah', outcome: 'Not needed' },
      { name: 'Tom Wilson', outcome: 'Not needed' },
    ],
  },
};

export const SAMPLE_VOICE_CALLS = [
  {
    id: 'voice:maria',
    name: 'Maria Lopez',
    time: '10:42',
    preview: 'New patient · booked Tue 9:30',
    status: { tone: 'lime', label: 'Booked' },
    channel: 'Voice · ES',
    phone: '(555) 014-2290',
    meta: 'New patient · Spanish · 3 min 12 s',
    progress: 0.35,
    position: '1:07 / 3:12',
    summary:
      'New patient with a 5-day sore throat and cough. No urgent symptoms. Booked first available new-patient slot with Dr. Ahmed and sent the intake link.',
    translatedFrom: 'Spanish',
    transcript: [
      { speaker: 'bot', text: 'Thanks for calling. How can I help you today?' },
      { speaker: 'customer', text: "I need to see a doctor. I've had a sore throat and cough for five days." },
      { speaker: 'bot', text: "I'm sorry to hear that. Any trouble breathing or chest pain?" },
      { speaker: 'customer', text: 'No, just tired.' },
      { speaker: 'bot', text: 'The first new-patient opening is Tuesday at 9:30 with Dr. Ahmed. Does that work?' },
      { speaker: 'customer', text: 'Yes, perfect.' },
    ],
    actions: ['Created patient record', 'Booked Tue Oct 7, 9:30 · Dr. Ahmed', 'Texted intake link (Spanish)', 'Added to reminder sequence'],
  },
  {
    id: 'voice:unknown',
    name: 'Unknown caller',
    time: '10:35',
    preview: 'Chest pain · told to call 911, clinic alerted',
    status: { tone: 'red', label: 'Urgent' },
    channel: 'Voice',
    phone: '(555) 019-7720',
    meta: '0 min 48 s',
    progress: 0.6,
    position: '0:29 / 0:48',
    summary: 'Caller reported chest pain. The AI told them to hang up and call 911, then alerted the clinic.',
    transcript: [
      { speaker: 'customer', text: "I've got chest pain and my left arm feels numb." },
      { speaker: 'bot', text: 'Please hang up and call 911 right now. I am alerting the clinic.' },
    ],
    actions: ['Emergency script played', 'Clinic alerted'],
  },
  {
    id: 'voice:aisha',
    name: 'Aisha Khan',
    time: '10:31',
    preview: 'Disputes a bill · sent to team',
    status: { tone: 'amber', label: 'Human' },
    channel: 'Voice',
    phone: '(555) 011-3381',
    meta: 'Returning patient · 2 min 05 s',
    progress: 0.2,
    position: '0:25 / 2:05',
    summary: 'Patient disputes a $180 bill. Billing questions always go to a person, so the AI handed off.',
    transcript: [
      { speaker: 'customer', text: 'I already paid my co-pay. Why am I getting another bill?' },
      { speaker: 'bot', text: "I understand. I'm passing this to our billing team now. Someone will call you back within 15 minutes." },
    ],
    actions: ['Handed to team queue'],
  },
];

export const SAMPLE_REMINDERS = {
  confirmationRate: '91%',
  noShows: 14,
  refilled: { refilled: 23, cancelled: 27 },
  waitlistSize: 18,
  steps: [
    {
      key: '72h',
      when: '72 h before · SMS',
      body: "Hi Maria, you're booked Tue Oct 7 at 9:30 with Dr. Ahmed. Reply C to confirm or R to reschedule.",
      result: '74% confirm at this step',
    },
    {
      key: '24h',
      when: '24 h before · AI call',
      body: 'Only if no reply. AI calls, confirms or moves the visit, and offers the freed slot to the waitlist.',
      result: '+17% confirm at this step',
    },
    {
      key: '2h',
      when: '2 h before · SMS',
      body: 'See you at 9:30! Parking is behind the building. Bring your ID and insurance card.',
      result: 'Directions + what to bring',
    },
  ],
  waitlist: [
    { name: 'Daniel Kim', wants: 'Any morning · Dr. Ahmed', status: { tone: 'lime', label: 'Booked' } },
    { name: 'Priya Shah', wants: 'Earliest, any provider', status: { tone: 'blue', label: 'Offer sent' } },
    { name: 'Tom Wilson', wants: 'After 3 PM only', status: { tone: 'neutral', label: 'Waiting' } },
    { name: 'Nora Ali', wants: 'Dr. Patel · Thu or Fri', status: { tone: 'neutral', label: 'Waiting' } },
  ],
};

export const SAMPLE_REPORTS = {
  callsHandled: '3,912',
  finishedByAi: { ai: 84, team: 16 },
  weeks: [
    { label: 'Week 1', ai: 790, team: 122 },
    { label: 'Week 2', ai: 846, team: 122 },
    { label: 'Week 3', ai: 884, team: 120 },
    { label: 'Week 4', ai: 910, team: 118 },
  ],
  reasons: [
    { label: 'Book or reschedule', share: 46, routed: false },
    { label: 'General questions', share: 22, routed: false },
    { label: 'Confirm visit', share: 14, routed: false },
    { label: 'Billing', share: 8, routed: true },
    { label: 'Refills / results', share: 6, routed: true },
    { label: 'Other', share: 4, routed: null },
  ],
};

export const SAMPLE_AGENT = {
  knowledge: [
    { question: 'Which insurance do you accept?', source: 'Edited Sep 28' },
    { question: 'Where do I park?', source: 'From website' },
    { question: 'What do new patients bring?', source: 'From website' },
    { question: 'Cancellation policy', source: 'Edited Sep 20' },
    { question: 'Self-pay prices', source: 'Needs answer', missing: true },
  ],
  knowledgeCount: 42,
  handoffRules: [
    { trigger: "Emergency words (chest pain, can't breathe)", action: 'Tell caller to hang up and call 911, alert clinic' },
    { trigger: 'Billing questions', action: 'Team queue · call back in 15 min' },
    { trigger: 'Refills, test results', action: 'Clinic nurse queue' },
    { trigger: 'Upset caller or asks for a person', action: 'Live transfer to team' },
    { trigger: 'Fax or paper referral', action: 'Team enters it in EHR' },
  ],
  afterHours: 'AI books, moves and confirms; team queue covers the rest',
  overflow: 'All lines busy → AI answers in under 1 ring',
};

export const SAMPLE_SETTINGS = {
  ehr: {
    system: "Clinic's EHR",
    sync: 'Two-way, every minute',
    lastSync: '10:44',
    capabilities: 'Create patients, book, move, cancel',
    supported: ['athenahealth', 'eClinicalWorks', 'NextGen', 'Elation', 'DrChrono', 'Other · on request'],
  },
  privacy: [
    { label: 'BAA', value: 'Signed', status: 'On file' },
    { label: 'Call recordings', value: 'Kept 30 days, then deleted', status: 'Edit' },
    { label: 'Data', value: 'Encrypted in transit and at rest' },
  ],
};

export const SAMPLE_LEADS = {
  avgFirstContact: '38 s',
  qualified: 15,
  booked: 11,
};

export const SAMPLE_AUTOMATIONS = [
  {
    key: 'missed-call',
    name: 'Missed-call text-back',
    enabled: true,
    description: 'Any call not answered gets a text within 10 seconds, and the AI books by text.',
    stats: [['63', 'texted'], ['29', 'booked']],
    steps: [
      { when: 'Within 10 s · text', body: 'Sorry we missed you! Reply here and we can book, move or answer a question.', result: 'Booked by text: 29' },
    ],
  },
  {
    key: 'recall',
    name: 'Recall',
    enabled: true,
    description: 'People due for a yearly visit or follow-up get a text, then an AI call.',
    stats: [['112', 'due'], ['41', 'booked']],
    steps: [
      { when: 'Day 0 · text', body: "Hi Linda, you're due for your yearly check-up with Dr. Ahmed. Reply YES to pick a time.", result: 'Booked by text: 26' },
      { when: 'Day 3 · AI call', body: 'If no reply, the AI calls once, offers 3 times, and books.', result: 'Booked by call: 15' },
      { when: 'Day 10 · text', body: 'Last reminder with a booking link. Then they leave the campaign.' },
    ],
  },
  {
    key: 'new-lead',
    name: 'New-lead follow-up',
    enabled: true,
    description: "Inquiries that didn't book get 3 follow-ups over 7 days, then stop.",
    stats: [['48', 'in sequence'], ['12', 'booked']],
    steps: [
      { when: 'Day 1 · text', body: 'Still looking for an appointment? Reply with a day that suits you.' },
      { when: 'Day 3 · AI call', body: 'The AI calls once and offers the next three openings.' },
      { when: 'Day 7 · text', body: 'Final follow-up with a booking link.' },
    ],
  },
  {
    key: 'no-show',
    name: 'No-show win-back',
    enabled: true,
    description: 'Anyone who missed a visit gets a same-day text offering a new time.',
    stats: [['14', 'no-shows'], ['9', 'rebooked']],
    steps: [{ when: 'Same day · text', body: 'We missed you today. Want to pick a new time? Reply here.', result: 'Rebooked: 9' }],
  },
  {
    key: 'reactivation',
    name: 'Old inquiry reactivation',
    enabled: false,
    description: 'One-time outreach to past inquiries who never booked. Only contacts people who gave consent.',
    stats: [['1,240', 'eligible'], ['Not started', '']],
    steps: [{ when: 'Once · text', body: 'Still looking for care? We have openings this week.' }],
  },
  {
    key: 'review',
    name: 'Review request',
    enabled: true,
    description: 'Text after the visit asking for a Google review. No health details in the message.',
    stats: [['210', 'sent'], ['37', 'reviews']],
    steps: [{ when: '2 h after visit · text', body: 'Thanks for visiting today! Would you leave us a quick review?', result: 'Reviews: 37' }],
  },
];

export const SAMPLE_PATIENT_CHAT = {
  timestamp: 'Today 9:41 PM',
  messages: [
    { from: 'customer', text: 'Hi, can I book a checkup next week?' },
    { from: 'ai', text: 'Hi! This is Ava. Happy to help. Have you been to our office before?' },
    { from: 'customer', text: 'Yes, I saw Dr. Patel last year' },
    { from: 'ai', text: 'Thanks, James. Dr. Patel has these openings next week:' },
    { from: 'slots', slots: ['Mon 8:30 AM', 'Wed 2:00 PM', 'Fri 10:15 AM'] },
    { from: 'customer', text: 'Wed 2:00 PM' },
    { from: 'ai', text: "You're booked with Dr. Patel on Wed, Oct 8 at 2:00 PM. I'll text you a reminder the day before. Reply R anytime to reschedule." },
  ],
};
