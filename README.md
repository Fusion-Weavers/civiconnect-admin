# CiviConnect Admin Dashboard

A comprehensive municipal issue tracking and resolution platform built with Next.js 15, Firebase, and modern UI components. This admin dashboard empowers municipal administrators to efficiently manage civic issues, departments, and field officers.

## 🌟 Features

### 🔐 Authentication & Authorization
- **Firebase Authentication** integration with email/password
- **Role-based access control** (RBAC) supporting:
  - `super_admin` - Full system access
  - `dept_head` - Department management
  - `field_officer` - Issue resolution
  - `viewer` - Read-only access
- **Secure middleware** for route protection
- **Automatic session management** with cookie-based authentication

### 📊 Dashboard Overview
- **Real-time metrics** displaying:
  - Total issues reported
  - Resolution statistics with percentages
  - Issues in progress
  - New reports awaiting assignment
- **Interactive live map** showing issue locations with markers
- **Recent activity feed** with filterable issue updates
- **Responsive design** with dark/light theme support

### 🎯 Issue Management
- **Comprehensive issue listing** with advanced filtering:
  - Filter by status (Reported, In Progress, Resolved, Closed)
  - Filter by category (Public Works, Utilities, Parks & Rec, etc.)
  - Real-time search functionality
- **Bulk operations** for efficient issue management
- **Status updates** with automatic event logging
- **Priority management** (Low, Medium, High, Critical/Emergency)
- **Department assignment** and officer allocation

### 📋 Issue Details
- **Detailed issue views** with:
  - Complete timeline of events and status changes
  - Admin notes and internal communication
  - Photo attachments and documentation
  - Geolocation with interactive map
  - Citizen information and contact details
- **AI-powered verification** using Google Gemini for report legitimacy
- **Real-time updates** using Firestore listeners
- **Action buttons** for quick status changes and assignments

### 🏢 Department Management
- **Department CRUD operations**:
  - Create, read, update, and delete departments
  - Assign department heads
  - Manage officer assignments
- **Officer management**:
  - Add new field officers with automatic account creation
  - Role assignment and department allocation
  - Bulk officer operations
- **Automated seeding** of default departments and sample officers
- **Real-time synchronization** of department data

### 📈 Analytics Dashboard
- **Visual analytics** powered by Recharts:
  - Issues by category (bar charts)
  - Resolution status distribution (pie charts)
  - Trend analysis over time
- **Real-time data visualization** with automatic updates
- **Responsive charts** that adapt to different screen sizes
- **Color-coded categories** for easy identification

### 🗺️ Interactive Mapping
- **Live issue map** using Pigeon Maps:
  - Real-time issue locations
  - Status-based color coding
  - Interactive navigation between issues
  - Responsive map controls
- **Geolocation integration** with address display
- **Map clustering** for areas with multiple issues

### 🔔 Real-time Updates
- **Firestore listeners** providing instant updates for:
  - New issue reports
  - Status changes
  - Department assignments
  - User activities
- **Toast notifications** for user feedback
- **Live data synchronization** across all connected clients

### 🎨 Modern UI/UX
- **Shadcn/ui components** for consistent design
- **Tailwind CSS** for responsive styling
- **Lucide React icons** for modern iconography
- **Dark/light theme** toggle with system preference detection
- **Glassmorphism effects** and modern gradients
- **Mobile-responsive design** with adaptive layouts

### 🤖 AI Integration
- **Google Gemini AI** integration for:
  - Report verification and spam detection
  - Automatic legitimacy assessment
  - Image analysis for issue validation
- **Genkit framework** for AI workflow management
- **Server-side AI processing** for security and performance

## 🛠️ Technology Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety and developer experience
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Modern UI component library
- **Lucide React** - Icon library
- **React Hook Form** - Form management with validation
- **Zod** - Schema validation

### Backend & Services
- **Firebase Authentication** - User management and security
- **Firestore** - NoSQL database with real-time capabilities
- **Firebase Storage** - File and image storage
- **Google Gemini AI** - AI-powered content analysis
- **Genkit** - AI workflow framework

### Charts & Visualization
- **Recharts** - Data visualization library
- **Pigeon Maps** - Lightweight mapping solution
- **React Day Picker** - Date selection components

### Development Tools
- **ESLint** - Code linting and quality
- **PostCSS** - CSS processing
- **TypeScript** - Static type checking

## 🚀 Getting Started

### Prerequisites
- Node.js 20 or higher
- Firebase project with Firestore and Authentication enabled
- Google AI API key for Gemini integration

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd civiconnect-admin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase (env-based)**
  - Enable Authentication, Firestore, and Storage in your Firebase console
  - Create a `.env.local` file in the project root and set the following:
  ```bash
  NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
  NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
  NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
  # Optional
  NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

  # Server-only (used in AI flow)
  GEMINI_API_KEY=your_google_ai_api_key
  ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open http://localhost:9002 in your browser
   - Register a new admin account or login with existing credentials

### Additional Scripts
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Type checking
- `npm run genkit:dev` - Start Genkit AI development server
- `npm run genkit:watch` - Start Genkit in watch mode

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (app)/             # Protected app routes
│   │   ├── dashboard/     # Main dashboard
│   │   ├── issues/        # Issue management
│   │   ├── departments/   # Department management
│   │   └── analytics/     # Analytics dashboard
│   ├── login/             # Authentication pages
│   └── register/          
├── components/            # Reusable UI components
│   ├── ui/               # Shadcn/ui components
│   ├── app-shell.tsx     # Main application layout
│   ├── live-map.tsx      # Interactive mapping component
│   └── theme-provider.tsx # Theme management
├── hooks/                 # Custom React hooks
├── lib/                   # Utility functions and types
├── ai/                    # AI integration and flows
└── middleware.ts          # Route protection middleware
```

## 🔧 Configuration

### Firebase Setup
1. Create a new Firebase project
2. Enable Authentication with Email/Password
3. Create Firestore database
4. Update the configuration in `src/lib/firebase.ts`

### Department Seeding
The application automatically seeds default departments:
- Public Works
- Utilities
- Parks & Recreation
- Public Safety
- Code Enforcement
- Other

### User Roles
- **super_admin**: Full system access and user management
- **dept_head**: Department and officer management
- **field_officer**: Issue resolution and updates
- **viewer**: Read-only access to issues and analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of the CiviConnect ecosystem for municipal management solutions.

## 🏆 Team

Developed by **Team Web Weavers** for efficient municipal issue management and citizen service improvement.
