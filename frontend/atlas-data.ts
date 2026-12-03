import raw from '../public/data/atlas.json';
export interface AtlasMap {id:string;name:string;image:string;width:number;height:number;sourceUrl:string;kind:string}
export interface AtlasPin {id:string;pictoId:string;mapId:string;x:number;y:number;image:string|null;precision:string;sourceUrl:string}
export interface AtlasVideo {pictoId:string;url:string;seconds:number;sourceUrl:string;author:string}
export const atlas=raw as {researchedAt:string;maps:AtlasMap[];pins:AtlasPin[];videos:AtlasVideo[]};
export const locationsFor=(id:string)=>atlas.pins.filter(p=>p.pictoId===id).sort((a,b)=>Number(a.precision==='region')-Number(b.precision==='region'));
export const timestamp=(seconds:number)=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
