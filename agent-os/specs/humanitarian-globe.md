# Humanitarian Globe Specification

## Overview

An interactive 3D globe visualization that displays **both humanitarian crises AND humanitarian projects** (organizations/initiatives working for humanity) Users can:

- Spin the globe and click on markers to view details
- **Toggle between viewing Crises and Projects** using a filter
- See where help is needed AND who is helping

All data is managed through the UX Settings admin panel.

---

## Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    HUMANITARIAN GLOBE FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ADMIN                      DATABASE              FRONTEND       │
│  ─────                      ────────              ────────       │
│                                                                  │
│  Add Crisis/Project ─────► GlobeMarker ─────────► Globe Render  │
│  Set Location                 (with type)           Markers        │
│  Add Details                                       Popups        │
│                                                                  │
│  USER INTERACTION:                                              │
│  1. Select View: [Crises | Projects | All]                      │
│  2. Spin Globe ───────► Click Marker ───────► View Details      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Marker Types

| Type | Color | Icon | Description |
|------|-------|------|-------------|
| **Crisis** | Red/Orange/Yellow | ⚠️ Alert | Problems needing attention |
| **Project** | Green/Blue | ✅ Heart | Organizations/initiatives helping |

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// GLOBE MARKERS (Unified model for both types)
// ============================================
model GlobeMarker {
  id          String   @id @default(cuid())

  // Marker Type
  markerType  MarkerType// CRISIS or PROJECT

  // Basic Info
  title       String
  slug        String   @unique
  summary     String   @db.Text
  description String?  @db.Text

  // Location
  country     String// e.g., "Ukraine", "Yemen"
  region      String?// e.g., "Eastern Europe", "Middle East"
  latitude    Float// Decimal coordinates
  longitude   Float

  // Categorization
  category    MarkerCategory
  severity    Severity     @default(HIGH)
  status      MarkerStatus @default(ACTIVE)

  // Media
  imageUrl    String?// Optional image
  videoUrl    String?// Optional video link
  logoUrl     String?// For projects - organization logo

  // Links
  websiteUrl  String?// Project website or source
  donateUrl   String?// Donation link
  contactUrl  String?// Contact for projects

  // Project-specific fields
  organization    String?// Organization name
  organizationType String?// NGO, Non-profit, Government, etc.
  peopleHelped    Int?// Number of people helped
  startDate       DateTime?// When project started

  // Display
  featured    Boolean  @default(false)
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)

  // Dates
  reportedAt  DateTime @default(now())
  updatedAt   DateTime?
  expiresAt   DateTime?// Optional expiration

  // Stats
  viewCount   Int      @default(0)

  createdAt   DateTime @default(now())
  updatedAt_  DateTime @updatedAt

  @@index([country])
  @@index([category])
  @@index([markerType])
  @@index([status])
  @@map("globe_markers")
}

// ============================================
// ENUMS
// ============================================
enum MarkerType {
  CRISIS// Problems/issues needing attention
  PROJECT// Organizations/initiatives helping
}

enum MarkerCategory {
  // Crisis Categories
  CONFLICT        // War, armed conflict
  FAMINE          // Food insecurity, hunger
  DISASTER        // Natural disasters
  DISPLACEMENT    // Refugees, IDPs
  HEALTH          // Disease outbreaks, healthcare
  CLIMATE         // Climate-related crises
  HUMAN_RIGHTS    // Human rights violations
  POVERTY         // Extreme poverty

  // Project Categories
  FOOD_AID        // Food distribution, farming support
  MEDICAL         // Healthcare, medical aid
  EDUCATION       // Schools, training programs
  SHELTER         // Housing, refugee support
  CLEAN_WATER     // Water access projects
  HUMANITARIAN    // General humanitarian aid
  DEVELOPMENT     // Community development
  ADVOCACY        // Human rights, policy work
}

enum Severity {
  CRITICAL// Immediate life-threatening / Major impact
  HIGH// Severe impact
  MEDIUM// Moderate impact
  LOW// Ongoing concern
}

enum MarkerStatus {
  ACTIVE// Currently happening / Operating
  ESCALATING// Getting worse
  IMPROVING// Situation improving
  COMPLETED// Project completed
  PAUSED// Temporarily paused
  RESOLVED// No longer active
  ARCHIVED// Historical record
}
```

---

## Frontend Display

### Globe Page with Toggle

```
┌─────────────────────────────────────────────────────────────────┐
│  HUMANITARIAN ISSUES & PROJECTS AROUND THE WORLD               │
│  Explore where help is needed and who is helping                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ VIEW FILTER                                                 ││
│  │                                                              ││
│  │  [🔴 Crises] [🟢 Projects] [🌍 All]          ││
│  │      23          15           38                             ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                              ││
│  │                                                              ││
│  │                     [3D SPINNING GLOBE]                     ││
│  │                                                              ││
│  │  🔴 Ukraine(Crisis)    🟢 Red Cross(Project)                ││
│  │  🟡 Sudan(Crisis)       🟢 UNICEF(Project)                  ││
│  │  🔴 Gaza(Crisis)        🟢 Doctors Without Borders          ││
│  │                                                              ││
│  │                    [Interactive Markers]                     ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌──────────┐┌──────────┐                                      │
│  │ CRISIS   ││ PROJECT  │  LEGEND                              │
│  │ LEGEND   ││ LEGEND   │  ──────                              │
│  │ ────── ││ ────── │  🔴 Critical                         │
│  │ 🔴 Critical││ 🟢 Food Aid │  🟠 High                             │
│  │ 🟠 High   ││ 🟢 Medical │  🟡 Medium                           │
│  │ 🟡 Medium ││ 🟢 Shelter │  🟢 Low                              │
│  │ 🟢 Low    ││ 🟢 Education│                                     │
│  └──────────┘└──────────┘                                      │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ SELECTED: Ukraine Conflict                              ✕││
│  │ ─────────────────────────────────────────────────────────── ││
│  │ ⚠️ CRISIS │ 🔴 Critical │ Conflict                        ││
│  │                                                              ││
│  │ Ongoing conflict has displaced millions and created a        ││
│  │ humanitarian crisis affecting civilians...                  ││
│  │                                                              ││
│  │ 📍 Ukraine, Eastern Europe                                  ││
│  │ Reported: March 2024                                        ││
│  │                                                              ││
│  │ [Learn More] [Donate to Help]                               ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  CURRENT CRISES              │  ACTIVE PROJECTS                    │
│  ───────────────             │  ───────────────                    │
│  ┌───────────┐┌───────────┐ │ ┌───────────┐┌───────────┐        │
│  │ Ukraine   ││ Gaza      │ │ │ Red Cross ││ UNICEF    │        │
│  │ 🔴Critical││🔴Critical│ │ │ 🟢Medical ││ 🟢Food Aid │        │
│  │ [View]    ││ [View]    │ │ │ 2.3M helped││ 1.5M helped│        │
│  └───────────┘└───────────┘ │ └───────────┘└───────────┘        │
└─────────────────────────────────────────────────────────────────┘
```

### Project Detail Panel

```
┌─────────────────────────────────────────────────────────────────┐
│  DOCTORS WITHOUT BORDERS                                    ✕│
│  ─────────────────────────────────────────────────────────── │
│  ✅ PROJECT │ 🟢 Medical Aid │ Active                        │
│  │                                                              │
│  │ Providing emergency medical care to communities affected   │
│  │ by conflict, natural disasters, and healthcare crises...   │
│  │                                                              │
│  │ 📍 Multiple Locations (Global)                              │
│  │ 🏥 Méical Aid                                                │
│  │ 👥 Organization: Médecins Sans Frontières                   │
│  │ 📅 Operating since: 1971                                    │
│  │ 👤 People helped: 15M+                                      │
│  │                                                              │
│  │ [Visit Website] [Donate] [Contact]                          │
│  └─────────────────────────────────────────────────────────────┘
```

---

## Globe Component

### Updated Globe with Filter

```tsx
// src/components/humanitarian/HumanitarianGlobe.tsx

'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Sphere, Html } from '@react-three/drei'
import { Suspense, useState } from 'react'
import * as THREE from 'three'

type ViewFilter = 'all' | 'crises' | 'projects'

interface GlobeMarker {
  id: string
  title: string
  summary: string
  country: string
  latitude: number
  longitude: number
  markerType: MarkerType
  category: MarkerCategory
  severity: Severity
  organization?: string
}

export function HumanitarianGlobe({ markers }: { markers: GlobeMarker[] }) {
  const [selectedMarker, setSelectedMarker] = useState<GlobeMarker | null>(null)
  const [hoveredMarker, setHoveredMarker] = useState<GlobeMarker | null>(null)
  const [viewFilter, setViewFilter] = useState<ViewFilter>('all')

  // Filter markers based on view selection
  const filteredMarkers = markers.filter(marker => {
    if (viewFilter === 'all') return true
    if (viewFilter === 'crises') return marker.markerType === 'CRISIS'
    if (viewFilter === 'projects') return marker.markerType === 'PROJECT'
    return true
  })

  // Get marker color based on type and severity
  const getMarkerColor = (marker: GlobeMarker) => {
    if (marker.markerType === 'PROJECT') {
      return '#22C55E' // Green for projects
    }
    // Crisis colors based on severity
    switch (marker.severity) {
      case 'CRITICAL': return '#DC2626'// Red
      case 'HIGH': return '#F97316'// Orange
      case 'MEDIUM': return '#EAB308'// Yellow
      case 'LOW': return '#22C55E'// Green
      default: return '#6B7280'
    }
  }

  // Get marker icon
  const getMarkerIcon = (marker: GlobeMarker) => {
    return marker.markerType === 'PROJECT' ? 'heart' : 'alert'
  }

  return (
    <div className="relative h-[600px] w-full">
      {/* View Filter */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
        <Button
          variant={viewFilter === 'all' ? 'default' : 'outline'}
          onClick={() => setViewFilter('all')}
        >
          🌍 All ({markers.length})
        </Button>
        <Button
          variant={viewFilter === 'crises' ? 'default' : 'outline'}
          onClick={() => setViewFilter('crises')}
        >
          ⚠️ Crises ({markers.filter(m => m.markerType === 'CRISIS').length})
        </Button>
        <Button
          variant={viewFilter === 'projects' ? 'default' : 'outline'}
          onClick={() => setViewFilter('projects')}
        >
          ✅ Projects ({markers.filter(m => m.markerType === 'PROJECT').length})
        </Button>
      </div>

      <Canvas camera={{ position: [0, 0, 300], fov: 50 }}>
        {/* ... globe rendering code ... */}
        <Suspense fallback={null}>
          <Sphere args={[100, 64, 64]}>
            <meshStandardMaterial map={earthTexture} />
          </Sphere>

          {/* Render filtered markers */}
          {filteredMarkers.map((marker) => {
            const position = latLngToVector3(marker.latitude, marker.longitude, 102)
            const color = getMarkerColor(marker)

            return (
              <group key={marker.id} position={position}>
                <mesh
                  onClick={() => setSelectedMarker(marker)}
                  onPointerOver={() => setHoveredMarker(marker)}
                  onPointerOut={() => setHoveredMarker(null)}
                >
                  <sphereGeometry args={[3, 16, 16]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={hoveredMarker?.id === marker.id ? 0.5 : 0}
                  />
                </mesh>

                {/* Hover Label */}
                {hoveredMarker?.id === marker.id && (
                  <Html distanceFactor={200}>
                    <div className="rounded bg-background/95 px-3 py-2 shadow-lg">
                      <div className="flex items-center gap-2">
                        {marker.markerType === 'PROJECT' ? (
                          <span className="text-green-500">✅</span>
                        ) : (
                          <span className="text-red-500">⚠️</span>
                        )}
                        <p className="font-semibold">{marker.title}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {marker.organization || marker.country}
                      </p>
                    </div>
                  </Html>
                )}
              </group>
            )
          })}
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={120}
          maxDistance={500}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* Selected Marker Panel */}
      {selectedMarker && (
        <MarkerPanel
          marker={selectedMarker}
          onClose={() => setSelectedMarker(null)}
        />
      )}

      {/* Dual Legend */}
      <div className="absolute bottom-4 left-4 space-y-2">
        {viewFilter !== 'projects' && (
          <Card className="p-2">
            <p className="text-xs font-semibold">Crises</p>
            <div className="mt-1 space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                <span>Critical</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="h-2 w-2 rounded-full bg-orange-500" />
                <span>High</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="h-2 w-2 rounded-full bg-yellow-500" />
                <span>Medium</span>
              </div>
            </div>
          </Card>
        )}
        {viewFilter !== 'crises' && (
          <Card className="p-2">
            <p className="text-xs font-semibold">Projects</p>
            <div className="mt-1 space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span>Active</span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
```

---

## Admin Interface

### Unified Management with Tabs

```
┌─────────────────────────────────────────────────────────────────┐
│  UX SETTINGS > HUMANITARIAN GLOBE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [⚠️ Crises] [✅ Projects] [⚙️ Settings]                          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  CRISES                                   [+ Add Crisis]         │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Filters: [All Status ▼] [All Categories ▼] [Search...]│
│                                                                  │
│  ┌──────────┬─────────────┬────────────┬──────────┬────────┬──┐│
│  │ Title    │ Country     │ Category   │ Severity │ Status │⋮ ││
│  ├──────────┼─────────────┼────────────┼──────────┼────────┼──┤│
│  │ Ukraine  │ Ukraine     │ Conflict   │ Critical │ Active │⋮ ││
│  │ Yemen    │ Yemen       │ Famine     │ High     │ Active │⋮ ││
│  │ Gaza     │ Palestine   │ Conflict   │ Critical │ Escalat│⋮ ││
│  └──────────┴─────────────┴────────────┴──────────┴────────┴──┘│
│                                                                  │
│  PROJECTS                               [+ Add Project]        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌──────────┬─────────────┬────────────┬──────────┬────────┬──┐│
│  │ Org      │ Country     │ Category   │ Helped   │ Status │⋮ ││
│  ├──────────┼─────────────┼────────────┼──────────┼────────┼──┤│
│  │ Red Cross│ Global      │ Medical    │ 2.3M     │ Active │⋮ ││
│  │ UNICEF   │ Multiple    │ Food Aid   │ 1.5M     │ Active │⋮ ││
│  │ MSF      │ Global      │ Medical    │ 15M      │ Active │⋮ ││
│  └──────────┴─────────────┴────────────┴──────────┴────────┴──┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Add Project Form

```
┌─────────────────────────────────────────────────────────────────┐
│  ADD HUMANITARIAN PROJECT                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  MARKER TYPE *                                                   │
│  ● Crisis  ○ Project                                             │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  ORGANIZATION INFO (for Projects)                               │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Organization Name *                                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Doctors Without Borders                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Organization Type                                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ NGO▼                                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Logo URL                                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://.../logo.png                                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  BASIC INFO                                                      │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Emergency Medical Care in Conflict Zones                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Summary *                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Providing emergency medical care to communities...        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  LOCATION                                                        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Country *           Region                                      │
│  ┌──────────────┐    ┌──────────────────────────────────────┐   │
│  │ Global▼     │    │ Multiple Regions                      │   │
│  └──────────────┘    └──────────────────────────────────────┘   │
│                                                                  │
│  Coordinates *                                                   │
│  ┌─────────────────────────┬─────────────────────────────────┐  │
│  │ Latitude: 0            │ Longitude: 0                     │  │
│  └─────────────────────────┴─────────────────────────────────┘  │
│                                                                  │
│  [📍 Pick on Map]                                                │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  PROJECT DETAILS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Category *           Status            Start Date               │
│  ┌──────────────┐    ┌──────────────┐┌──────────────────────┐   │
│  │ Medical▼    │    │ Active▼     ││ [Select date]        │   │
│  └──────────────┘    └──────────────┘└──────────────────────┘   │
│                                                                  │
│  People Helped (approx)                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 15000000                                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  LINKS                                                           │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Website URL                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://doctorswithoutborders.org                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Donate URL                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://donate.doctorswithoutborders.org                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DISPLAY OPTIONS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [✓] Featured (show prominently)                                │
│  [✓] Active (visible on globe)                                  │
│                                                                  │
│  [Cancel]                              [Save Project]            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Category Reference

### Crisis Categories

| Category | Icon | Description |
|----------|------|-------------|
| CONFLICT | ⚔️ | War, armed conflict, civil war |
| FAMINE | 🍽 | Food insecurity, hunger crises |
| DISASTER | 🌪️ | Natural disasters |
| DISPLACEMENT | 🏃 | Refugees, internally displaced |
| HEALTH | 🏥 | Disease outbreaks, healthcare crises |
| CLIMATE | 🌡️ | Climate-related crises |
| HUMAN_RIGHTS | ⚖️ | Human rights violations |
| POVERTY | 💰 | Extreme poverty situations |

### Project Categories

| Category | Icon | Description |
|----------|------|-------------|
| FOOD_AID | 🍲 | Food distribution, farming support |
| MEDICAL | 🏥 | Healthcare, medical aid |
| EDUCATION | 📚 | Schools, training programs |
| SHELTER | 🏠 | Housing, refugee support |
| CLEAN_WATER | 💧 | Water access projects |
| HUMANITARIAN | 🤝 | General humanitarian aid |
| DEVELOPMENT | 🏗️ | Community development |
| ADVOCACY | 📢 | Human rights, policy work |

---

## API Endpoints

```
GET    /api/humanitarian/markers                    → List all markers (with type filter)
GET    /api/humanitarian/markers/[slug]             → Get marker details
GET    /api/humanitarian/markers/featured           → Get featured markers
GET    /api/humanitarian/crises                     → List crises only
GET    /api/humanitarian/projects                   → List projects only

POST   /api/admin/humanitarian/markers              → Create marker (admin)
PUT    /api/admin/humanitarian/markers/[id]         → Update marker (admin)
DELETE /api/admin/humanitarian/markers/[id]         → Delete marker (admin)

GET    /api/admin/humanitarian/settings             → Get globe settings (admin)
PUT    /api/admin/humanitarian/settings             → Update settings (admin)
```

---

## Tasks

### Phase 1: Database
- [ ] Update Prisma schema with unified GlobeMarker model
- [ ] Add MarkerType enum
- [ ] Run migration
- [ ] Seed sample crises and projects

### Phase 2: Globe Component
- [ ] Set up Three.js/React Three Fiber
- [ ] Create globe with Earth texture
- [ ] Implement marker placement with type differentiation
- [ ] Add filter buttons (Crises/Projects/All)
- [ ] Implement different marker colors by type

### Phase 3: Interaction
- [ ] Create marker click handling
- [ ] Build unified detail panel (works for both types)
- [ ] Add hover effects with type indicator
- [ ] Implement dual legend component

### Phase 4: Admin Interface
- [ ] Create tabbed management view
- [ ] Build unified add/edit form with conditional fields
- [ ] Add project-specific fields (organization, people helped)
- [ ] Implement coordinate picker

### Phase 5: Polish
- [ ] Mobile responsive design
- [ ] Loading states
- [ ] Error handling
- [ ] Performance optimization

---

## Dependencies

```json
{
  "dependencies": {
    "three": "^0.160.0",
    "@react-three/fiber": "^8.15.0",
    "@react-three/drei": "^9.92.0",
    "react-leaflet": "^4.2.1",
    "leaflet": "^1.9.4"
  }
}
```

---

## Related Specs

- Authentication & RBAC
- UX Settings Architecture
