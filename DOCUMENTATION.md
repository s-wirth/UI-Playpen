# Documentation

Comprehensive documentation for the Color Scheme Picker application.

## Table of Contents

1. [Architecture](#architecture)
2. [Component Structure](#component-structure)
3. [State Management](#state-management)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Authentication](#authentication)
7. [Color Picker Implementation](#color-picker-implementation)
8. [Development Guidelines](#development-guidelines)

## Architecture

### Tech Stack Overview

- **Next.js 16.0.1**: React framework with App Router
- **React 19.2.0**: UI library with modern hooks and concurrent features
- **TypeScript**: Type-safe development
- **Tailwind CSS v4**: Utility-first CSS framework
- **Prisma ORM**: Database toolkit with type-safe queries
- **PostgreSQL**: Relational database
- **NextAuth.js**: Authentication library

### Directory Structure

```
color-scheme-picker/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   └── auth/
│   │       ├── [...nextauth]/    # NextAuth endpoints
│   │       │   └── route.ts
│   │       └── register/         # User registration
│   │           └── route.ts
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout with providers
│   └── page.tsx                  # Home page
│
├── components/                   # React components
│   ├── ColorPicker/              # Color picker module
│   │   ├── index.tsx             # Main wrapper with header
│   │   ├── ColorPickerContext.tsx # Internal state management
│   │   ├── ColorPickerWheel.tsx  # Canvas wheel + HSB sliders
│   │   ├── ColorDisplay.tsx      # Color preview + inputs
│   │   └── ColorCollections.tsx  # Saved colors display
│   ├── Badge.tsx                 # Status badge component
│   ├── Button.tsx                # Reusable button component
│   ├── Card.tsx                  # Container card component
│   ├── Header.tsx                # Page header component
│   └── SessionProvider.tsx       # NextAuth session wrapper
│
├── context/                      # Global state management
│   └── AppContext.tsx            # App-wide state with reducer
│
├── lib/                          # Utility libraries
│   ├── auth.ts                   # NextAuth configuration
│   └── prisma.ts                 # Prisma client singleton
│
├── prisma/                       # Database
│   ├── schema.prisma             # Database schema
│   └── migrations/               # Migration history
│
├── types/                        # TypeScript definitions
│   ├── AppContext.d.ts           # App state types
│   ├── ColorTypes.d.ts           # Color-related types
│   └── next-auth.d.ts            # NextAuth type extensions
│
├── .env                          # Environment variables (not committed)
├── .env.example                  # Environment template
├── CLAUDE.md                     # Project guidelines
├── package.json                  # Dependencies
├── prisma.config.ts              # Prisma configuration
└── tsconfig.json                 # TypeScript configuration
```

## Component Structure

### ColorPicker Module

The ColorPicker is split into multiple components with shared state through `ColorPickerContext`.

#### ColorPickerContext.tsx

Manages internal color picker state:
- HSB values (hue, saturation, brightness)
- Color pin position on canvas
- Canvas ref for drawing
- Color conversion utilities (HSL ↔ Hex)
- User interaction handlers

**Key Functions:**
- `hslToHex(h, s, l)`: Converts HSL to hex color
- `loadColor(hex)`: Loads saved color into picker
- `generateRandomColor()`: Generates random color
- `handleCanvasClick(e)`: Handles wheel interactions

#### ColorPickerWheel.tsx (Columns 1-2)

**Features:**
- 250x250px canvas with color wheel
- 10px white center circle
- Visual pin showing selected color
- Three range sliders for H, S, B values

**Canvas Rendering:**
- Uses polar coordinates for circular color wheel
- Hue: 0-360° (angle around circle)
- Saturation: 0-100% (distance from center)
- Lightness formula: `brightness * (1 - saturation/200)`

#### ColorDisplay.tsx (Column 3)

**Features:**
- 128x128px color preview square
- Editable hex input with validation
- Editable HSB inputs (H: 0-360°, S/B: 0-100%)
- Copy-to-clipboard buttons

#### ColorCollections.tsx (Columns 4-5)

**Features:**
- Displays collections from AppContext
- Collapsible sections
- 4-column grid of saved colors
- Click to load color into picker

#### Main ColorPicker (index.tsx)

**Features:**
- Wraps all sub-components in ColorPickerProvider
- Header with Random/Save buttons
- Collection dropdown selector
- Integrates with AppContext for saving

### Reusable Components

#### Button.tsx
**Variants:** primary, secondary, outline
**Sizes:** sm, md, lg
**Usage:** `<Button variant="primary" size="md">Click</Button>`

#### Card.tsx
**Props:** title (optional)
**Usage:** Container for grouped content with dark theme styling

#### Badge.tsx
**Variants:** default, success, warning, error
**Usage:** `<Badge variant="success">Active</Badge>`

#### Header.tsx
**Props:** title, subtitle
**Usage:** Page-level headers with consistent styling

## State Management

### AppContext (Global State)

Uses React's `useReducer` for predictable state updates.

**State Structure:**
```typescript
interface AppState {
  colorScheme: ColorScheme;        // Current color scheme
  collections: ColorCollection[];  // All color collections
  activeCollection: string;        // Currently selected collection
}
```

**Actions:**
- `SET_COLOR_SCHEME`: Update entire color scheme
- `UPDATE_COLOR`: Update single color in scheme
- `ADD_COLOR_TO_COLLECTION`: Add color to collection
- `REMOVE_COLOR_FROM_COLLECTION`: Remove color by name
- `RENAME_COLOR_IN_COLLECTION`: Rename a saved color
- `SET_ACTIVE_COLLECTION`: Switch active collection
- `CREATE_COLLECTION`: Add new collection
- `DELETE_COLLECTION`: Remove collection
- `RENAME_COLLECTION`: Rename collection

**Helper Methods:**
```typescript
const {
  state,
  setColorScheme,
  updateColor,
  addColorToCollection,
  removeColorFromCollection,
  renameColorInCollection,
  setActiveCollection,
  createCollection,
  deleteCollection,
  renameCollection,
  getCollection,
  getAllCollections,
  getState
} = useAppContext();
```

### ColorPickerContext (Local State)

Manages color picker internal state, isolated from global app state.

**Benefits:**
- Encapsulated color manipulation logic
- Independent of database/API
- Reusable color picker component
- Optimal re-render performance

## Database Schema

### User Model
```prisma
model User {
  id            String          @id @default(cuid())
  name          String?
  email         String          @unique
  emailVerified DateTime?
  image         String?
  password      String?         # Hashed with bcryptjs
  accounts      Account[]       # OAuth accounts
  sessions      Session[]       # Active sessions
  colorSchemes  ColorScheme[]   # User's color schemes
  collections   Collection[]    # User's collections
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
}
```

### Account Model (OAuth)
```prisma
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}
```

### Session Model
```prisma
model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### ColorScheme Model
```prisma
model ColorScheme {
  id         String   @id @default(cuid())
  name       String
  primary    String   # Hex color
  secondary  String
  accent     String
  background String
  text       String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId     String
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

### Collection Model
```prisma
model Collection {
  id        String   @id @default(cuid())
  name      String
  colors    Color[]
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, name])  # User can't have duplicate collection names
}
```

### Color Model
```prisma
model Color {
  id           String     @id @default(cuid())
  name         String     # Display name
  hex          String     # Hex color value
  collection   Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  collectionId String
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  @@unique([collectionId, name])  # Unique names within collection
}
```

### Relationships

- User → ColorSchemes (one-to-many)
- User → Collections (one-to-many)
- Collection → Colors (one-to-many, cascade delete)
- User → Accounts (one-to-many, OAuth)
- User → Sessions (one-to-many)

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/register`
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "clx123...",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Errors:**
- `400`: Email and password required
- `400`: User already exists
- `500`: Server error

#### POST `/api/auth/signin`
NextAuth endpoint for signing in.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### GET `/api/auth/session`
Get current session information.

**Response:**
```json
{
  "user": {
    "id": "clx123...",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "expires": "2024-12-31T23:59:59.999Z"
}
```

#### POST `/api/auth/signout`
Sign out current user.

## Authentication

### NextAuth Configuration

**Location:** `lib/auth.ts`

**Strategy:** JWT-based sessions (no session table for credentials)

**Provider:** Credentials provider with bcrypt password hashing

**Flow:**
1. User submits email/password
2. `authorize()` finds user in database
3. Password compared using bcrypt
4. JWT token created with user ID
5. Session includes user info from token

**Session Callback:**
```typescript
async session({ session, token }) {
  if (token && session.user) {
    session.user.id = token.sub!;
  }
  return session;
}
```

### Using Authentication

**Client Components:**
```typescript
'use client';
import { useSession, signIn, signOut } from 'next-auth/react';

function Component() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;
  if (status === 'unauthenticated') return <div>Not signed in</div>;

  return <div>Signed in as {session.user.email}</div>;
}
```

**Server Components:**
```typescript
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

async function ServerComponent() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin');
  }

  return <div>User ID: {session.user.id}</div>;
}
```

**API Routes:**
```typescript
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Use session.user.id for database queries
}
```

## Color Picker Implementation

### Color Model

The color picker uses a custom HSB (Hue, Saturation, Brightness) model with a modified lightness calculation.

**Color Space:**
- **Hue (H):** 0-360° - Position around the color wheel
- **Saturation (S):** 0-100% - Distance from center (color intensity)
- **Brightness (B):** 0-100% - Overall lightness control

**Lightness Formula:**
```typescript
actualLightness = brightness * (1 - saturation / 200)
```

This formula ensures:
- At center (S=0): lightness = brightness
- At edge (S=100): lightness = brightness/2
- Smooth gradients across the wheel

### Canvas Rendering

**Algorithm:**
```typescript
for (let angle = 0; angle < 360; angle += 0.5) {
  for (let r = innerRadius; r <= radius; r++) {
    const normalizedDistance = (r - innerRadius) / (radius - innerRadius);
    const sat = normalizedDistance * 100;
    const lightness = brightness - (normalizedDistance * (brightness / 2));

    ctx.fillStyle = `hsl(${angle}, ${sat}%, ${lightness}%)`;
    // Draw pixel at polar coordinates
  }
}
```

**Performance Considerations:**
- Canvas renders on brightness or pin position changes
- Uses `useMemo` for derived color calculations
- Effect dependencies carefully managed to prevent unnecessary renders

### Color Conversion

**HSL to Hex:**
```typescript
function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color);
  };
  return `#${[f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('')}`;
}
```

**Hex to HSL:**
```typescript
function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  // Calculate hue
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / delta + 2) / 6;
    else h = ((r - g) / delta + 4) / 6;
  }

  // Calculate HSL saturation and lightness
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return { h: h * 360, s: s * 100, l: l * 100 };
}
```

### User Interactions

**Canvas Click:**
1. Get click coordinates relative to canvas
2. Scale to canvas internal dimensions
3. Calculate polar coordinates from center
4. Check if within wheel radius
5. Convert to HSB values
6. Update state

**Slider Changes:**
- Directly update HSB state
- Pin position recalculated from HSB
- Canvas redraws with new brightness
- Color preview updates

**Loading Saved Colors:**
1. Convert hex to HSL
2. Reverse lightness formula to get brightness
3. Set HSB state
4. Pin position automatically updates

## Development Guidelines

### Code Style

**From CLAUDE.md:**
- No emojis in code, comments, commits, or documentation
- Keep text concise and direct
- Professional tone throughout
- Commit messages: short, no AI mentions, focus on what changed

**TypeScript:**
- Use strict mode
- Define interfaces for all props and data structures
- Avoid `any` types
- Use type inference where possible

**React:**
- Use functional components with hooks
- Keep components focused on single responsibility
- Extract reusable logic into custom hooks
- Use `useCallback` and `useMemo` appropriately

### Component Guidelines

**File Organization:**
- One component per file
- Co-locate related components in subdirectories
- Index files for clean imports
- Type definitions in `/types` directory

**State Management:**
- Use local state for UI-only concerns
- Use Context for shared application state
- Use reducer pattern for complex state logic
- Keep state as close to where it's used as possible

**Props:**
- Define explicit interfaces
- Use optional props with `?`
- Provide sensible defaults
- Document complex prop behavior

### Database Migrations

**Creating Migrations:**
```bash
npx prisma migrate dev --name descriptive_name
```

**Applying Migrations:**
```bash
npx prisma migrate deploy
```

**Schema Changes:**
1. Edit `prisma/schema.prisma`
2. Run migration command
3. Review generated SQL
4. Test thoroughly
5. Commit schema + migration files

### Testing Authentication

**Create Test User:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

**Sign In:**
```typescript
import { signIn } from 'next-auth/react';

await signIn('credentials', {
  email: 'test@example.com',
  password: 'password123',
  redirect: false
});
```

### Common Tasks

**Add New Database Model:**
1. Add model to `prisma/schema.prisma`
2. Create migration: `npx prisma migrate dev`
3. Regenerate client: `npx prisma generate`
4. Create TypeScript types if needed
5. Update API routes

**Add New API Endpoint:**
1. Create route file in `app/api/[endpoint]/route.ts`
2. Export HTTP methods: `GET`, `POST`, `PUT`, `DELETE`
3. Add authentication checks if needed
4. Handle errors with proper status codes
5. Return JSON responses

**Add New Component:**
1. Create file in `components/`
2. Define props interface
3. Implement component
4. Export as default
5. Add to parent component

### Debugging

**Database Issues:**
```bash
npx prisma studio           # Open database GUI
npx prisma db push          # Force sync schema
npx prisma migrate reset    # Reset database (destructive)
```

**Authentication Issues:**
- Check `NEXTAUTH_SECRET` is set
- Verify `NEXTAUTH_URL` matches your domain
- Check browser console for errors
- Use `signIn` with `redirect: false` for debugging

**Color Picker Issues:**
- Check canvas ref is not null
- Verify HSB values are in correct ranges
- Test color conversion with known values
- Check effect dependencies

### Performance Optimization

**React:**
- Use `React.memo` for expensive components
- Implement `useMemo` for derived values
- Use `useCallback` for event handlers
- Avoid inline function definitions in JSX

**Database:**
- Use proper indexes on frequently queried fields
- Select only needed fields with `select`
- Use `include` sparingly
- Implement pagination for large datasets

**Next.js:**
- Use Server Components where possible
- Implement dynamic imports for large components
- Optimize images with `next/image`
- Enable caching for API routes

## Troubleshooting

### Common Errors

**"User was denied access on the database"**
- Check DATABASE_URL username matches your PostgreSQL user
- Verify database exists: `psql -l`
- Ensure user has proper permissions

**"Module not found: Can't resolve '@/...'"**
- Check `tsconfig.json` paths configuration
- Verify file exists at expected location
- Restart development server

**"Prisma Client is not configured"**
- Run `npx prisma generate`
- Check `lib/prisma.ts` exports correctly
- Verify Prisma Client version matches CLI

**"Invalid credentials" on sign in**
- Verify password is hashed in database
- Check bcrypt comparison logic
- Ensure email case matches exactly

### Getting Help

- Check Next.js documentation: https://nextjs.org/docs
- Check Prisma documentation: https://www.prisma.io/docs
- Check NextAuth documentation: https://next-auth.js.org
- Review error logs in browser console and terminal
