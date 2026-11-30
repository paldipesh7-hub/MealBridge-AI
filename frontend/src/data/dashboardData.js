
import {
  LayoutDashboard,
  Utensils,
  HeartHandshake,
  MapPin,
  BarChart3,
  Settings,
  Clock3,
  Users,
  PackageCheck,
} from 'lucide-react'

// Main application navigation
export const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Food Donations', icon: Utensils },
  { label: 'Organizations', icon: HeartHandshake },
  { label: 'Pickup Tracking', icon: MapPin },
  { label: 'Impact Analytics', icon: BarChart3 },
]

export const donorNavigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Food Donations', icon: Utensils },
  { label: 'Received Requests', icon: HeartHandshake },
  { label: 'Organizations', icon: Users },
  { label: 'Pickup Tracking', icon: MapPin },
  { label: 'Impact Analytics', icon: BarChart3 },
]

export const recipientNavigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Available Food', icon: Utensils },
  { label: 'My Requests', icon: HeartHandshake },
  { label: 'Request History', icon: Clock3 },
  { label: 'Pickup Tracking', icon: MapPin },
  { label: 'Impact', icon: BarChart3 },
]


// Settings navigation is kept separate
export const settingsNavigation = {
  label: 'Settings',
  icon: Settings,
}

// Dashboard statistics
// All values below are illustrative demonstration data.
export const statistics = [
  {
    label: 'Food Donations',
    value: '128',
    description: 'Sample donation records',
    icon: Utensils,
  },
  {
    label: 'Meals Rescued',
    value: '2,450',
    description: 'Illustrative meal count',
    icon: PackageCheck,
  },
  {
    label: 'Partner NGOs',
    value: '24',
    description: 'Sample organizations',
    icon: Users,
  },
  {
    label: 'Pending Pickups',
    value: '08',
    description: 'Illustrative pending tasks',
    icon: Clock3,
  },
]

// Recent food donations
export const donations = [
  {
    name: 'Fresh Vegetable Meals',
    donor: 'Green Leaf Restaurant',
    quantity: '45 meals',
    time: 'Today, 11:30 AM',
    status: 'Available',
  },
  {
    name: 'Packed Rice & Dal',
    donor: 'Community Kitchen',
    quantity: '30 meals',
    time: 'Today, 12:15 PM',
    status: 'Matched',
  },
  {
    name: 'Fresh Bakery Items',
    donor: 'Daily Bread Bakery',
    quantity: '25 packs',
    time: 'Today, 01:00 PM',
    status: 'Pending',
  },
]

// Illustrative food-to-organization matching recommendations
export const recommendations = [
  {
    organization: 'Helping Hands Foundation',
    distance: '2.1 km away',
    quantity: 'Can accommodate 40 meals',
    match: '96%',
  },
  {
    organization: 'Community Care Trust',
    distance: '3.8 km away',
    quantity: 'Can accommodate 30 meals',
    match: '89%',
  },
]
