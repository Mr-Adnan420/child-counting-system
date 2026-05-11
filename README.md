# ChildCount - Child Counting Management System

A modern, responsive Child Counting Management System built with React, Tailwind CSS, Firebase Authentication, and Firestore.

## Features

- **Secure Authentication** — Email/password sign up and login via Firebase Auth
- **User-Private Data** — Each user can only view, manage, edit, and delete their own child records
- **Child Records Management** — Full CRUD operations with real-time Firestore sync
- **Automatic Age Calculation** — DOB-based automatic age-in-months calculation
- **Age Categories** — Automatic categorization (0-5, 6-11, 12-23, 24-35, 36-47, 48-59, 60+ months)
- **Dashboard Analytics** — Summary stats, gender distribution pie chart, age category bar chart
- **Search & Filter** — Search by name/parent/location, filter by gender and age category
- **Excel/PDF Export** — Export filtered data to Excel (.xlsx) or PDF
- **Excel Import** — Bulk import child records from Excel spreadsheets
- **Responsive Design** — Mobile-friendly, clean, professional UI with Tailwind CSS

## Tech Stack

- **Frontend:** React 19 + Vite
- **Styling:** Tailwind CSS 4
- **Authentication:** Firebase Auth
- **Database:** Cloud Firestore (real-time)
- **Charts:** Recharts
- **Export:** SheetJS (xlsx), jsPDF + jspdf-autotable
- **Icons:** React Icons (Feather)
- **Notifications:** React Hot Toast

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with Authentication and Firestore enabled

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Mr-Adnan420/child-counting-system.git
   cd child-counting-system
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

4. Fill in your Firebase configuration in `.env`:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Email/Password sign-in
4. Enable **Cloud Firestore** in production mode
5. Add the following Firestore security rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /children/{childId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── config/          # Firebase configuration
├── contexts/        # React context (Auth)
├── components/
│   ├── auth/        # PrivateRoute
│   ├── common/      # LoadingSpinner, ConfirmDialog
│   ├── children/    # ChildForm, ChildTable
│   ├── dashboard/   # StatCard, Charts
│   └── layout/      # Navbar, Layout
├── pages/           # Login, Signup, Dashboard, ChildrenList, AddChild, EditChild, ViewChild
├── utils/           # helpers, firestoreService, importExport
├── App.jsx
├── main.jsx
└── index.css
```

## License

MIT
