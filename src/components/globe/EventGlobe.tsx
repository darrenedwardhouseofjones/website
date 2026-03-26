"use client";

import { useRef, useState, useMemo, Suspense, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

// Globe component with real Earth texture
function Globe() {
  const globeRef = useRef<THREE.Mesh>(null);

  // Create a procedural Earth-like texture with recognizable continents
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;

    // Ocean - deep blue
    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0, 0, 2048, 1024);

    // Add ocean gradient for depth
    const oceanGradient = ctx.createLinearGradient(0, 0, 2048, 1024);
    oceanGradient.addColorStop(0, "#0d1f3c");
    oceanGradient.addColorStop(0.5, "#0a1628");
    oceanGradient.addColorStop(1, "#0d1f3c");
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, 0, 2048, 1024);

    // Draw continents with more realistic shapes using paths
    // Land color - teal/green
    ctx.fillStyle = "#14B8A7";
    ctx.globalAlpha = 0.85;

    // Scale factors (lon: -180 to 180 maps to 0-2048, lat: 90 to -90 maps to 0-1024)
    const lonToX = (lon: number) => ((lon + 180) / 360) * 2048;
    const latToY = (lat: number) => ((90 - lat) / 180) * 1024;

    // Draw a polygon from lat/lng coordinates
    const drawLand = (coords: [number, number][]) => {
      ctx.beginPath();
      const [startLon, startLat] = coords[0];
      ctx.moveTo(lonToX(startLon), latToY(startLat));
      for (let i = 1; i < coords.length; i++) {
        const [lon, lat] = coords[i];
        ctx.lineTo(lonToX(lon), latToY(lat));
      }
      ctx.closePath();
      ctx.fill();
    };

    // North America (more realistic shape)
    ctx.beginPath();
    ctx.moveTo(lonToX(-168), latToY(65)); // Alaska west
    ctx.lineTo(lonToX(-140), latToY(70)); // Northern Alaska
    ctx.lineTo(lonToX(-100), latToY(75)); // Arctic Canada
    ctx.lineTo(lonToX(-70), latToY(72)); // Baffin Island
    ctx.lineTo(lonToX(-55), latToY(65)); // Greenland
    ctx.lineTo(lonToX(-50), latToY(45)); // Newfoundland
    ctx.lineTo(lonToX(-55), latToY(40)); // New York area
    ctx.lineTo(lonToX(-75), latToY(35)); // Florida
    ctx.lineTo(lonToX(-90), latToY(20)); // Mexico
    ctx.lineTo(lonToX(-105), latToY(25)); // Mexico west coast
    ctx.lineTo(lonToX(-120), latToY(35)); // California
    ctx.lineTo(lonToX(-125), latToY(50)); // British Columbia
    ctx.lineTo(lonToX(-130), latToY(55)); // Alaska panhandle
    ctx.lineTo(lonToX(-168), latToY(65)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Central America
    ctx.beginPath();
    ctx.moveTo(lonToX(-90), latToY(20)); // Mexico
    ctx.lineTo(lonToX(-85), latToY(15)); // Honduras
    ctx.lineTo(lonToX(-80), latToY(10)); // Panama
    ctx.lineTo(lonToX(-85), latToY(18)); // Guatemala
    ctx.closePath();
    ctx.fill();

    // South America (more realistic)
    ctx.beginPath();
    ctx.moveTo(lonToX(-80), latToY(10)); // Colombia north
    ctx.lineTo(lonToX(-60), latToY(5)); // Venezuela
    ctx.lineTo(lonToX(-50), latToY(-5)); // Brazil north
    ctx.lineTo(lonToX(-35), latToY(-10)); // Brazil east
    ctx.lineTo(lonToX(-40), latToY(-25)); // Brazil south east
    ctx.lineTo(lonToX(-50), latToY(-30)); // Paraguay
    ctx.lineTo(lonToX(-55), latToY(-35)); // Argentina
    ctx.lineTo(lonToX(-65), latToY(-55)); // Argentina south
    ctx.lineTo(lonToX(-70), latToY(-50)); // Chile south
    ctx.lineTo(lonToX(-75), latToY(-40)); // Chile central
    ctx.lineTo(lonToX(-70), latToY(-20)); // Chile north
    ctx.lineTo(lonToX(-80), latToY(-5)); // Peru
    ctx.lineTo(lonToX(-75), latToY(0)); // Ecuador
    ctx.lineTo(lonToX(-80), latToY(10)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Europe (more realistic)
    ctx.beginPath();
    ctx.moveTo(lonToX(-10), latToY(60)); // Scotland
    ctx.lineTo(lonToX(0), latToY(62)); // Norway
    ctx.lineTo(lonToX(30), latToY(70)); // Northern Scandinavia
    ctx.lineTo(lonToX(40), latToY(68)); // Russia Arctic
    ctx.lineTo(lonToX(50), latToY(55)); // Moscow area
    ctx.lineTo(lonToX(40), latToY(50)); // Ukraine
    ctx.lineTo(lonToX(30), latToY(45)); // Black Sea
    ctx.lineTo(lonToX(25), latToY(40)); // Turkey
    ctx.lineTo(lonToX(20), latToY(35)); // Greece
    ctx.lineTo(lonToX(15), latToY(38)); // Sicily
    ctx.lineTo(lonToX(10), latToY(40)); // Italy
    ctx.lineTo(lonToX(-5), latToY(44)); // Spain
    ctx.lineTo(lonToX(-10), latToY(52)); // Ireland
    ctx.lineTo(lonToX(-10), latToY(60)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Africa (more realistic)
    ctx.beginPath();
    ctx.moveTo(lonToX(-15), latToY(35)); // Morocco
    ctx.lineTo(lonToX(0), latToY(37)); // Algeria/Tunisia
    ctx.lineTo(lonToX(10), latToY(32)); // Libya
    ctx.lineTo(lonToX(25), latToY(30)); // Egypt
    ctx.lineTo(lonToX(35), latToY(20)); // Sudan
    ctx.lineTo(lonToX(40), latToY(10)); // Ethiopia
    ctx.lineTo(lonToX(50), latToY(10)); // Somalia
    ctx.lineTo(lonToX(40), latToY(-5)); // Kenya
    ctx.lineTo(lonToX(35), latToY(-15)); // Tanzania
    ctx.lineTo(lonToX(30), latToY(-25)); // Zambia
    ctx.lineTo(lonToX(25), latToY(-35)); // South Africa
    ctx.lineTo(lonToX(20), latToY(-35)); // South Africa west
    ctx.lineTo(lonToX(15), latToY(-25)); // Namibia
    ctx.lineTo(lonToX(10), latToY(-15)); // Angola
    ctx.lineTo(lonToX(5), latToY(0)); // Gabon
    ctx.lineTo(lonToX(-5), latToY(5)); // Ghana
    ctx.lineTo(lonToX(-15), latToY(15)); // Senegal
    ctx.lineTo(lonToX(-15), latToY(35)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Middle East
    ctx.beginPath();
    ctx.moveTo(lonToX(25), latToY(40)); // Turkey
    ctx.lineTo(lonToX(45), latToY(40)); // Georgia
    ctx.lineTo(lonToX(55), latToY(35)); // Iran
    ctx.lineTo(lonToX(60), latToY(25)); // Pakistan
    ctx.lineTo(lonToX(55), latToY(20)); // UAE
    ctx.lineTo(lonToX(50), latToY(15)); // Yemen
    ctx.lineTo(lonToX(40), latToY(15)); // Saudi Arabia
    ctx.lineTo(lonToX(35), latToY(30)); // Jordan
    ctx.lineTo(lonToX(30), latToY(32)); // Israel
    ctx.lineTo(lonToX(25), latToY(40)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Asia (more realistic)
    ctx.beginPath();
    ctx.moveTo(lonToX(50), latToY(55)); // Russia west
    ctx.lineTo(lonToX(70), latToY(70)); // Siberia north
    ctx.lineTo(lonToX(100), latToY(75)); // Arctic Russia
    ctx.lineTo(lonToX(130), latToY(70)); // Eastern Siberia
    ctx.lineTo(lonToX(160), latToY(60)); // Kamchatka
    ctx.lineTo(lonToX(145), latToY(45)); // Sakhalin
    ctx.lineTo(lonToX(130), latToY(40)); // Korea
    ctx.lineTo(lonToX(120), latToY(30)); // Shanghai
    ctx.lineTo(lonToX(105), latToY(20)); // Vietnam
    ctx.lineTo(lonToX(100), latToY(10)); // Thailand
    ctx.lineTo(lonToX(95), latToY(5)); // Malaysia
    ctx.lineTo(lonToX(90), latToY(25)); // India east
    ctx.lineTo(lonToX(70), latToY(25)); // Pakistan
    ctx.lineTo(lonToX(60), latToY(35)); // Iran
    ctx.lineTo(lonToX(50), latToY(55)); // Back to start
    ctx.closePath();
    ctx.fill();

    // India subcontinent (more detail)
    ctx.beginPath();
    ctx.moveTo(lonToX(70), latToY(25)); // Pakistan
    ctx.lineTo(lonToX(75), latToY(35)); // Kashmir
    ctx.lineTo(lonToX(85), latToY(30)); // Nepal
    ctx.lineTo(lonToX(90), latToY(25)); // Bangladesh
    ctx.lineTo(lonToX(85), latToY(15)); // East India
    ctx.lineTo(lonToX(80), latToY(10)); // Sri Lanka
    ctx.lineTo(lonToX(75), latToY(8)); // South India
    ctx.lineTo(lonToX(70), latToY(20)); // West India
    ctx.closePath();
    ctx.fill();

    // Indonesia and Philippines
    ctx.beginPath();
    ctx.moveTo(lonToX(95), latToY(5)); // Sumatra
    ctx.lineTo(lonToX(105), latToY(-5)); // Java
    ctx.lineTo(lonToX(115), latToY(-10)); // Bali to Timor
    ctx.lineTo(lonToX(130), latToY(-5)); // Papua
    ctx.lineTo(lonToX(140), latToY(-5)); // Papua New Guinea
    ctx.lineTo(lonToX(145), latToY(5)); // Philippines south
    ctx.lineTo(lonToX(120), latToY(15)); // Philippines north
    ctx.lineTo(lonToX(110), latToY(15)); // Vietnam
    ctx.lineTo(lonToX(95), latToY(5)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Australia (more realistic)
    ctx.beginPath();
    ctx.moveTo(lonToX(115), latToY(-20)); // Western Australia
    ctx.lineTo(lonToX(130), latToY(-15)); // Northern Territory
    ctx.lineTo(lonToX(145), latToY(-15)); // Queensland north
    ctx.lineTo(lonToX(150), latToY(-25)); // Brisbane
    ctx.lineTo(lonToX(152), latToY(-30)); // Sydney
    ctx.lineTo(lonToX(145), latToY(-40)); // Tasmania
    ctx.lineTo(lonToX(140), latToY(-38)); // Melbourne
    ctx.lineTo(lonToX(130), latToY(-35)); // Adelaide
    ctx.lineTo(lonToX(115), latToY(-35)); // Perth
    ctx.lineTo(lonToX(115), latToY(-20)); // Back to start
    ctx.closePath();
    ctx.fill();

    // New Zealand
    ctx.beginPath();
    ctx.moveTo(lonToX(165), latToY(-35)); // North Island
    ctx.lineTo(lonToX(178), latToY(-38)); // North Island east
    ctx.lineTo(lonToX(175), latToY(-45)); // South Island
    ctx.lineTo(lonToX(165), latToY(-45)); // South Island west
    ctx.closePath();
    ctx.fill();

    // Japan
    ctx.beginPath();
    ctx.moveTo(lonToX(130), latToY(35)); // Kyushu
    ctx.lineTo(lonToX(135), latToY(35)); // Shikoku
    ctx.lineTo(lonToX(140), latToY(38)); // Honshu
    ctx.lineTo(lonToX(145), latToY(45)); // Hokkaido
    ctx.lineTo(lonToX(140), latToY(45)); // Hokkaido west
    ctx.lineTo(lonToX(130), latToY(35)); // Back to start
    ctx.closePath();
    ctx.fill();

    // UK and Ireland
    ctx.beginPath();
    ctx.moveTo(lonToX(-10), latToY(52)); // Ireland
    ctx.lineTo(lonToX(-5), latToY(55)); // Northern Ireland
    ctx.lineTo(lonToX(0), latToY(55)); // Scotland
    ctx.lineTo(lonToX(2), latToY(52)); // Wales
    ctx.lineTo(lonToX(-5), latToY(50)); // Cornwall
    ctx.lineTo(lonToX(-10), latToY(52)); // Back to start
    ctx.closePath();
    ctx.fill();

    // Madagascar
    ctx.beginPath();
    ctx.moveTo(lonToX(45), latToY(-12)); // North
    ctx.lineTo(lonToX(50), latToY(-15)); // East
    ctx.lineTo(lonToX(48), latToY(-25)); // South
    ctx.lineTo(lonToX(43), latToY(-22)); // West
    ctx.closePath();
    ctx.fill();

    // Add subtle grid lines
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.5;

    // Latitude lines
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = latToY(lat);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(2048, y);
      ctx.stroke();
    }

    // Longitude lines
    for (let lng = -150; lng <= 180; lng += 30) {
      const x = lonToX(lng);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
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
