import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import type {PlayerState} from '../types';

/** Lightweight network proxy. The owning client simulates the full Rapier ragdoll;
 * other clients render a smoothed, wobbling proxy driven by authoritative snapshots. */
export default function RemoteAvatar({player}:{player:PlayerState}){
 const root=useRef<THREE.Group>(null!),body=useRef<THREE.Group>(null!),labelRef=useRef<THREE.Group>(null),last=useRef(new THREE.Vector3(player.x,player.y,player.z)),velocity=useRef(new THREE.Vector3());
 const color=player.color;
 useFrame(({camera},dt)=>{
  if(!root.current||!body.current)return;
  const target=new THREE.Vector3(player.x,player.y,player.z);
  const delta=target.clone().sub(last.current);
  if(dt>0){velocity.current.lerp(delta.multiplyScalar(1/Math.max(dt,.001)),1-Math.exp(-dt*12));}
  last.current.lerp(target,1-Math.exp(-dt*18));
  root.current.position.lerp(target,1-Math.exp(-dt*16));
  root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,player.yaw,8,dt);
  if(labelRef.current){labelRef.current.quaternion.copy(camera.quaternion);}
  const speed=Math.min(1,velocity.current.length()/5);
  body.current.rotation.z=THREE.MathUtils.damp(body.current.rotation.z,-velocity.current.x*.055,8,dt);
  body.current.rotation.x=THREE.MathUtils.damp(body.current.rotation.x,velocity.current.z*.045,8,dt);
  body.current.position.y=THREE.MathUtils.damp(body.current.position.y,.02+Math.sin(performance.now()*.009+player.x)*.025*speed,7,dt);
 });
 return <group ref={root} position={[player.x,player.y,player.z]} rotation={[0,player.yaw,0]}>
  <group ref={body}>
   <mesh position={[0,0,0]} castShadow><capsuleGeometry args={[.3,.58,8,12]}/><meshStandardMaterial color={color} roughness={.7}/></mesh>
   <mesh position={[0,.55,0]} castShadow><sphereGeometry args={[.25,20,16]}/><meshStandardMaterial color={color}/></mesh>
   <mesh position={[-.09,.58,-.22]}><sphereGeometry args={[.035,10,10]}/><meshBasicMaterial color="#171326"/></mesh>
   <mesh position={[.09,.58,-.22]}><sphereGeometry args={[.035,10,10]}/><meshBasicMaterial color="#171326"/></mesh>
   <mesh position={[-.38,.08,0]} rotation={[0,0,-.25]}><capsuleGeometry args={[.12,.55,5,8]}/><meshStandardMaterial color={color}/></mesh>
   <mesh position={[.38,.08,0]} rotation={[0,0,.25]}><capsuleGeometry args={[.12,.55,5,8]}/><meshStandardMaterial color={color}/></mesh>
   <mesh position={[-.16,-.55,0]} rotation={[0,0,-.08]}><capsuleGeometry args={[.13,.5,5,8]}/><meshStandardMaterial color={color}/></mesh>
   <mesh position={[.16,-.55,0]} rotation={[0,0,.08]}><capsuleGeometry args={[.13,.5,5,8]}/><meshStandardMaterial color={color}/></mesh>
  </group>
  <group ref={labelRef} position={[0,1.15,0]}>
   <mesh position={[0,0,-0.01]}>
    <planeGeometry args={[Math.max(1.1,player.name.length*0.13+0.35),0.28]}/>
    <meshBasicMaterial color="#151126" transparent opacity={0.82}/>
   </mesh>
   <Text fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#151126">
    {player.name}
   </Text>
  </group>
 </group>;
}
