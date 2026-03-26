"use client";

import { useRef, useState, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";

interface EventMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  source: string;
  countries: string[];
}

interface EventGlobeProps {
  events: EventMarker[];
  onMarkerClick?: (event: EventMarker) => void;
  selectedEvent?: EventMarker | null;
}

// Convert lat/lng to 3D position on sphere
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// Globe component with real Earth texture (no rotation - handled by parent group)
function Globe() {
  // Load real Earth texture (NASA Blue Marble)
  const earthTexture = useTexture("/images/earth-texture.jpg");

  return (
    <Sphere args={[2, 64, 64]}>
      <meshStandardMaterial
        map={earthTexture}
        roughness={0.3}
        metalness={0.05}
        emissive="#1a365d"
        emissiveIntensity={0.3}
        emissiveMap={earthTexture}
      />
    </Sphere>
  );
}

// Fallback globe with procedural texture while loading (no rotation - handled by parent group)
function GlobeFallback() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    // Simple blue ocean
    ctx.fillStyle = "#1a365d";
    ctx.fillRect(0, 0, 512, 256);

    // Add loading text
    ctx.fillStyle = "#14B8A7";
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Loading Earth...", 256, 128);

    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <Sphere args={[2, 64, 64]}>
      <meshStandardMaterial
        map={texture}
        roughness={0.8}
        metalness={0.1}
      />
    </Sphere>
  );
}

// Event marker component
function EventMarkerMesh({
  event,
  onClick,
  isSelected,
}: {
  event: EventMarker;
  onClick: () => void;
  isSelected: boolean;
}) {
  const markerRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const position = useMemo(() => {
    return latLngToVector3(event.lat, event.lng, 2.05);
  }, [event.lat, event.lng]);

  useFrame(() => {
    if (markerRef.current) {
      const scale = isSelected ? 1.5 : hovered ? 1.3 : 1;
      markerRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
    }
  });

  return (
    <mesh
      ref={markerRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[0.03, 16, 16]} />
      <meshStandardMaterial
        color={isSelected ? "#F97316" : hovered ? "#FBBF24" : "#EF4444"}
        emissive={isSelected ? "#F97316" : "#EF4444"}
        emissiveIntensity={0.5}
      />
      {(hovered || isSelected) && (
        <Html distanceFactor={4} position={[0, 0.05, 0]} center>
          <div className="bg-white px-1 py-0.5 rounded shadow text-[6px] max-w-[100px] whitespace-nowrap overflow-hidden text-ellipsis">
            {event.title}
          </div>
        </Html>
      )}
    </mesh>
  );
}

// Atmosphere glow
function Atmosphere() {
  return (
    <Sphere args={[2.15, 64, 64]}>
      <meshStandardMaterial
        color="#14B8A7"
        transparent
        opacity={0.1}
        side={THREE.BackSide}
      />
    </Sphere>
  );
}

// Globe group containing globe and markers (no auto-rotation - user controls via drag)
function GlobeGroup({ events, onMarkerClick, selectedEvent }: EventGlobeProps) {
  return (
    <group>
      <Suspense fallback={<GlobeFallback />}>
        <Globe />
        <Atmosphere />

        {events.map((event) => (
          <EventMarkerMesh
            key={event.id}
            event={event}
            onClick={() => onMarkerClick?.(event)}
            isSelected={selectedEvent?.id === event.id}
          />
        ))}
      </Suspense>
    </group>
  );
}

// Scene component
function Scene({ events, onMarkerClick, selectedEvent }: EventGlobeProps) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <hemisphereLight args={["#ffffff", "#444444", 0.8]} />
      <directionalLight position={[10, 10, 5]} intensity={2.5} />
      <directionalLight position={[-10, 5, 10]} intensity={1.5} />
      <directionalLight position={[0, -10, 5]} intensity={1.0} />

      <GlobeGroup
        events={events}
        onMarkerClick={onMarkerClick}
        selectedEvent={selectedEvent}
      />

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={8}
        rotateSpeed={0.5}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

// Main export
export default function EventGlobe({ events, onMarkerClick, selectedEvent }: EventGlobeProps) {
  return (
    <div className="w-full h-full min-h-[500px] bg-gradient-to-b from-gray-900 to-gray-800 rounded-xl overflow-hidden">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <Scene events={events} onMarkerClick={onMarkerClick} selectedEvent={selectedEvent} />
      </Canvas>
    </div>
  );
}
