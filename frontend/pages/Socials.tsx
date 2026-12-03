import {useI18n} from '../i18n';
import type {CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {Heading} from '../components/Shared';

const channels=[
  {name:'YouTube',handle:'Noman et Antho',detail:'Les vidéos, les découvertes et les aventures.',href:'https://www.youtube.com/@Nomanetantho',image:'/images/social/youtube.png',color:'#ed7878',tag:'@Nomanetantho'},
  {name:'Twitch',handle:'nomanlv',detail:'On se retrouve en direct, de l’autre côté de l’écran.',href:'https://www.twitch.tv/nomanlv',image:'/images/social/twitch.png',color:'#bfa0f4',tag:'@nomanlv'},
  {name:'TikTok',handle:'noam.l.l',detail:'Les moments à partager, en quelques secondes.',href:'https://www.tiktok.com/@noam.l.l',image:'/images/social/tiktok.png',color:'#81d8d0',tag:'@noam.l.l'},
  {name:'Discord',handle:'Le camp de l’expédition',detail:'Retrouvons-nous autour du feu de camp.',href:'https://discord.gg/mXE6p4e5YU',image:'/images/social/discord.png',color:'#a4adf0',tag:'Rejoindre le serveur'}
];
export default function Socials(){const {tr}=useI18n();return <><Heading index="08" title={tr("L’expédition continue ensemble.")} subtitle={tr("Retrouvez Noman et Antho sur YouTube, et rejoignez les autres réseaux.")}/><section className="community-banner"><span className="eyebrow">{tr("AU FEU DE CAMP")}</span><h3>{tr("Derrière les builds,")}<br/><em>{tr("il y a des rencontres.")}</em></h3><p>{tr("Un même univers. D’autres façons de le partager.")}</p></section><div className="social-grid">{tr(channels.map(({name,handle,detail,href,image,color,tag},i)=><a key={name} href={href} target="_blank" rel="noopener noreferrer" className="social-card" style={{'--channel-color':color} as CSSProperties} aria-label={name+' — '+tr(handle)+tr(' (nouvel onglet)')}><div className="social-top"><img className="social-brand-image" src={image} alt="" width={64} height={64} decoding="async"/><span>{tr("0")}{tr(i+1)} {tr(" / ")}{tr(name.toUpperCase())}</span><ArrowUpRight size={20}/></div><h3>{tr(handle)}</h3><p>{tr(detail)}</p><div className="social-bottom"><span>{tr(tag)}</span><strong>{tr("Rejoindre ↗")}</strong></div></a>))}</div><p className="hint">{tr("Les réseaux s’ouvrent dans un nouvel onglet.")}</p></>;}
