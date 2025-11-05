# Color Scheme Picker

A web application for experimenting with color schemes and UI design. Built with Next.js, TypeScript, and React.

## Features

- Interactive color wheel picker with HSB sliders
- Save colors to collections with custom names
- User authentication with NextAuth
- PostgreSQL database with Prisma ORM
- Real-time color preview and adjustments
- Export color values in hex and HSB formats
- Dark theme UI

## Tech Stack

- **Framework**: Next.js 16.0.1 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **React**: 19.2.0

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database

### Installation

1. Clone the repository

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your database connection string and authentication secrets:
```
DATABASE_URL="postgresql://USERNAME@localhost:5432/ui-playground?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"
```

4. Create the PostgreSQL database:
```bash
createdb ui-playground
```

5. Run database migrations:
```bash
npx prisma db push
```

6. Generate Prisma client:
```bash
npx prisma generate
```

7. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ColorPicker/       # Modular color picker components
│   ├── Button.tsx
│   ├── Card.tsx
│   └── ...
├── context/               # React context providers
│   └── AppContext.tsx     # Global app state
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   └── prisma.ts         # Prisma client
├── prisma/               # Database schema and migrations
│   └── schema.prisma
├── types/                # TypeScript type definitions
└── DOCUMENTATION.md      # Detailed documentation

```

## Documentation

See [DOCUMENTATION.md](./DOCUMENTATION.md) for detailed information about:
- Architecture and design patterns
- Component structure
- Database schema
- API endpoints
- Authentication flow
- Development guidelines

## Development

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Database

View and manage your database with Prisma Studio:
```bash
npx prisma studio
```

## License

MIT
