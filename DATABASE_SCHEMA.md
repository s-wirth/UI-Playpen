# Database Schema Diagram

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Color : owns
    User ||--o{ ColorPalette : owns
    User ||--o{ Font : owns
    User ||--o{ IconSet : owns
    User ||--o{ Theme : owns
    User ||--o{ Collection : owns
    User ||--o{ ColorScheme : owns
    User ||--o{ Account : has
    User ||--o{ Session : has

    Collection ||--o{ Color : contains
    Collection }o--|| User : "belongs to"

    ColorPalette }o--o{ Color : includes
    ColorPalette }o--|| User : "belongs to"
    ColorPalette ||--o{ Theme : "used in"

    Theme }o--|| User : "belongs to"
    Theme }o--o| ColorPalette : references
    Theme }o--o| Font : "primary font"
    Theme }o--o| Font : "secondary font"
    Theme }o--o| IconSet : references

    Font }o--|| User : "belongs to"
    Font ||--o{ Theme : "used as primary"
    Font ||--o{ Theme : "used as secondary"

    IconSet }o--|| User : "belongs to"
    IconSet ||--o{ Theme : "used in"

    ColorScheme }o--|| User : "belongs to"

    Account }o--|| User : "belongs to"
    Session }o--|| User : "belongs to"

    User {
        string id PK
        string email UK
        string name
        string password
        string image
        datetime emailVerified
        datetime createdAt
        datetime updatedAt
    }

    Color {
        string id PK
        string name
        string hex
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Collection {
        string id PK
        string name UK
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    ColorPalette {
        string id PK
        string name
        string description
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Font {
        string id PK
        string name
        string fontFamily
        string source
        string[] weights
        string[] styles
        string fallback
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    IconSet {
        string id PK
        string name
        string source
        string style
        string size
        string strokeWidth
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Theme {
        string id PK
        string name
        string description
        string colorPaletteId FK
        string primaryFontId FK
        string secondaryFontId FK
        string iconSetId FK
        string spacing
        string borderRadius
        boolean shadows
        boolean isPublic
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    ColorScheme {
        string id PK
        string name
        string primary
        string secondary
        string accent
        string background
        string text
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    Account {
        string id PK
        string userId FK
        string type
        string provider
        string providerAccountId UK
        string refresh_token
        string access_token
        int expires_at
        string token_type
        string scope
        string id_token
        string session_state
    }

    Session {
        string id PK
        string sessionToken UK
        string userId FK
        datetime expires
    }

    VerificationToken {
        string identifier
        string token UK
        datetime expires
    }
```

## Relationship Cardinalities

### User Relationships
- **User → Color**: One-to-Many (User owns many Colors)
- **User → ColorPalette**: One-to-Many (User owns many Palettes)
- **User → Font**: One-to-Many (User owns many Fonts)
- **User → IconSet**: One-to-Many (User owns many Icon Sets)
- **User → Theme**: One-to-Many (User owns many Themes)
- **User → Collection**: One-to-Many (User owns many Collections)
- **User → ColorScheme**: One-to-Many (User owns many Color Schemes)
- **User → Account**: One-to-Many (OAuth accounts)
- **User → Session**: One-to-Many (Active sessions)

### Resource Relationships
- **Collection → Color**: One-to-Many (Collection contains many Colors)
- **ColorPalette ↔ Color**: Many-to-Many (Palettes include Colors, Colors can be in multiple Palettes)

### Theme Composition (all optional)
- **Theme → ColorPalette**: Many-to-One, Optional (Theme references one Palette)
- **Theme → Font (primary)**: Many-to-One, Optional (Theme has one primary Font)
- **Theme → Font (secondary)**: Many-to-One, Optional (Theme has one secondary Font)
- **Theme → IconSet**: Many-to-One, Optional (Theme references one Icon Set)

## Key Features

### Standalone Resources
Each resource type (Color, ColorPalette, Font, IconSet) can exist independently without being part of a Theme.

### Flexible Composition
Themes optionally reference other resources. All references are nullable, allowing:
- Minimal themes (name only)
- Partial themes (colors only, no fonts)
- Complete themes (all resources)

### Reusability
- Same ColorPalette can be used in multiple Themes
- Same Font can be primary in one Theme, secondary in another
- Updating a ColorPalette updates all Themes using it

### Many-to-Many: ColorPalette ↔ Color
Requires junction table (handled by Prisma):
```prisma
model ColorPaletteColor {
  colorPalette   ColorPalette @relation(...)
  colorPaletteId String
  color          Color        @relation(...)
  colorId        String
  role           String?      // "primary", "secondary", "accent", etc.
  order          Int?         // For maintaining color order

  @@id([colorPaletteId, colorId])
}
```

### Unique Constraints
- User email (unique)
- Collection name per user (unique together)
- Provider + providerAccountId (unique together for OAuth)
- Session token (unique)
- Verification token (unique)

## Migration Strategy

### Phase 1: Add new models
1. Create ColorPalette, Font, IconSet, Theme models
2. Keep existing Color, Collection, ColorScheme models
3. No breaking changes to existing data

### Phase 2: Connect relationships
1. Add many-to-many for ColorPalette ↔ Color
2. Add Collection → Color relationship if not exists
3. Add Theme → Resource references

### Phase 3: UI Implementation
1. Create palette management
2. Add font configuration
3. Add icon set management
4. Build theme composer

## Notes

- **ColorScheme vs ColorPalette**: ColorScheme is structured (primary, secondary, accent, background, text). ColorPalette is flexible (any number of colors with optional roles).
- **isPublic flag**: Allows users to share themes publicly (future feature)
- **Junction tables**: Prisma handles many-to-many relationships automatically with implicit tables
