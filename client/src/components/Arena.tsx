import { RigidBody, CuboidCollider } from '@react-three/rapier';
import type { ArenaId } from '../types';

const themes: Record<ArenaId,{floor:string;edge:string;accent:string;sky:string}> = {
  SKY_ISLAND:{floor:'#f6c85f',edge:'#6f56c8',accent:'#56d8d0',sky:'#a8ddff'},
  TOY_FACTORY:{floor:'#f28c52',edge:'#6548a8',accent:'#ffe16a',sky:'#b7d9ff'},
  SLIPPERY_MOUNTAIN:{floor:'#bdeafa',edge:'#5684bd',accent:'#ffffff',sky:'#c8edff'},
  BANANA_BEACH:{floor:'#f6d66b',edge:'#d97742',accent:'#65d9bd',sky:'#8de2ed'},
  NEON_MADNESS:{floor:'#352d70',edge:'#17132e',accent:'#ff5fc8',sky:'#17152e'}
};

export default function Arena({arena='SKY_ISLAND'}:{arena?:ArenaId}){
 const t=themes[arena];
 return <group>
  <RigidBody type="fixed" colliders={false}>
   <mesh receiveShadow position={[0,-.35,0]}><cylinderGeometry args={[8.8,8.8,.7,64]}/><meshStandardMaterial color={t.edge} roughness={.8}/></mesh>
   <CuboidCollider args={[8.8,.35,8.8]} position={[0,-.35,0]}/>
  </RigidBody>
  <mesh position={[0,.02,0]} receiveShadow><cylinderGeometry args={[8.4,8.4,.06,64]}/><meshStandardMaterial color={t.floor} roughness={arena==='SLIPPERY_MOUNTAIN'?.18:.65} metalness={arena==='NEON_MADNESS'?.35:0}/></mesh>
  {Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return <mesh key={i} position={[Math.cos(a)*8.3,.22,Math.sin(a)*8.3]} castShadow><boxGeometry args={[.42,.42,.42]}/><meshStandardMaterial color={i%2?t.accent:t.edge}/></mesh>})}
  {arena==='TOY_FACTORY'&&<group>{[-3,0,3].map((x,i)=><mesh key={i} position={[x,.35,-2.2]} rotation={[0,0,.15]} castShadow><boxGeometry args={[1.1,.5,1.1]}/><meshStandardMaterial color={i%2?'#ff668a':'#ffe16a'}/></mesh>)}</group>}
  {arena==='SLIPPERY_MOUNTAIN'&&<group>{[-4,4].map((x,i)=><mesh key={i} position={[x,.65,-3]} castShadow><coneGeometry args={[1.15,2.3,6]}/><meshStandardMaterial color={i?'#e9fbff':'#d5f4ff'}/></mesh>)}</group>}
  {arena==='BANANA_BEACH'&&<group>{[-3,3].map((x,i)=><mesh key={i} position={[x,.4,-2.8]} castShadow><cylinderGeometry args={[.12,.16,1.8,8]}/><meshStandardMaterial color="#a96b3e"/></mesh>)}</group>}
  {arena==='NEON_MADNESS'&&<group>{Array.from({length:8},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI/4)*5,.15,Math.sin(i*Math.PI/4)*5]}><torusGeometry args={[.55,.08,8,24]}/><meshBasicMaterial color={t.accent}/></mesh>)}</group>}
  <mesh position={[0,13,0]}><sphereGeometry args={[.8,16,16]}/><meshBasicMaterial color={arena==='NEON_MADNESS'?'#ff5fc8':'#fff0a6'}/></mesh>
  <ambientLight intensity={1.3}/><directionalLight position={[5,12,7]} intensity={2.4} castShadow shadow-mapSize={[2048,2048]}/>
 </group>
}
