import React, { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

import solImg from '../../assets/sol.png';
import luaImg from '../../assets/lua.png';

export default function SolLua({ onColorChange }) {
  const groupRef = useRef();

  const [solTexture, luaTexture] = useLoader(THREE.TextureLoader, [solImg, luaImg]);


  const nightColor = new THREE.Color('#050b1a');   
  const sunsetColor = new THREE.Color('#ea580c');  
  const dayColor = new THREE.Color('#2563eb');     

  useFrame(({ clock }) => {
    
    const elapsedTime = clock.getElapsedTime() * 0.15;

    if (groupRef.current) {
     
      groupRef.current.rotation.z = elapsedTime;
    }

    const sunPosY = Math.sin(elapsedTime); 

    let normalized = (sunPosY + 1) / 2;


    let finalColor = new THREE.Color();

    if (normalized < 0.25) {
  
      finalColor.lerpColors(nightColor, sunsetColor, normalized / 0.25);
    } else if (normalized < 0.6) {
     
      finalColor.lerpColors(sunsetColor, dayColor, (normalized - 0.25) / 0.35);
    } else {
    
      finalColor.lerpColors(dayColor, nightColor, (normalized - 0.6) / 0.4);
    }

    if (onColorChange) {
      onColorChange(`#${finalColor.getHexString()}`);
    }
  });

  return (
    <>
      <ambientLight intensity={1.5} />

      <group ref={groupRef}>
        
        <mesh position={[0, 6, 0]}>
          <planeGeometry args={[3, 3]} />
          <meshBasicMaterial map={solTexture} transparent={true} />
        </mesh>

        <mesh position={[0, -6, 0]} rotation={[0, 0, Math.PI]}>
          <planeGeometry args={[2.5, 2.5]} />
          <meshBasicMaterial map={luaTexture} transparent={true} />
        </mesh>
      </group>

      <Stars 
        radius={60} 
        depth={50} 
        count={2500} 
        factor={4} 
        saturation={0} 
        fade 
        speed={0.5} 
      />
    </>
  );
}