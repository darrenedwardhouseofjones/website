# Humanitarian Globe Specification

## Overview

An interactive 3D globe visualization that displays humanitarian issues around the world. Users can spin the globe and click on markers to view details about each humanitarian crisis. All data is managed through the UX Settings admin panel.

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
│  Add Issue ────────────► HumanitarianIssue ─────► Globe Render  │
│  Set Location             (with coords)           Markers        │
│  Add Details                                     Popups          │
│                                                                  │
│  USER INTERACTION:                                              │
│  Spin Globe ───────► Click Marker ───────► View Issue Details  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Prisma Models

```prisma
// ============================================
// HUMANITARIAN ISSUES
// ============================================
model HumanitarianIssue {
  id          String   @id @default(cuid())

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
  category    IssueCategory
  severity    Severity     @default(HIGH)
  status      IssueStatus  @default(ACTIVE)

  // Media
  imageUrl    String?// Optional image
  videoUrl    String?// Optional video link

  // Links
  sourceUrl   String?// External source
  donateUrl   String?// Donation link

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
  @@index([status])
  @@map("humanitarian_issues")
}

// ============================================
// ENUMS
// ============================================
enum IssueCategory {
  CONFLICT        // War, armed conflict
  FAMINE          // Food insecurity, hunger
  DISASTER        // Natural disasters
  DISPLACEMENT    // Refugees, IDPs
  HEALTH          // Disease outbreaks, healthcare
  CLIMATE         // Climate-related crises
  HUMAN_RIGHTS    // Human rights violations
  POVERTY         // Extreme poverty
  OTHER           // Other humanitarian issues
}

enum Severity {
  CRITICAL// Immediate life-threatening
  HIGH// Severe impact
  MEDIUM// Moderate impact
  LOW// Ongoing concern
}

enum IssueStatus {
  ACTIVE// Currently happening
  ESCALATING// Getting worse
  IMPROVING// Situation improving
  RESOLVED// No longer active
  ARCHIVED// Historical record
}
```

---

## Globe Implementation

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| 3D Globe | Three.js + React Three Fiber | WebGL rendering |
| Globe Library | react-globe.gl or custom | Globe with markers |
| Map Data | Natural Earth | Country geometries |
| Markers | Custom Three.js | Interactive pins |
| Popups | Radix UI Popover | Issue details |

### Globe Component

```tsx
// src/components/humanitarian/HumanitarianGlobe.tsx

'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Sphere, Html } from '@react-three/drei'
import { Suspense, useState } from 'react'
import * as THREE from 'three'

interface Issue {
  id: string
  title: string
  summary: string
  country: string
  latitude: number
  longitude: number
  category: IssueCategory
  severity: Severity
}

export function HumanitarianGlobe({ issues }: { issues: Issue[] }) {
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [hoveredIssue, setHoveredIssue] = useState<Issue | null>(null)

  // Convert lat/lng to 3D coordinates
  const latLngToVector3 = (lat: number, lng: number, radius: number) => {
    const phi = (90 - lat) * (Math.PI / 180)
    const theta = (lng + 180) * (Math.PI / 180)

    return new THREE.Vector3(
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    )
  }

  return (
    <div className="relative h-[600px] w-full">
      <Canvas camera={{ position: [0, 0, 300], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />

        <Suspense fallback={null}>
          {/* Earth Sphere */}
          <Sphere args={[100, 64, 64]}>
            <meshStandardMaterial
              map={earthTexture}
              bumpMap={bumpMap}
              bumpScale={0.5}
            />
          </Sphere>

          {/* Issue Markers */}
          {issues.map((issue) => {
            const position = latLngToVector3(
              issue.latitude,
              issue.longitude,
              102// Slightly above globe surface
            )

            return (
              <group key={issue.id} position={position}>
                {/* Marker Pin */}
                <mesh
                  onClick={() => setSelectedIssue(issue)}
                  onPointerOver={() => setHoveredIssue(issue)}
                  onPointerOut={() => setHoveredIssue(null)}
                >
                  <sphereGeometry args={[3, 16, 16]} />
                  <meshStandardMaterial
                    color={getSeverityColor(issue.severity)}
                    emissive={getSeverityColor(issue.severity)}
                    emissiveIntensity={hoveredIssue?.id === issue.id ? 0.5 : 0}
                  />
                </mesh>

                {/* Hover Label */}
                {hoveredIssue?.id === issue.id && (
                  <Html distanceFactor={200}>
                    <div className="rounded bg-background/95 px-3 py-2 shadow-lg">
                      <p className="font-semibold">{issue.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {issue.country}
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

      {/* Selected Issue Panel */}
      {selectedIssue && (
        <IssuePanel
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
        />
      )}

      {/* Legend */}
      <GlobeLegend />
    </div>
  )
}

function getSeverityColor(severity: Severity): string {
  switch (severity) {
    case 'CRITICAL': return '#DC2626'// Red
    case 'HIGH': return '#F97316'// Orange
    case 'MEDIUM': return '#EAB308'// Yellow
    case 'LOW': return '#22C55E'// Green
  }
}
```

### Issue Panel Component

```tsx
// src/components/humanitarian/IssuePanel.tsx

export function IssuePanel({ issue, onClose }: {
  issue: HumanitarianIssue
  onClose: () => void
}) {
  return (
    <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:top-4 md:bottom-auto md:w-96">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <Badge variant={getSeverityVariant(issue.severity)}>
                {issue.severity}
              </Badge>
              <CardTitle className="mt-2">{issue.title}</CardTitle>
              <CardDescription>{issue.country}</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{issue.summary}</p>

          {issue.imageUrl && (
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="mt-4 rounded-lg"
            />
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="outline">{issue.category}</Badge>
            <Badge variant="secondary">{issue.status}</Badge>
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          {issue.sourceUrl && (
            <Button variant="outline" asChild>
              <a href={issue.sourceUrl} target="_blank" rel="noopener">
                Learn More
              </a>
            </Button>
          )}
          {issue.donateUrl && (
            <Button asChild>
              <a href={issue.donateUrl} target="_blank" rel="noopener">
                Donate
              </a>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
```

---

## Frontend Display

### Globe Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  HUMANITARIAN ISSUES AROUND THE WORLD                           │
│  Explore current crises and learn how you can help               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                              ││
│  │                                                              ││
│  │                     [3D SPINNING GLOBE]                     ││
│  │                                                              ││
│  │              🔴 Ukraine      🟠 Yemen                        ││
│  │         🟡 Sudan    🔴 Gaza                                  ││
│  │                                                              ││
│  │                    [Interactive Markers]                     ││
│  │                                                              ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌──────────┐                                                    │
│  │ LEGEND   │                                                    │
│  │ ─────── │                                                    │
│  │ 🔴 Critical│                                                   │
│  │ 🟠 High   │                                                   │
│  │ 🟡 Medium │                                                   │
│  │ 🟢 Low    │                                                   │
│  └──────────┘                                                    │
│                                                                  │
│  ┌────────────────────────────────────────┐                     │
│  │ UKRAINE CONFLICT                    ✕│                     │
│  │ ─────────────────────────────────────│                     │
│  │ CRITICAL│ Conflict                    │                     │
│  │                                        │                     │
│  │ Ongoing conflict has displaced         │                     │
│  │ millions and created a humanitarian    │                     │
│  │ crisis affecting civilians...          │                     │
│  │                                        │                     │
│  │ [Learn More] [Donate]                  │                     │
│  └────────────────────────────────────────┘                     │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  CURRENT CRISES                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │ Ukraine   │ │ Yemen     │ │ Gaza      │ │ Sudan     │       │
│  │ Conflict  │ │ Crisis    │ │ Crisis    │ │ Conflict  │       │
│  │ 🔴Critical│ │ 🟠High    │ │ 🔴Critical│ │ 🟠High    │       │
│  │           │ │           │ │           │ │           │       │
│  │ [View]    │ │ [View]    │ │ [View]    │ │ [View]    │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Mobile Responsive

```
┌───────────────────────────┐
│ HUMANITARIAN ISSUES       │
├───────────────────────────┤
│                           │
│   [3D GLOBE - Touch]      │
│                           │
│   Drag to spin            │
│   Tap markers for details │
│                           │
├───────────────────────────┤
│ SELECTED ISSUE            │
│ ─────────────────────── │
│ Ukraine Conflict          │
│ 🔴 Critical               │
│                           │
│ Summary text here...      │
│                           │
│ [Learn More] [Donate]     │
├───────────────────────────┤
│ ALL ISSUES                │
│ ─────────────────────── │
│ ▸ Ukraine - Critical      │
│ ▸ Yemen - High            │
│ ▸ Gaza - Critical         │
│ ▸ Sudan - High            │
└───────────────────────────┘
```

---

## Admin Interface

### UX Settings - Humanitarian

```
┌─────────────────────────────────────────────────────────────────┐
│  UX SETTINGS > HUMANITARIAN                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  GLOBE SETTINGS                                                  │
│  ─────────────────────────────────────────────                  │
│                                                                  │
│  Auto-rotate Speed                                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 0.5                                                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Show Legend: [✓]                                               │
│  Default Zoom Level: [150]                                      │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  ISSUES                                   [+ Add Issue]         │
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
│  │ Sudan    │ Sudan       │ Conflict   │ High     │ Active │⋮ ││
│  └──────────┴─────────────┴────────────┴──────────┴────────┴──┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Add/Edit Issue Form

```
┌─────────────────────────────────────────────────────────────────┐
│  ADD HUMANITARIAN ISSUE                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Title *                                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Ukraine Conflict                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Summary *                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Ongoing conflict has displaced millions...                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Full Description                                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Rich text editor...]                                     │   │
│  │                                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  LOCATION                                                        │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Country *                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Ukraine▼                                                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Region                                                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Eastern Europe                                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Coordinates *                                                   │
│  ┌─────────────────────────┬─────────────────────────────────┐  │
│  │ Latitude: 48.3794       │ Longitude: 31.1656              │  │
│  └─────────────────────────┴─────────────────────────────────┘  │
│                                                                  │
│  [📍 Pick on Map]← Interactive map picker                        │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  CLASSIFICATION                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Category *             Severity *          Status *            │
│  ┌──────────────┐       ┌──────────────┐    ┌──────────────┐   │
│  │ Conflict▼   │       │ Critical▼    │    │ Active▼     │   │
│  └──────────────┘       └──────────────┘    └──────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  MEDIA & LINKS                                                   │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  Image URL                                                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://...                                               │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Source URL                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://un.org/...                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Donation URL                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ https://donate.redcross.org/...                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│  DISPLAY OPTIONS                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  [✓] Featured (show prominently)                                │
│  [✓] Active (visible on globe)                                  │
│                                                                  │
│  [Cancel]                              [Save Issue]              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Coordinate Picker

### Map Picker Component

```tsx
// src/components/admin/CoordinatePicker.tsx

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'

export function CoordinatePicker({
  value,
  onChange
}: {
  value: { lat: number; lng: number }
  onChange: (coords: { lat: number; lng: number }) => void
}) {
  const handleMapClick = (e: L.LeafletMouseEvent) => {
    onChange({
      lat: parseFloat(e.latlng.lat.toFixed(4)),
      lng: parseFloat(e.latlng.lng.toFixed(4))
    })
  }

  return (
    <div className="space-y-2">
      <MapContainer
        center={[value.lat || 0, value.lng || 0]}
        zoom={2}
        className="h-64 w-full rounded-lg"
        onClick={handleMapClick}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {value.lat && value.lng && (
          <Marker position={[value.lat, value.lng]} />
        )}
      </MapContainer>
      <p className="text-sm text-muted-foreground">
        Click on the map to set the location
      </p>
    </div>
  )
}
```

---

## API Endpoints

```
GET    /api/humanitarian/issues                  → List all active issues
GET    /api/humanitarian/issues/[slug]           → Get issue details
GET    /api/humanitarian/issues/featured         → Get featured issues

POST   /api/admin/humanitarian/issues            → Create issue (admin)
PUT    /api/admin/humanitarian/issues/[id]       → Update issue (admin)
DELETE /api/admin/humanitarian/issues/[id]       → Delete issue (admin)

GET    /api/admin/humanitarian/settings          → Get globe settings (admin)
PUT    /api/admin/humanitarian/settings          → Update settings (admin)
```

---

## Issue Categories

| Category | Description | Example |
|----------|-------------|---------|
| CONFLICT | War, armed conflict, civil war | Ukraine, Gaza, Sudan |
| FAMINE | Food insecurity, hunger crises | Yemen, Horn of Africa |
| DISASTER | Natural disasters | Turkey earthquake, Pakistan floods |
| DISPLACEMENT | Refugees, internally displaced | Syria, Myanmar |
| HEALTH | Disease outbreaks, healthcare | Ebola, COVID-19 |
| CLIMATE | Climate-related crises | Pacific islands, drought |
| HUMAN_RIGHTS | Rights violations | Various |
| POVERTY | Extreme poverty situations | Various |
| OTHER | Other humanitarian issues | Various |

---

## Tasks

### Phase 1: Database
- [ ] Create Prisma schema for humanitarian models
- [ ] Run migration
- [ ] Seed sample issues for testing

### Phase 2: Globe Component
- [ ] Set up Three.js/React Three Fiber
- [ ] Create globe with Earth texture
- [ ] Implement marker placement from coordinates
- [ ] Add orbit controls (drag, zoom, rotate)
- [ ] Implement auto-rotation

### Phase 3: Interaction
- [ ] Create marker click handling
- [ ] Build issue detail panel
- [ ] Add hover effects on markers
- [ ] Implement legend component

### Phase 4: Admin Interface
- [ ] Create issue list view
- [ ] Build add/edit issue form
- [ ] Implement coordinate picker
- [ ] Add image upload support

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
