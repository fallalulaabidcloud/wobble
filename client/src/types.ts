export type PlayerState = { id:string; name:string; x:number; y:number; z:number; yaw:number; color:string; alive:boolean; score:number };
export type RoomInfo = { code:string; players:{id:string;name:string;ready:boolean}[]; status:'waiting'|'playing'|'finished' };

export type ArenaId = 'SKY_ISLAND'|'TOY_FACTORY'|'SLIPPERY_MOUNTAIN'|'BANANA_BEACH'|'NEON_MADNESS';
export type ChaosId = 'LOW_GRAVITY'|'WIND_GUST'|'BOUNCE_FLOOR'|'SLIPPERY';
