# BotTrainer - AI Workspace Management Platform

**Milestone 1**: User authentication and workspace management

## Project Overview

BotTrainer is a modern workspace management platform for AI training projects. Built with React, TypeScript, and Tailwind CSS on the frontend, with Lovable Cloud (Supabase) powering the backend.

## Features (Milestone 1)

✅ **User Authentication**
- Secure JWT-based registration and login
- Email/password authentication
- Auto-redirect for authenticated users
- Session persistence

✅ **Dashboard**
- Grid view of all workspaces
- Beautiful card-based layout
- Create new workspaces with modal form
- Real-time workspace updates

✅ **Workspace Management**
- Create workspaces with name and type (Student/Trainer/Custom)
- View workspace details
- Four action buttons (Upload Dataset, Train, Test, Validate)
- Coming in Milestone 2: Full functionality for actions

✅ **Professional UI/UX**
- Responsive design for all screen sizes
- Gradient color scheme (blue/purple)
- Smooth animations and transitions
- Toast notifications for all actions
- Loading states and disabled buttons

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router DOM** for navigation
- **shadcn/ui** component library
- **Lucide React** for icons

### Backend (Lovable Cloud)
- **Authentication** with JWT tokens
- **PostgreSQL Database** for data persistence
- **Row Level Security (RLS)** for data protection
- Auto-generated API with type safety

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm installed

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:8080`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── ui/             # shadcn/ui components
│   ├── Navbar.tsx      # Navigation bar with logout
│   └── WorkspaceModal.tsx  # Create workspace modal
├── hooks/
│   └── useAuth.tsx     # Authentication context & hooks
├── pages/
│   ├── Index.tsx       # Landing/redirect page
│   ├── Register.tsx    # User registration
│   ├── Login.tsx       # User login
│   ├── Dashboard.tsx   # Workspace grid view
│   └── WorkspaceView.tsx  # Individual workspace page
├── integrations/
│   └── supabase/       # Auto-generated backend client
└── App.tsx             # Main app with routing
```

## Database Schema

### profiles
- `id` (UUID, Primary Key) - References auth.users
- `name` (TEXT) - User's full name
- `email` (TEXT) - User's email
- `created_at` (TIMESTAMP) - Account creation date

### workspaces
- `id` (UUID, Primary Key)
- `name` (TEXT) - Workspace name
- `type` (TEXT) - Workspace type (Student/Trainer/Custom)
- `user_id` (UUID) - References auth.users
- `created_at` (TIMESTAMP) - Creation date

## Key Features Explained

### Authentication Flow
1. Users register with name, email, and password
2. Profile automatically created via database trigger
3. JWT token stored in browser
4. Auto-redirect to dashboard when logged in
5. Logout clears session and redirects to login

### Workspace Management
1. Dashboard shows all user workspaces in a grid
2. Click "+ Create New Workspace" to open modal
3. Fill in name and select type
4. Workspace instantly appears in the grid
5. Click any workspace to view details

### Security
- Row Level Security (RLS) ensures users only see their own data
- JWT tokens for secure authentication
- All database queries filtered by user ID
- Password hashing handled automatically

## Roadmap

### Milestone 1 (✅ Complete)
- User registration and login
- Dashboard with workspace grid
- Create/view workspaces
- Professional UI with responsive design

### Milestone 2 (Coming Soon)
- Upload Dataset functionality
- Train model feature
- Test trained models
- Validate model accuracy
- Real-time training progress
- Dataset visualization

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

This project is built on Lovable and can be deployed directly from the Lovable interface:

1. Click **Share → Publish** in Lovable
2. Your app will be deployed automatically
3. Get a custom domain in Project Settings

Or deploy manually:

```bash
npm run build
# Deploy the dist/ folder to your hosting provider
```

## Contributing

This is Milestone 1 of the BotTrainer project. Contributions and feedback are welcome!

## License

MIT License - feel free to use this project as a template for your own applications.

---

