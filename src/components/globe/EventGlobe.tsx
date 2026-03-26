"use client";

import { useRef, useState, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sphere, Html } from "@react-three/drei";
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

// Globe component
function Globe() {
  const globeRef = useRef<THREE.Mesh>(null);

  // Create Earth texture with continents
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;

    // Ocean background
    ctx.fillStyle = "#1a365d";
    ctx.fillRect(0, 0, 2048, 1024);

    // Add some gradient for depth
    const gradient = ctx.createRadialGradient(1024, 512, 0, 1024, 512, 1024);
    gradient.addColorStop(0, "rgba(26, 54, 93, 0.3)");
    gradient.addColorStop(1, "rgba(10, 30, 60, 0.8)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2048, 1024);

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;

    // Latitude lines
    for (let lat = -80; lat <= 80; lat += 20) {
      const y = ((90 - lat) / 180) * 1024;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(2048, y);
      ctx.stroke();
    }

    // Longitude lines
    for (let lng = -180; lng < 180; lng += 30) {
      const x = ((lng + 180) / 360) * 2048;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }

    // Simple continent shapes (approximated)
    ctx.fillStyle = "#14B8A7";
    ctx.globalAlpha = 0.6;

    // Africa (simplified)
    ctx.beginPath();
    ctx.ellipse(1100, 550, 150, 200, 0, 0, Math.PI * 2);
    ctx.fill();

    // Europe (simplified)
    ctx.beginPath();
    ctx.ellipse(1100, 280, 100, 80, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Asia (simplified)
    ctx.beginPath();
    ctx.ellipse(1400, 350, 250, 150, 0, 0, Math.PI * 2);
    ctx.fill();

    // North America (simplified)
    ctx.beginPath();
    ctx.ellipse(400, 300, 150, 180, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // South America (simplified)
    ctx.beginPath();
    ctx.ellipse(550, 650, 80, 180, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Australia (simplified)
    ctx.beginPath();
    ctx.ellipse(1700, 700, 80, 60, 0, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  useFrame(() => {
    if (globeRef.current) {
      globeRef.current.rotation.y += 0.001;
    }
  });

  return (
    <Sphere ref={globeRef} args={[2, 64, 64]}>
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
      // Pulse animation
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
        <Html distanceFactor={10} position={[0, 0.1, 0]} center>
          <div className="bg-white px-2 py-1 rounded shadow-lg text-xs max-w-[200px] whitespace-nowrap overflow-hidden text-ellipsis">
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

// Scene component
function Scene({ events, onMarkerClick, selectedEvent }: EventGlobeProps) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#14B8A7" />

      <Suspense fallback={null}>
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
