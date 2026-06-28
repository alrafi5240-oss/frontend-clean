// Presentation data only — swap these for live API responses without
// touching component markup. No business logic lives in the UI layer.

export const user = {
  name: 'Arif Rahman',
  handle: '+880 1712 000111',
  avatar: 'AR',
  tier: 'Platinum',
}

export const account = {
  currency: '৳',
  balance: 48250.75,
  cardLast4: '4821',
  pointsLabel: 'PayPoints',
  points: 1280,
}

export const quickServices = [
  { id: 'send', label: 'Send Money', icon: 'send', tint: 'brand' },
  { id: 'cashout', label: 'Cash Out', icon: 'cashout', tint: 'brand' },
  { id: 'recharge', label: 'Recharge', icon: 'recharge', tint: 'brand' },
  { id: 'bill', label: 'Pay Bill', icon: 'bill', tint: 'brand' },
  { id: 'addmoney', label: 'Add Money', icon: 'addmoney', tint: 'gold' },
  { id: 'payment', label: 'Payment', icon: 'payment', tint: 'brand' },
  { id: 'savings', label: 'Savings', icon: 'savings', tint: 'gold' },
  { id: 'more', label: 'More', icon: 'more', tint: 'brand' },
]

export const transactions = [
  {
    id: 't1',
    title: 'Nusrat Jahan',
    sub: 'Send Money',
    icon: 'send',
    amount: -1500,
    time: 'Today, 2:14 PM',
    direction: 'out',
  },
  {
    id: 't2',
    title: 'Grameenphone',
    sub: 'Mobile Recharge',
    icon: 'recharge',
    amount: -299,
    time: 'Today, 11:02 AM',
    direction: 'out',
  },
  {
    id: 't3',
    title: 'Salary — Brightec Ltd',
    sub: 'Add Money',
    icon: 'addmoney',
    amount: 42000,
    time: 'Yesterday, 9:30 AM',
    direction: 'in',
  },
  {
    id: 't4',
    title: 'DESCO',
    sub: 'Electricity Bill',
    icon: 'bill',
    amount: -1240,
    time: 'Jun 26, 6:48 PM',
    direction: 'out',
  },
  {
    id: 't5',
    title: 'Daraz Bangladesh',
    sub: 'Payment',
    icon: 'payment',
    amount: -2150,
    time: 'Jun 25, 1:20 PM',
    direction: 'out',
  },
]

export const navItems = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'cards', label: 'Cards', icon: 'cards' },
  { id: 'scan', label: 'Scan', icon: 'qr', primary: true },
  { id: 'savings', label: 'Savings', icon: 'savings' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
]

export const formatBDT = (n) =>
  new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    Math.abs(n),
  )
