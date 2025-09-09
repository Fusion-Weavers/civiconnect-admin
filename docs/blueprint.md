# **App Name**: Civitas Insights

## Core Features:

- Admin Authentication: Secure admin login using Firebase Authentication, supporting role-based access control (super_admin, dept_head, field_officer, viewer).
- Dashboard Overview: Display key metrics, an interactive map of issues, and a recent activity feed.
- Issue Management: List, filter, and search reported issues; update statuses and assign issues to departments/officers.
- Issue Details: Show a timeline of events, citizen comments, images, and map location for each issue.
- Department Management: Manage departments and officers; assign reports and track resolution rates per department.
- Basic Analytics Dashboard: Visualize reports by category and resolution rates using Recharts.
- Real-time Updates Listener: Use Firestore onSnapshot to provide instant updates for new reports, status changes, and citizen comments.

## Style Guidelines:

- Primary color: Deep blue (#30475E) to convey trust and stability, aligning with a government-style interface.
- Background color: Light gray (#F0F4F8), offering a clean and professional backdrop.
- Accent color: Muted green (#74AF7D) for calls to action and highlights, representing progress and resolution.
- Body and headline font: 'Inter', sans-serif. Provides a modern, objective, and neutral look suitable for a professional dashboard.
- Use React Icons library for clear, simple icons representing issue categories and actions.
- Responsive design adapting to desktop, tablet, and mobile devices, using Tailwind CSS grid system for consistent spacing and alignment.
- Subtle transitions on data updates and modal appearances to enhance user experience without distraction.