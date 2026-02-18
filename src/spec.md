# Mobile Repair Business Manager

A combined repair management and business application designed for a young mobile repair technician to manage their repair business.

## Core Features

### Repair Manager
- Create, edit, and delete repair jobs with the following information:
  - Customer name and phone number
  - Phone model and issue description
  - Estimated cost and repair notes
  - Repair status: Pending, In Progress, or Completed
- View complete history of all repairs
- Display earnings summary from completed repairs

### Business Page with Request System
- Public-facing business information display including:
  - Business name and contact details
  - Services offered (screen replacement, battery repair, etc.)
  - Pricing information
- Customer request form allowing visitors to submit:
  - Customer name and phone number
  - Phone model and issue description
  - Pickup address
- Capacity management system:
  - Only accepts up to 2 active repair requests (pending or in-progress status)
  - Automatically disables/hides request form when capacity is reached
  - Shows message "Sorry, I'm currently working on 2 repairs. Please check back later." when at capacity
  - Reopens request form when repairs are marked as completed
- All customer requests are stored in the backend with status tracking

### Dashboard
- Overview displaying:
  - Total number of repairs completed
  - Count of pending repair jobs
  - Total earnings from all completed repairs
  - List of active customer requests with management options
- Quick access buttons to add new repairs and view customer requests
- Real-time capacity status indicator

### Navigation
Simple navigation structure with four main sections:
- Home (Dashboard)
- Repairs (repair management)
- Requests (customer requests management)
- Business Info (public business page with request form)

## Data Storage

### Backend Storage
- Repair jobs with all associated details and status
- Customer repair requests from the business page with pickup addresses
- Business information and service details
- Capacity tracking for active repair requests

### User Interface
- Colorful and friendly design appropriate for a young entrepreneur
- Simple and intuitive navigation suitable for efficient business management
- Clear capacity indicators and status messages
- English language content throughout the application
