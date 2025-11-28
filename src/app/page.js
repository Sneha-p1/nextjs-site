"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const IMAGE_URLS = [
  "/images/p1.jpg",
  "/images/p2.jpg",
  "/images/p3.jpg",
  "/images/p4.jpg",
  "/images/p5.jpg",
  "/images/p6.jpg",
];

export default function Home() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const cubesRef = useRef([]);
  const animationFrameRef = useRef(null);
  const scrollProgressRef = useRef(0); 
  const [scrollProgress, setScrollProgress] = useState(0); 
  const [showText, setShowText] = useState(false);

  // Three.js setup - ONLY RUNS ONCE
  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x3b1d0e);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance" 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const textureLoader = new THREE.TextureLoader();
    const cubes = [];

    // Create 6 cubes 
    IMAGE_URLS.forEach((imgUrl, i) => {
      const materials = [];
      const texture = textureLoader.load(imgUrl);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      
      for (let j = 0; j < 6; j++) {
        materials.push(new THREE.MeshBasicMaterial({ map: texture }));
      }

      const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      const cube = new THREE.Mesh(geometry, materials);

      // Initial positions 
      const logoPositions = [
        { x: -0.3, y: 0.4, z: 0 },
        { x: 0.3, y: 0.4, z: 0 },
        { x: -0.6, y: 0.1, z: 0 },
        { x: 0, y: 0.1, z: 0 },
        { x: 0.6, y: 0.1, z: 0 },
        { x: -0.3, y: -0.2, z: 0 },
      ];

      // Final positions 
      const finalPositions = [
        { x: -3, y: 1.5, z: 0 },
        { x: 3, y: 1.5, z: 0 },
        { x: -4, y: 0, z: 0 },
        { x: 4, y: 0, z: 0 },
        { x: -3, y: -1.5, z: 0 },
        { x: 3, y: -1.5, z: 0 },
      ];

      cube.position.set(
        logoPositions[i].x,
        logoPositions[i].y,
        logoPositions[i].z
      );

      cube.userData = {
        initialPos: logoPositions[i],
        finalPos: finalPositions[i],
        initialScale: 0.1,
        rotationSpeed: 0.01 + Math.random() * 0.02,
      };

      scene.add(cube);
      cubes.push(cube);
    });

    cubesRef.current = cubes;

  
    let time = 0;
    const animate = () => {
      time += 0.01;
      const progress = scrollProgressRef.current; 

      cubes.forEach((cube, i) => {
        if (progress < 0.2) {
          const phaseProgress = progress / 0.2;
          cube.scale.set(
            cube.userData.initialScale + phaseProgress * 0.9,
            cube.userData.initialScale + phaseProgress * 0.9,
            0.01
          );
          cube.position.set(
            cube.userData.initialPos.x,
            cube.userData.initialPos.y,
            cube.userData.initialPos.z
          );
          cube.rotation.y = 0;
          cube.rotation.x = 0;
        }
        else if (progress < 0.4) {
          const phaseProgress = (progress - 0.2) / 0.2;
          cube.scale.set(1, 1, 0.01 + phaseProgress * 0.99);
          cube.rotation.y = time * cube.userData.rotationSpeed;
          cube.rotation.x = time * cube.userData.rotationSpeed * 0.5;
        }
        else if (progress < 0.6) {
          const phaseProgress = (progress - 0.4) / 0.2;
          cube.scale.set(1, 1, 1);
          cube.rotation.y = time * cube.userData.rotationSpeed;
          cube.rotation.x = time * cube.userData.rotationSpeed * 0.5;

          cube.position.x =
            cube.userData.initialPos.x +
            (cube.userData.finalPos.x - cube.userData.initialPos.x) *
              phaseProgress;
          cube.position.y =
            cube.userData.initialPos.y +
            (cube.userData.finalPos.y - cube.userData.initialPos.y) *
              phaseProgress;
          cube.position.z = cube.userData.initialPos.z * (1 - phaseProgress);
        }
        else if (progress < 0.8) {
          const phaseProgress = (progress - 0.6) / 0.2;
          cube.scale.set(1, 1, 1 - phaseProgress * 0.99);
          cube.position.x = cube.userData.finalPos.x;
          cube.position.y = cube.userData.finalPos.y;
          cube.position.z = 0;
          cube.rotation.y = 0;
          cube.rotation.x = 0;
        }
        else {
          cube.scale.set(1, 1, 0.01);
          cube.position.x = cube.userData.finalPos.x;
          cube.position.y = cube.userData.finalPos.y;
          cube.position.z = 0;
          cube.rotation.y = 0;
          cube.rotation.x = 0;
        }
      });

      renderer.render(scene, camera);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          const progress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
          
        
          scrollProgressRef.current = progress;
        
          setScrollProgress(progress);
          setShowText(progress > 0.4);
          
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); 

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getTextOpacity = () => {
    if (scrollProgress < 0.4) return 0;
    if (scrollProgress < 0.5) return (scrollProgress - 0.4) / 0.1;
    return 1;
  };

  const showLogo = scrollProgress < 0.2;

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="fixed top-0 left-0 w-full h-full pointer-events-none"
        style={{ background: "rgb(59, 29, 14)" }}
      />

      {showLogo && (
        <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none z-20">
          <div className="flex flex-col items-center gap-1 mb-16">
            <div className="flex justify-center gap-3">
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
            </div>
            <div className="flex justify-center gap-1">
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
            </div>
            <div className="flex justify-center gap-6">
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
              <span className="w-5 h-5 md:w-6 md:h-6 bg-[#f6e2cc]" />
            </div>
          </div>
        </div>
      )}

      {scrollProgress < 0.3 && (
        <div
          className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none z-10"
          style={{ opacity: 1 - scrollProgress / 0.3 }}
        >
          <div className="text-center px-8 max-w-5xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif leading-tight text-[#f6e2cc]">
              The first media company crafted for the
              <br />
              digital first generation.
            </h1>
          </div>
        </div>
      )}

   
      {showText && (
        <div
          className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none z-10"
          style={{ opacity: getTextOpacity() }}
        >
          <div className="text-center px-8 max-w-4xl">
            <h2 className="text-4xl md:text-5xl font-serif text-[#f6e2cc] mb-6">
              Where innovation meets precision.
            </h2>
            <p className="text-lg md:text-xl text-[#d3c4b5] leading-relaxed">
              Symphonia unites visionary thinkers, creative architects, and
              analytical experts, collaborating seamlessly to transform
              challenges into oppurtunities. Together, we deliver tailored
              solutions that drive impact and inspire growth.
            </p>
          </div>
        </div>
      )}

      <div style={{ height: "500vh" }} />

      <div
        className="relative z-20 min-h-screen flex items-center justify-center"
        style={{ background: "rgb(247, 220, 203)" }}
      >
        <p className="text-sm md:text-base font-semibold text-[#3b1d0e]">
          Your next section goes here.
        </p>
      </div>
    </div>
  );
}