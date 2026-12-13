<div align="center">
  <img src="./public/taskflow-logo.svg" alt="TaskFlow Logo" width="64" height="64" />
  <h1>TaskFlow</h1> https://ai.studio/apps/d7afba62-df2a-4dfd-887e-8b54cdb6b51f 
  <p><strong>Plan smarter. Stay organized. Get things done.</strong></p>
</div>

TaskFlow is a production-grade, full-stack personal task management and multi-user collaboration web application built with React, TypeScript, Tailwind CSS, Express, and Google Gemini AI.

---

## What is TaskFlow?

TaskFlow is a modern workspace designed to eliminate cognitive overload through disciplined UI design, real-time analytics, natural-language AI assistance, and secure peer collaboration. It combines essential productivity tools with advanced modules for profile management, document and spreadsheet handling, and team messaging.

---

## Core Modules & Features

### 1. Public SaaS Landing Page (`/`)
- Professional conversion-optimized homepage with 10 responsive sections (Hero, Trust Strip, Features, How It Works, Preview, Why TaskFlow, FAQ, Final CTA, Footer).
- Seamless navigation into login, registration, and the authenticated dashboard.

### 2. Task Management Dashboard (`/dashboard`)
- KPI summary cards (Total, Completed, Pending, Due Today) and live completion progress bar.
- Interactive Recharts analytics visualizing category distribution and completion status.
- Quick natural language task capture via Google Gemini (`gemini-3.1-flash-lite`).
- Comprehensive filtering, searching, and sorting (by priority and due date).

### 3. Profile Management
- Professional profile settings page to edit full name, display name, verified email, bio, and phone number.
- Custom avatar image upload with size and format validation.
- Header profile dropdown for quick account settings and navigation.

### 4. File Upload & Management
- Dedicated files section supporting CSV, XLSX, XLS, PDF, DOCX, TXT, PNG, JPG, and JPEG.
- Drag-and-drop file picker with size validation (up to 10MB).
- Tabular text/CSV snippet previews, direct downloads, and secure deletion.
- Task association to link documents and spreadsheets directly to active tasks.

### 5. Team Chat
- Modern conversation interface featuring a left-panel conversation list and active chat thread.
- Send and receive text messages, view sender timestamps, and monitor unread indicators.
- Task reference sharing to discuss specific deliverables directly within team chats.

### 6. TaskFlow Connect (Collaboration Prototype)
- Multi-user profiles and switching.
- Email invitations and secure 6-digit invite codes (with 10-minute expiry).
- Task assignment workflow with accept/decline actions and real-time cross-tab synchronization.

---

## Project Architecture

```text
TaskFlow/
├── public/
│   └── taskflow-logo.svg     # TaskFlow SVG logo icon
├── server.ts                 # Express server with Vite middleware & Gemini API proxy routes
├── package.json              # Dependencies & build scripts
├── tsconfig.json             # TypeScript configuration
├── vite.config.ts            # Vite bundler configuration
└── src/
    ├── App.tsx               # Main router & state controller
    ├── components/
    │   ├── LandingPage.tsx   # Public SaaS landing page
    │   ├── Sidebar.tsx       # Responsive navigation & profile bar
    │   ├── SummaryCards.tsx  # KPI metrics & progress bar
    │   ├── DashboardChart.tsx# Recharts visual analytics
    │   ├── QuickCaptureBar.tsx# Gemini natural language parser
    │   ├── TaskToolbar.tsx   # Search, filters, & sorting controls
    │   ├── TaskList.tsx      # Task list with empty & no-results states
    │   ├── TaskRow.tsx       # Accessible task items
    │   ├── TaskModal.tsx     # Add/edit modal with AI step suggestions
    │   ├── ProfileView.tsx   # Profile management settings
    │   ├── FilesView.tsx     # File upload & document manager
    │   ├── ChatView.tsx      # Team chat messaging interface
    │   └── ConnectViews.tsx  # TaskFlow Connect collaboration views
    ├── types/                # TypeScript interfaces (task.ts, connect.ts, modules.ts)
    └── utils/                # Logic, filtering, storage, and module persistence helpers
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Execution

1. **Clone the repository**:
   ```bash
   git clone https://github.com/username/taskflow.git
   cd taskflow
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for production**:
   ```bash
   npm run build
   ```

---

## Backend Migration Plan

TaskFlow currently uses robust local persistence (`localStorage`) for demonstration and development. To transition to a production multi-user environment:
1. **Authentication**: Integrate Firebase Authentication or Supabase Auth for secure user sign-in and session management.
2. **Database**: Migrate collections (`users`, `tasks`, `files`, `conversations`, `messages`, `invitations`) to Cloud Firestore.
3. **Storage**: Configure Firebase Storage or AWS S3 with secure access control rules for document and image uploads.
4. **Email Delivery**: Connect an SMTP relay service (SendGrid, Mailgun) for verified email invitations.

---

## Contributing

Contributions are welcome! Please follow standard fork-and-pull workflows and ensure all code passes TypeScript compilation (`npm run lint`) and production builds (`npm run build`).

---

## License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.
