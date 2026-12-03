import {useI18n} from '../i18n';
// Accounts provided directly by Noam on 2 December 2026.
export const botanicalSocials=[{
 label:'Twitch · jardin_bota_geek',
 url:'https://www.twitch.tv/jardin_bota_geek',
 sourceUrl:'https://allpick.tv/channel/twitch/jardin_bota_geek',
 status:'confirmed' as const,
},{label:'TikTok · @jardin_bota_geek',url:'https://www.tiktok.com/@jardin_bota_geek',sourceUrl:'https://www.tiktok.com/@jardin_bota_geek',status:'confirmed' as const},{label:'YouTube · @Jardin_bota_geek',url:'https://www.youtube.com/@Jardin_bota_geek',sourceUrl:'https://www.youtube.com/@Jardin_bota_geek',status:'confirmed' as const}];
export default function BotanicalCredit(){
 const {locale}=useI18n();const l=(fr:string,en:string)=>locale==='fr'?fr:en;
 return <section className="botanical-credit" aria-label={l('Crédit botanique et réseaux','Botanical credit and social links')}>
  <span>{l('UNE CONTRIBUTION DE','A CONTRIBUTION BY')}</span><strong>jardin_bota_geek</strong>
  <p>{l('Merci à jardin_bota_geek pour la sélection botanique et le document « La Knautia » présentés dans cette section.','Thanks to jardin_bota_geek for the botanical selection and “La Knautia” document featured in this section.')}</p>
  <nav aria-label={l('Réseaux associés à jardin_bota_geek','Social accounts associated with jardin_bota_geek')}>
   {botanicalSocials.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
  </nav>

  <p>{l('Photographies reprises du document fourni ; leurs auteurs individuels ne sont pas précisés.','Photographs reproduced from the supplied document; individual photographers are not identified.')}</p>
  <a href="/documents/jardin-bota-geek-knautia.pdf" target="_blank" rel="noopener noreferrer">{l('Lire le document original','Read the original document')}</a>
 </section>;
}
