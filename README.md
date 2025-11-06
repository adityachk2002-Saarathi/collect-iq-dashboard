# Collect-IQ Collections Management Dashboard

A standalone Next.js application for Collections Management at Saarathi Finance.

## Features

- **Dashboard**: View and filter collections data with advanced search
- **File Upload**: Upload loan details and payment links CSV files
- **Communication**: Send WhatsApp, SMS, and Email communications
- **Audit Trail**: Track all uploads and communication history
- **Responsive Design**: Mobile-first approach with touch-friendly interface

## Getting Started

### Prerequisites

- Node.js 18+
- Django backend running on port 8000

### Environment Setup

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_DJANGO_API_BASE=http://localhost:8000
```

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the Collections dashboard.

## Authentication

The app integrates with Saarathi Finance's authentication system via JWT tokens. Users from the Collections department can access the dashboard through the main intranet portal.

## Architecture

- **Frontend**: Next.js with TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Django REST Framework with PostgreSQL
- **Authentication**: JWT-based with department-level permissions
- **Communication**: WhatsApp (Exotel), SMS (Airtel), Email services

## Deployment

This is a standalone Next.js application that can be deployed independently from the main branch-iq-dashboard.