import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sky } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import Arena from './Arena';
import Ragdoll, {type Controls,type CombatImpulse} from './Ragdoll';
import RemoteAvatar from './RemoteAvatar';
import type {PlayerState,ArenaId,ChaosId} from '../types';
function FollowCamera({target}:{target:React.RefObject<THREE.Vector3>}){const {camera}=useThree();useFrame((_,dt)=>{const p=target.current;if(!p)return;const desired=new THREE.Vector3(p.x,p.y+4.2,p.z+7.2);camera.position.lerp(desired,1-Math.exp(-dt*4));camera.lookAt(p.x,p.y+.3,p.z);});return null;}
export default function GameScene({players,me,controls,onPosition,onEliminated,onAction,combatImpulse,grabbed,arena='SKY_ISLAND',chaos=null}:{players:PlayerState[];me:string;controls:Controls;onPosition:(p:{x:number;y:number;z:number;yaw:number})=>void;onEliminated:()=>void;onAction:(action:'punch'|'grab'|'throw')=>void;combatImpulse:CombatImpulse|null;grabbed:boolean;arena?:ArenaId;chaos?:ChaosId|null}){const target=useRef(new THREE.Vector3(0,1,0));const self=players.find(p=>p.id===me);useEffect(()=>{if(self)target.current.set(self.x,self.y,self.z)},[self?.x,self?.y,self?.z]);return <Canvas shadows camera={{position:[0,6,10],fov:52}} gl={{antialias:true}}><color attach="background" args={['#a8ddff']}/><Sky sunPosition={[5,8,3]}/><Environment preset="sunset"/><FollowCamera target={target}/><Physics gravity={[0,-9.81,0]} timeStep="vary"><Arena arena={arena}/>{players.filter(p=>p.alive).map((p,i)=>p.id===me?<Ragdoll key={p.id} id={p.id} name={p.name} color={p.color} position={[p.x||Math.cos(i*Math.PI/4)*3,p.y||1.4,p.z||Math.sin(i*Math.PI/4)*3]} local controls={controls} onPosition={onPosition} onEliminated={onEliminated} onAction={onAction} combatImpulse={combatImpulse} grabbed={grabbed} chaos={chaos}/>:<RemoteAvatar key={p.id} player={p}/>)}</Physics></Canvas>}
