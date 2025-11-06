# Collect-IQ Dashboard

A modern, responsive dashboard for managing loan collections and communications built with Next.js, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Dashboard Overview**: Real-time loan data visualization and collection metrics
- **CSV Upload**: Bulk upload loan details and payment links
- **Communication Management**: Send WhatsApp, SMS, and Email notifications
- **Individual & Bulk Operations**: Handle single or multiple loan accounts
- **JWT Authentication**: Secure user authentication
- **Audit Logging**: Track all uploads and communications
- **Responsive Design**: Works seamlessly on desktop and mobile

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, TypeScript, React 18
- **Styling**: Tailwind CSS, Shadcn/ui components
- **State Management**: Zustand
- **Build Tool**: Turbopack
- **Backend**: Django REST Framework (separate repository)

## 📋 Prerequisites

- Node.js 18+
- npm or yarn

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/collect-iq-dashboard.git
   cd collect-iq-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (optional)
   ```bash
   # Create .env.local if needed
   echo "NEXT_PUBLIC_DJANGO_API_BASE=http://localhost:8000" > .env.local
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3001
   ```

## 🏗️ Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🧪 Development Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Type checking
npm run type-check
```

## 🔧 Configuration

### Environment Variables

- `NEXT_PUBLIC_DJANGO_API_BASE`: Backend API URL (default: `http://localhost:8000`)

### Backend Setup

This frontend requires a Django backend. Set up the backend from:
```
https://github.com/pranshu-saarathi/test-apis.git
```

## 📁 Project Structure

```
collect-iq-dashboard/
├── src/
│   ├── app/                 # Next.js app router
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components
│   │   └── ...             # Feature components
│   ├── contexts/           # React contexts
│   ├── services/           # API services
│   └── styles/             # Global styles
├── public/                 # Static assets
├── package.json
├── tsconfig.json
└── README.md
```

## 🎯 Key Features Explained

### Dashboard
- View loan collection data with pagination
- Real-time data updates
- Responsive table layout

### CSV Upload
- Drag & drop file upload
- Progress tracking
- Error handling and validation
- Audit logging for uploads

### Communication
- Individual loan account communication
- Bulk communication for multiple accounts
- Support for WhatsApp, SMS, and Email
- Template-based messaging

### Authentication
- JWT-based authentication
- Secure token management
- Automatic token refresh

## 🐛 Troubleshooting

### Port Already in Use
If port 3001 is busy:
```bash
# Kill process on port 3001
lsof -i :3001
kill -9 <PID>
```

### Backend Connection Issues
Ensure the Django backend is running on port 8000:
```bash
cd /path/to/backend
python manage.py runserver
```

## 📝 API Integration

The frontend communicates with a Django REST API. Key endpoints:

- `GET /api/dashboard/` - Fetch dashboard data
- `POST /api/upload-csv/` - Upload CSV files
- `POST /api/send-communication/` - Send communications
- `POST /api/auth/login/` - User authentication

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Run linting: `npm run lint`
5. Build and test: `npm run build`
6. Commit changes: `git commit -m "Add feature"`
7. Push to branch: `git push origin feature-name`
8. Create a Pull Request

## 📄 License

This project is proprietary software developed for Saarathi Finance.

## 📞 Support

For support or questions, please contact the development team.

---

**Built with ❤️ by Saarathi Finance Team**