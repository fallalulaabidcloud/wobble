import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { RigidBody, CapsuleCollider, BallCollider, useSphericalJoint } from '@react-three/rapier';
import * as THREE from 'three';
import type { ChaosId } from '../types';
import type { RapierRigidBody } from '@react-three/rapier';

export type Controls = { forward:number; right:number; jump:boolean; punch:boolean; grab:boolean; throw:boolean };
export type CombatImpulse={id:number;x:number;y:number;z:number;kind:'punch'|'throw'|'tug'};
type Props = { id:string; color:string; name:string; position:[number,number,number]; controls?:Controls; local?:boolean; onPosition?:(p:{x:number;y:number;z:number;yaw:number})=>void; onEliminated?:()=>void; onAction?:(action:'punch'|'grab'|'throw')=>void; combatImpulse?:CombatImpulse|null; grabbed?:boolean; chaos?:ChaosId|null };

export default function Ragdoll({color,name,position,controls,local=false,onPosition,onEliminated,onAction,combatImpulse,grabbed=false,chaos=null}:Props) {
 const torso=useRef<RapierRigidBody>(null!), head=useRef<RapierRigidBody>(null!), lu=useRef<RapierRigidBody>(null!), ll=useRef<RapierRigidBody>(null!), ru=useRef<RapierRigidBody>(null!), rl=useRef<RapierRigidBody>(null!), ul=useRef<RapierRigidBody>(null!), llg=useRef<RapierRigidBody>(null!), ur=useRef<RapierRigidBody>(null!), lrg=useRef<RapierRigidBody>(null!);
 const labelRef=useRef<THREE.Group>(null);
 const lastPunch=useRef(0), lastJump=useRef(0), lastThrow=useRef(0), yaw=useRef(0), prev=useRef({punch:false,grab:false,throw:false}), lastCombat=useRef(0), lastChaosPulse=useRef(0);

 useSphericalJoint(torso,head,[[0,.48,0],[0,0,0]]);
 useSphericalJoint(torso,lu,[[-.27,.28,0],[0,.2,0]]); useSphericalJoint(lu,ll,[[0,-.22,0],[0,.2,0]]);
 useSphericalJoint(torso,ru,[[.27,.28,0],[0,.2,0]]); useSphericalJoint(ru,rl,[[0,-.22,0],[0,.2,0]]);
 useSphericalJoint(torso,ul,[[-.14,-.35,0],[0,.22,0]]); useSphericalJoint(ul,llg,[[0,-.22,0],[0,.2,0]]);
 useSphericalJoint(torso,ur,[[.14,-.35,0],[0,.22,0]]); useSphericalJoint(ur,lrg,[[0,-.22,0],[0,.2,0]]);

 useFrame(({camera},dt)=>{
  const body=torso.current;
  if(!body)return;

  const t=body.translation();
  if(labelRef.current){
   labelRef.current.position.set(t.x,t.y+1.15,t.z);
   labelRef.current.quaternion.copy(camera.quaternion);
  }

  // Upright balance stabilization so legs stay underneath while wobbling playfully
  const r=body.rotation();
  const q=new THREE.Quaternion(r.x,r.y,r.z,r.w);
  const up=new THREE.Vector3(0,1,0).applyQuaternion(q);
  const tiltAxis=new THREE.Vector3().crossVectors(up,new THREE.Vector3(0,1,0));
  if(tiltAxis.lengthSq()>0.0001){
   const strength=Math.min(1,dt*18);
   body.applyTorqueImpulse({x:tiltAxis.x*strength*1.35,y:0,z:tiltAxis.z*strength*1.35},true);
  }
  const av=body.angvel();
  body.setAngvel({x:av.x*0.88,y:av.y*0.85,z:av.z*0.88},true);

  if(combatImpulse&&combatImpulse.id!==lastCombat.current){
   lastCombat.current=combatImpulse.id;
   body.applyImpulse({x:combatImpulse.x,y:combatImpulse.y,z:combatImpulse.z},true);
   if(combatImpulse.kind==='punch'){
    [lu.current,ru.current].forEach((arm,i)=>arm?.applyImpulse({x:(i===0?-1:1)*.7,y:.7,z:0},true));
   }
  }

  if(local&&controls){
   const f=controls.forward, rgt=controls.right;
   const dir=new THREE.Vector3(rgt,0,-f);
   if(dir.lengthSq()>.01){
    dir.normalize();
    const targetYaw=Math.atan2(dir.x,-dir.z);
    // Smoothly turn yaw toward movement direction
    let diff=targetYaw-yaw.current;
    while(diff>Math.PI)diff-=Math.PI*2;
    while(diff<-Math.PI)diff+=Math.PI*2;
    yaw.current+=diff*Math.min(1,dt*12);

    const traction=chaos==='SLIPPERY'?.52:1;
    body.applyImpulse({x:dir.x*dt*82*traction,y:0,z:dir.z*dt*82*traction},true);
   }

   const now=performance.now();
   if(controls.jump&&now-lastJump.current>850){
    body.applyImpulse({x:0,y:5.8,z:0},true);
    lastJump.current=now;
   }
   if(controls.punch&&!prev.current.punch&&now-lastPunch.current>450){
    onAction?.('punch');
    lastPunch.current=now;
    const d=new THREE.Vector3(Math.sin(yaw.current),.2,-Math.cos(yaw.current));
    [lu.current,ru.current].forEach((arm,i)=>arm?.applyImpulse({x:d.x*(i===0?1.8:1.2),y:.85,z:d.z*(i===0?1.8:1.2)},true));
   }
   if(controls.grab&&!prev.current.grab)onAction?.('grab');
   if(controls.throw&&!prev.current.throw&&now-lastThrow.current>500){
    onAction?.('throw');
    lastThrow.current=now;
   }
   prev.current={punch:controls.punch,grab:controls.grab,throw:controls.throw};
   onPosition?.({x:t.x,y:t.y,z:t.z,yaw:yaw.current});
  }

  if(grabbed)body.applyImpulse({x:0,y:.025,z:0},true);
  if(local&&chaos){
   const now=performance.now();
   if(now-lastChaosPulse.current>650){
    if(chaos==='WIND_GUST')body.applyImpulse({x:Math.sin(now/430)*2.8,y:.15,z:Math.cos(now/510)*2.8},true);
    if(chaos==='LOW_GRAVITY')body.applyImpulse({x:0,y:.85,z:0},true);
    if(chaos==='BOUNCE_FLOOR'&&t.y<1.2&&body.linvel().y<.5)body.applyImpulse({x:0,y:3.4,z:0},true);
    lastChaosPulse.current=now;
   }
  }
  if(t.y < -5) onEliminated?.();
 });

 const limb=(ref:React.RefObject<RapierRigidBody>,pos:[number,number,number],radius:number,half:number)=> <RigidBody ref={ref} position={pos} colliders={false} mass={.45} linearDamping={1.4} angularDamping={2.4}><CapsuleCollider args={[half,radius]} friction={.85}/><mesh castShadow><capsuleGeometry args={[radius,half*2,5,8]}/><meshStandardMaterial color={color} roughness={.65}/></mesh></RigidBody>;

 return <group>
  <RigidBody ref={torso} position={position} colliders={false} mass={2.8} linearDamping={1.6} angularDamping={2.8} enabledRotations={[true,true,true]}><CapsuleCollider args={[.28,.27]} friction={.9} restitution={.05}/><mesh castShadow><capsuleGeometry args={[.28,.54,8,12]}/><meshStandardMaterial color={color} roughness={.68}/></mesh></RigidBody>
  <RigidBody ref={head} position={[position[0],position[1]+.55,position[2]]} colliders={false} mass={.65} linearDamping={1.4} angularDamping={2.2}><BallCollider args={[.23]} friction={.7}/><mesh castShadow><sphereGeometry args={[.25,20,16]}/><meshStandardMaterial color={color} roughness={.6}/></mesh><mesh position={[-.08,.03,-.22]}><sphereGeometry args={[.035,10,10]}/><meshBasicMaterial color="#171326"/></mesh><mesh position={[.08,.03,-.22]}><sphereGeometry args={[.035,10,10]}/><meshBasicMaterial color="#171326"/></mesh></RigidBody>
  {limb(lu,[position[0]-.34,position[1]+.25,position[2]],.12,.22)}{limb(ll,[position[0]-.42,position[1]-.13,position[2]],.105,.2)}
  {limb(ru,[position[0]+.34,position[1]+.25,position[2]],.12,.22)}{limb(rl,[position[0]+.42,position[1]-.13,position[2]],.105,.2)}
  {limb(ul,[position[0]-.16,position[1]-.48,position[2]],.14,.23)}{limb(llg,[position[0]-.16,position[1]-.86,position[2]],.12,.2)}
  {limb(ur,[position[0]+.16,position[1]-.48,position[2]],.14,.23)}{limb(lrg,[position[0]+.16,position[1]-.86,position[2]],.12,.2)}
  <group ref={labelRef} position={[position[0],position[1]+1.15,position[2]]}>
   <mesh position={[0,0,-0.01]}>
    <planeGeometry args={[Math.max(1.1,name.length*0.13+0.35),0.28]}/>
    <meshBasicMaterial color="#151126" transparent opacity={0.82}/>
   </mesh>
   <Text fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#151126">
    {name}
   </Text>
  </group>
 </group>;
}
