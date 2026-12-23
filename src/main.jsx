import React, { createContext, useContext, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, MapPin, Globe, List, Heart, BookOpen, HandsPraying, UsersThree, Envelope, Phone, Compass, Check, MagnifyingGlass, CalendarBlank } from '@phosphor-icons/react'
import '@fontsource-variable/geist'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/400-italic.css'
import '@fontsource/eb-garamond/600.css'
import { Button as ShadButton } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from '@/components/ui/navigation-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command'
import { Separator } from '@/components/ui/separator'
import { BlurFade } from '@/components/ui/blur-fade'
import AlbaniaMap from './AlbaniaMap'
import { towns } from './albania-map.json'
import 'leaflet/dist/leaflet.css'
import './style.css'
import { churches, beliefs, ministries, resources, sources, contact, stories, ministryDetails } from './content'

const LangContext = createContext()
const useT = () => useContext(LangContext).t
const img = name => '/images/' + name
const mapLink = location => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location)
const emailLink = subject => 'mailto:' + contact.email + '?subject=' + encodeURIComponent(subject)
const nav = [
  ['/', 'Home', 'Kryefaqja'],
  ['/about', 'About us', 'Rreth nesh'],
  ['/churches', 'Our churches', 'Kishat tona'],
  ['/beliefs', 'Our beliefs', 'Besimi ynë'],
  ['/ministries', 'Ministries', 'Shërbesat'],
  ['/blog', 'Blog', 'Blogu'],
  ['/resources', 'Resources', 'Burime'],
]
const navigationGroups = [
  {photo:'elbasan-castle.jpg', label:['About','Rreth nesh'], links:[
    ['/about','Who we are','Kush jemi','Our story and ministry in Albania','Historia dhe shërbesa jonë në Shqipëri'],
    ['/about#leadership','Pastoral leadership','Udhëheqja baritore','Meet the local pastoral team','Njihni ekipin baritor lokal'],
    ['/contact','Contact us','Na kontaktoni','Speak with the pastoral team','Flisni me ekipin baritor'],
    ['/connection','Global connection','Lidhja globale','Our connection with the worldwide church','Lidhja me kishën mbarëbotërore'],
  ]},
  {photo:'elbasan-panorama.webp', label:['Churches','Kishat'],links:[
    ['/churches','Church directory','Drejtoria e kishave','Explore all three congregations','Eksploro të tri bashkësitë'],
    ['/churches/elbasan','Elbasan','Elbasan','Our first congregation','Bashkësia jonë e parë'],
    ['/churches/cerrik','Cërrik','Cërrik','A local community of faith','Një bashkësi lokale besimi'],
    ['/churches/mollas','Mollas','Mollas','Faith close to home','Besimi pranë shtëpisë'],
  ]},
  {photo:'worship-hero.webp', label:['Ministries','Shërbesat'],links:[
    ['/ministries','All ministries','Të gjitha shërbesat','Discover life in our congregations','Zbuloni jetën e bashkësive tona'],
    ['/ministries/worship','Worship and prayer','Adhurimi dhe lutja','Gather and pray together','Mblidhu dhe lutu së bashku'],
    ['/ministries/bible','Discipleship and Bible study','Dishepullizimi dhe studimi biblik','Learn and grow in faith','Mëso dhe rritu në besim'],
    ['/ministries/heart','Community care','Kujdesi për bashkësinë','Serve people in need','Shërbe njerëzve në nevojë'],
    ['/ministries/family','Families and fellowship','Familjet dhe bashkësia','Faith across generations','Besim ndër breza'],
  ]},
  {photo:'prayer-editorial.webp', label:['Faith','Besimi'],links:[
    ['/beliefs','Our beliefs','Besimi ynë','Doctrine and Methodist heritage','Doktrina dhe trashëgimia metodiste'],
    ['/faith','Explore the Christian faith','Eksploro besimin e krishterë','Questions and first steps','Pyetje dhe hapat e parë'],
    ['/prayer','Prayer','Lutje','Prayer and pastoral care','Lutja dhe kujdesi baritor'],
    ['/resources','Resource library','Biblioteka e burimeve','Documents, teaching and official resources','Dokumente, mësime dhe burime zyrtare'],
  ]},
]

function Button({ to, children, secondary = false, external = false, icon = external ? <ArrowUpRight data-icon="inline-end" /> : <ArrowRight data-icon="inline-end" /> }) {
  return <ShadButton asChild variant={secondary ? 'outline' : 'default'} size="lg" className="site-button">
    {external ? <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{children}{icon}</a> :
      <Link to={to}>{children}{icon}</Link>}
  </ShadButton>
}
function Eyebrow({ children }) { return <div className="eyebrow">{children}</div> }
function TextLink({ to, children, external = false }) {
  return external ? <a className="text-link" href={to} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={17} /></a> : <Link className="text-link" to={to}>{children}<ArrowUpRight size={17} /></Link>
}

function SiteSearch({open,onOpenChange}) {
  const t=useT()
  const navigate=useNavigate()
  const groups=[
    [t('Pages','Faqet'), [...nav.slice(1),['/connection','Global connection','Lidhja globale'],['/faith','Explore faith','Eksploro besimin'],['/prayer','Prayer','Lutje'],['/visit','Plan a visit','Planifiko vizitën'],['/contact','Contact','Kontakt'],['/giving','Giving','Dhurime']]],
    [t('Churches','Kishat'),churches.map(c=>['/churches/'+c.id,c.name,c.name])],
    [t('Ministries','Shërbesat'),ministries.map(m=>['/ministries/'+m.icon,...m.title])],
    [t('Blog posts','Artikujt e blogut'),stories.map(s=>['/blog/'+s.id,...s.title])]
  ]
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="site-search-dialog"><DialogHeader><DialogTitle>{t('Search the website','Kërko në faqen e internetit')}</DialogTitle><DialogDescription>{t('Find churches, ministries, resources and stories.','Gjeni kishat, shërbesat, burimet dhe historitë.')}</DialogDescription></DialogHeader><Command><CommandInput placeholder={t('Search by keyword…','Kërko sipas fjalës kyçe…')}/><CommandList><CommandEmpty>{t('No matching results.','Nuk u gjet asnjë rezultat.')}</CommandEmpty>{groups.map(([heading,items])=><CommandGroup key={heading} heading={heading}>{items.map(([path,en,sq])=><CommandItem key={path} value={path+' '+en+' '+sq} onSelect={()=>{navigate(path);onOpenChange(false)}}><BookOpen size={16} weight="light"/><span>{t(en,sq)}</span><ArrowUpRight size={15} className="search-result-arrow"/></CommandItem>)}</CommandGroup>)}</CommandList></Command></DialogContent></Dialog>
}

function ChurchBrand() {
  const t = useT()
  return <Link to="/" className="church-brand" aria-label="Global Methodist Church Elbasan">
    <span className="church-symbol"><img src={img('gmc-fullcolor.png')} alt=""/></span>
    <span>Global Methodist Church<small>{t('Elbasan, Albania','Elbasan, Shqipëri')}</small></span>
  </Link>
}

const directLinks = [['/blog','Blog','Blogu'], ['/giving','Give','Dhurime']]

function Header() {
  const { lang, setLang, t } = useContext(LangContext)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); setMenu(''); setSearchOpen(false) }, [pathname])
  return <header className={'site-header'+(pathname==='/'?' site-header-home':'')}>
    <div className="shell nav-inner">
      <ChurchBrand/>
      <NavigationMenu aria-label={t('Main navigation','Navigimi kryesor')} className="main-navigation" viewport={false} value={menu} onValueChange={setMenu}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink asChild className="nav-news"><NavLink to="/" end>{t('Home','Kryefaqja')}</NavLink></NavigationMenuLink>
          </NavigationMenuItem>
          {navigationGroups.map(group => {
            const active = group.links.some(([path]) => pathname === path || pathname.startsWith(path+'/'))
            return <NavigationMenuItem value={group.label[0]} key={group.label[0]}>
              <NavigationMenuTrigger className={active ? 'nav-current' : ''}>{t(...group.label)}</NavigationMenuTrigger>
              <NavigationMenuContent className="official-menu-panel">
                <div className="menu-photo">
                  <img src={img(group.photo)} alt=""/>
                  <strong>{t(...group.label)}</strong>
                </div>
                <div className="menu-pages">
                  {group.links.map(([path,en,sq,desc,ds]) =>
                    <NavigationMenuLink asChild key={path}>
                      <Link to={path} onClick={()=>setMenu('')} className="official-menu-link">
                        <span><strong>{t(en,sq)}</strong><small>{t(desc,ds)}</small></span>
                        <ArrowRight size={16}/>
                      </Link>
                    </NavigationMenuLink>
                  )}
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          })}
          {directLinks.map(([path,en,sq]) =>
            <NavigationMenuItem key={path}>
              <NavigationMenuLink asChild className="nav-news"><NavLink to={path}>{t(en,sq)}</NavLink></NavigationMenuLink>
            </NavigationMenuItem>
          )}
        </NavigationMenuList>
      </NavigationMenu>
      <div className="nav-actions">
        <button type="button" className="header-language" onClick={()=>setLang(lang==='en'?'sq':'en')} aria-label={t('Switch to Albanian','Kalo në anglisht')}><Globe size={17}/>{lang==='en'?'EN':'SQ'}</button>
        <ShadButton variant="ghost" className="search-trigger" size="icon-lg" onClick={()=>setSearchOpen(true)} aria-label={t('Search the website','Kërko në faqe')}><MagnifyingGlass size={21}/></ShadButton>
        <ShadButton asChild variant="outline" size="lg" className="nav-visit"><Link to="/visit">{t('Plan your visit', 'Na vizitoni')}<ArrowRight data-icon="inline-end"/></Link></ShadButton>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><ShadButton variant="outline" size="icon-lg" className="menu-toggle" aria-label={t('Open menu', 'Hap menunë')}><List weight="bold"/></ShadButton></SheetTrigger>
          <SheetContent className="mobile-sheet" side="right">
            <SheetTitle>{t('Menu', 'Menuja')}</SheetTitle>
            <nav aria-label={t('Mobile navigation', 'Navigimi në celular')}>
              <NavLink to="/" end onClick={()=>setOpen(false)}>{t('Home','Kryefaqja')}</NavLink>
              {navigationGroups.map(group =>
                <details key={group.label[0]} name="mobile-navigation">
                  <summary>{t(...group.label)}</summary>
                  {group.links.map(([path,en,sq]) =>
                    <Link key={path} to={path} onClick={()=>setOpen(false)}>
                      {t(en,sq)}<ArrowRight size={17}/>
                    </Link>
                  )}
                </details>
              )}
              {directLinks.map(([path,en,sq])=><NavLink key={path} to={path} onClick={()=>setOpen(false)}>{t(en,sq)}<ArrowUpRight/></NavLink>)}
            </nav>
            <ShadButton asChild className="site-button">
              <Link to="/visit" onClick={()=>setOpen(false)}>{t('Plan a visit','Na vizitoni')}<ArrowRight/></Link>
            </ShadButton>
          </SheetContent>
        </Sheet>
      </div>
    </div>
    <SiteSearch open={searchOpen} onOpenChange={setSearchOpen}/>
  </header>
}

function Hero() {
  const t = useT()
  const details=[
    [CalendarBlank, '/visit', t('Gather with us','Mblidhuni me ne'),t('Contact us for service times','Na kontaktoni për oraret')],
    [MapPin, '/churches', t('Elbasan, Albania','Elbasan, Shqipëri'),t('Elbasan · Cërrik · Mollas','Elbasan · Cërrik · Mollas')],
    [UsersThree, '/visit', t('Everyone welcome','Të gjithë të mirëpritur'),t('Families · Youth · All ages','Familje · Të rinj · Çdo moshë')],
    [BookOpen, '/beliefs', t('Rooted in Scripture','Të rrënjosur në Shkrim'),t('Teaching God’s Word','Mësimi i Fjalës së Perëndisë')],
  ]
  return <section className="homepage-hero">
    <img className="homepage-hero-image" src={img('church-architecture.webp')} alt="" fetchPriority="high"/>
    <div className="shell homepage-hero-content">
      <div className="homepage-hero-copy">
        <div className="homepage-hero-kicker">{t('Global Methodist Church · Albania','Kisha Metodiste Globale · Shqipëri')}</div>
        <h1>{t('Follow Jesus.','Ndiqni Jezusin.')}<br/>{t('Together.','Së bashku.')}</h1>
        <p className="homepage-hero-description">{t('We worship together and serve our neighbors in Elbasan, Cërrik and Mollas.','Adhurojmë së bashku dhe u shërbejmë të afërmve tanë në Elbasan, Cërrik dhe Mollas.')}</p>
        <div className="hero-actions">
          <Button to="/visit">{t('Join us in worship','Bashkohuni në adhurim')}</Button>
          <ShadButton asChild variant="outline" size="lg" className="site-button"><Link to="/churches"><MapPin data-icon="inline-start" size={20}/>{t('Explore our churches','Eksploroni kishat tona')}</Link></ShadButton>
        </div>
      </div>
    </div>
    <div className="shell homepage-details">{details.map(([Icon,to,title,description])=><Link to={to} key={title} className="homepage-detail"><Icon size={32} weight="regular"/><span><strong>{title}</strong><small>{description}</small></span></Link>)}</div>
  </section>
}

function HomeFeatureLinks() {
  const t=useT()
  const links=[
    ['/ministries/worship','worship-hero.webp',t('Worship & prayer','Adhurim dhe lutje'),t('Gather in the presence of God','Mblidhuni në praninë e Perëndisë')],
    ['/about','elbasan-panorama.webp',t('About us','Rreth nesh'),t('Our story, beliefs and mission','Historia, besimi dhe misioni ynë')],
    ['/ministries','prayer-editorial.webp',t('Ministries','Shërbesat'),t('Find your place to serve','Gjeni vendin tuaj për të shërbyer')],
  ]
  return <section className="homepage-features" aria-label={t('Explore church life','Eksploroni jetën e kishës')}><div className="shell homepage-feature-grid">{links.map(([to,photo,title,description])=><Link to={to} key={to} className="homepage-feature"><img src={img(photo)} alt="" loading="lazy"/><div className="homepage-feature-copy"><span><h2>{title}</h2><p>{description}</p></span><ArrowRight size={21}/></div></Link>)}</div></section>
}

function LocalChurches() {
  const t = useT()
  return <section className="local-churches" id="churches">
    <div className="shell">
      <div className="section-heading"><div><Eyebrow>{t('Our congregations','Bashkësitë tona')}</Eyebrow><h2>{t('Three churches, one community','Tri kisha, një bashkësi')}</h2></div><p>{t('We gather in three communities across the Elbasan region. Get to know the local church nearest to you and find out how to join us.','Mblidhemi në tri bashkësi në rajonin e Elbasanit. Njihuni me kishën më afër jush dhe zbuloni si të bashkoheni me ne.')}</p></div>
      <div className="local-churches-layout">
        <div className="local-churches-list">{churches.map(c=><Link to={'/churches/'+c.id} className="local-church-row" key={c.id}>
          <div className="local-church-name"><h3>{c.name}</h3><p>{t(...c.tagline)}</p></div>
          <p>{t(...c.summary)}</p><ArrowRight size={25}/>
        </Link>)}<div className="local-church-actions"><Button to="/churches">{t('Explore our churches','Eksploro kishat tona')}</Button><TextLink to="/visit">{t('Plan a visit','Planifiko vizitën')}</TextLink></div></div>
        <div className="local-church-map"><AlbaniaMap t={t}/></div>
      </div>
    </div>
  </section>
}

function ChurchList({ full = false }) {
  const t = useT()
  return <section className={'church-section ' + (full ? 'church-full' : '')} id="churches">
    <div className="shell">
      {!full && <div className="section-heading"><div><Eyebrow>{t('Our locations', 'Vendndodhjet tona')}</Eyebrow><h2>{t('Find a church near you.', 'Gjej një kishë pranë teje.')}</h2></div><p>{t('Get to know your local congregation and find out how to join the next gathering.', 'Njihuni me bashkësinë tuaj lokale dhe zbuloni si të merrni pjesë në takimin e radhës.')}</p></div>}
      <Tabs defaultValue="elbasan" className="church-directory">
        <TabsList className="church-directory-tabs">
          {churches.map(c=><TabsTrigger value={c.id} key={c.id}><MapPin size={20} weight="light"/><span>{c.name}</span><ArrowRight size={20}/></TabsTrigger>)}
        </TabsList>
        {churches.map(c=><TabsContent value={c.id} key={c.id} className="church-directory-panel">
          <div className="directory-photo">{c.photo ? <img src={img(c.photo)} alt={t('Historic church gathering in ' + c.name, 'Takim historik i kishës në ' + c.name)} loading="lazy" /> : <img src={img('elbasan-city.jpg')} alt={t('The wider Elbasan region','Rajoni më i gjerë i Elbasanit')} loading="lazy"/>}<span>{c.photo ? t('From our church archives','Nga arkivi i kishës sonë') : t('Elbasan region','Rajoni i Elbasanit')}</span></div>
          <div className="directory-info"><div className="directory-location"><MapPin size={17}/> {t('Central Albania','Shqipëria e mesme')}</div><h3>{c.name}</h3><p className="directory-summary">{t(...c.tagline)}</p><p>{t(...c.body)}</p><div className="directory-buttons"><Button to={'/churches/'+c.id}>{t('Explore this church','Eksploro këtë kishë')}</Button><Button to={'/visit?church='+c.id} secondary>{t('Plan a visit','Planifiko vizitën')}</Button></div></div>
        </TabsContent>)}
      </Tabs>
    </div>
  </section>
}

function Welcome() {
  const t = useT()
  return <section className="welcome shell" id="welcome">
    <BlurFade inView className="welcome-image"><div className="portrait-wrap"><img src={img('archive-27.jpg')} alt={t('The first church gathering at the Aaron Mission Home in Elbasan', 'Takimi i parë i kishës në Shtëpinë e Misionit Aaron në Elbasan')} loading="lazy" /></div><div className="photo-note"><span>2021</span>{t('Our beginnings in Elbasan', 'Fillimet tona në Elbasan')}</div></BlurFade>
    <BlurFade inView delay={.12} className="welcome-copy"><Eyebrow>{t('Our story', 'Historia jonë')}</Eyebrow><h2>{t('It began in a home in Elbasan.', 'Gjithçka nisi në një shtëpi në Elbasan.')}</h2><p>{t('On 10 January 2021, we gathered for the first time at the Aaron Mission Home. A week later, we moved into a worship space of our own. In May, families in Cërrik began meeting too.', 'Më 10 janar 2021 u mblodhëm për herë të parë në Shtëpinë e Misionit Aaron. Një javë më pas u zhvendosëm në një hapësirë tonën për adhurim. Në maj nisën të mblidheshin edhe familjet në Cërrik.')}</p><p>{t('Our roots are in Holy Ghost Fire Church and Albania for Christ. Today, our three congregations are preparing to join the Global Methodist Church.','Rrënjët tona janë në kishën Holy Ghost Fire dhe shërbesën Albania for Christ. Sot, tri bashkësitë tona po përgatiten t’i bashkohen Kishës Metodiste Globale.')}</p><TextLink to="/blog/the-beginning">{t('Read our story', 'Lexo historinë tonë')}</TextLink></BlurFade>
  </section>
}

function MissionBand() {
  const t = useT()
  return <section className="mission-band"><div className="shell mission-inner">
    <div className="mission-heading"><Eyebrow>{t('Our mission and vision', 'Misioni dhe vizioni ynë')}</Eyebrow><h2>{t('Making disciples of Jesus Christ', 'Duke bërë dishepuj të Jezu Krishtit')}</h2>
      <div className="mission-description"><p>{t('The Global Methodist Church exists to make disciples of Jesus Christ and spread scriptural holiness across the globe.', 'Kisha Metodiste Globale ekziston për të bërë dishepuj të Jezu Krishtit dhe për të përhapur shenjtërinë biblike në mbarë botën.')}</p><p>{t('Here in Albania, we seek to live out that mission in our neighborhoods through worship, prayer, discipleship and compassionate service. Everyone is welcome to discover the hope of the gospel with us.', 'Këtu në Shqipëri, kërkojmë ta jetojmë këtë mision në lagjet tona përmes adhurimit, lutjes, dishepullizimit dhe shërbimit me dhembshuri. Të gjithë janë të mirëpritur të zbulojnë me ne shpresën e ungjillit.')}</p><TextLink to="/beliefs">{t('Discover our beliefs','Zbuloni besimin tonë')}</TextLink></div>
    </div>
    <figure className="mission-photo"><img src={img('archive-30.jpg')} alt={t('An Elbasan worship gathering in 2021','Një takim adhurimi në Elbasan në vitin 2021')} loading="lazy"/><figcaption>{t('Worship in Elbasan, 2021','Adhurimi në Elbasan, 2021')}</figcaption></figure>
    <div className="mission-values">
      {[[HandsPraying,'Worship passionately','Adhuro me pasion'],[Heart,'Love extravagantly','Duaj pa kufi'],[Compass,'Witness boldly','Dëshmo me guxim']].map(([Icon,en,sq])=><div key={en}><Icon size={37} weight="thin" /><h3>{t(en,sq)}</h3></div>)}
    </div>
  </div></section>
}

function Pastors() {
  const t = useT()
  return <section className="pastor-section shell"><div className="pastor-copy"><Eyebrow>{t('Pastoral leadership', 'Udhëheqja baritore')}</Eyebrow><h2>Florenc &amp; Marjeta Dervishi</h2><p>{t('Pastors Florenc and Marjeta Dervishi have been part of the church’s journey from its earliest days. Their ministry has been shaped by a commitment to the gospel, discipleship and serving the people of Albania.', 'Pastorët Florenc dhe Marjeta Dervishi kanë qenë pjesë e rrugëtimit të kishës që nga ditët e para. Shërbesa e tyre është formuar nga përkushtimi ndaj ungjillit, dishepullizimit dhe shërbimit ndaj popullit shqiptar.')}</p><TextLink to="/about#leadership">{t('Meet our leaders', 'Njihni udhëheqësit tanë')}</TextLink></div><div className="pastor-photo"><img src={img('archive-24.jpg')} alt="Florenc and Marjeta Dervishi" loading="lazy" /><div><strong>Florenc & Marjeta Dervishi</strong><small>{t('Pastoral team (archival photograph)', 'Ekipi baritor (fotografi arkivore)')}</small></div></div></section>
}

function CallToAction() {
  const t = useT()
  return <section className="cta-section"><div className="shell cta-inner"><div><h2>{t('Join us in Elbasan, Cërrik or Mollas.','Bashkohuni me ne në Elbasan, Cërrik ose Mollas.')}</h2></div><Button to="/visit">{t('Plan your first visit', 'Planifiko vizitën e parë')}</Button></div></section>
}

function Home() {
  return <>
    <Hero/>
    <HomeFeatureLinks/>
    <Welcome/>
    <LocalChurches/>
    <MinistryPreview/>
    <Pastors/>
    <BlogPreview/>
    <VisitorGuide/>
    <FaithPreview/>
    <GlobalConnection/>
    <CallToAction/>
  </>
}

function ImpactHistory() {
  const t=useT()
  const data=[
    [2,t('Congregations established','Bashkësi të themeluara')],
    [20,t('Baptisms reported','Pagëzime të raportuara')],
    [6,t('Pastors trained and ordained','Pastorë të formuar dhe shuguruar')],
    [7,t('Bible school graduates','Të diplomuar në shkollën biblike')],
  ]
  return <section className="shell impact-history"><div className="impact-intro"><Eyebrow>{t('Our early ministry','Shërbesa jonë e hershme')}</Eyebrow><h2>{t('A story of growth.','Një histori rritjeje.')}</h2><p>{t('Milestones recorded in the mission report for January to September 2021.','Arritje të dokumentuara në raportin e misionit për periudhën janar deri në shtator 2021.')}</p></div><div className="impact-details"><div className="impact-stats">{data.map(([value,label])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div><TextLink to={sources.history} external>{t('Read the 2022 mission report','Lexo raportin e misionit 2022')}</TextLink></div></section>
}

function VisitorGuide() {
  const t=useT()
  return <section className="visitor-guide"><div className="shell visitor-guide-inner">
    <div><Eyebrow>{t('New to church?','Për herë të parë në kishë?')}</Eyebrow><h2>{t('You are welcome here','Jeni të mirëpritur këtu')}</h2><p>{t('Whether you have been part of a church for years or are taking your first steps of faith, we would love to meet you.','Pavarësisht nëse keni qenë pjesë e një kishe prej vitesh apo po hidhni hapat e parë të besimit, do të na gëzonte t’ju njihnim.')}</p><Button to="/visit">{t('Plan your first visit','Planifiko vizitën e parë')}</Button></div>
    <div className="visitor-guide-links">
      <div><h3>{t('What to expect','Çfarë të prisni')}</h3><p>{t('A time of prayer, worship, biblical teaching and meeting people in your local congregation. Contact us for the latest gathering times.','Një kohë lutjeje, adhurimi, mësimi biblik dhe njohjeje me njerëzit në bashkësinë tuaj. Na kontaktoni për oraret e fundit të takimeve.')}</p><TextLink to="/visit">{t('Visitor information','Informacion për vizitorët')}</TextLink></div>
      <div><h3>{t('Explore the Christian faith','Eksploroni besimin e krishterë')}</h3><p>{t('If you have questions about Jesus, the Bible or prayer, our pastoral team is here to listen and help you take the next step.','Nëse keni pyetje rreth Jezusit, Biblës ose lutjes, ekipi ynë baritor është këtu për t’ju dëgjuar dhe ndihmuar të hidhni hapin tjetër.')}</p><TextLink to="/faith">{t('Begin exploring faith','Filloni të eksploroni besimin')}</TextLink></div>
    </div>
  </div></section>
}

function MinistryPreview({ expanded=false }) {
  const t=useT()
  return <section className="shell ministry-preview">
    <div className="section-heading"><div><Eyebrow>{t('Ministries','Shërbesat')}</Eyebrow><h2>{t('Life in our churches','Jeta në kishat tona')}</h2></div><p>{t('Discover the ways we worship, learn, care for our neighbors and build relationships across generations.','Zbuloni mënyrat se si adhurojmë, mësojmë, kujdesemi për të afërmit dhe ndërtojmë marrëdhënie mes brezave.')}</p></div>
    <div className="ministry-preview-grid">{ministries.map((m,i)=>{const Icon=icons[m.icon];return <BlurFade inView delay={i*.04} blur="0px" className="ministry-preview-item" key={m.icon}>
      <Link to={'/ministries/'+m.icon}><div className="ministry-preview-image"><img src={img(m.image)} alt={t(...m.title)} loading="lazy"/></div><div className="ministry-preview-copy"><Icon size={25} weight="light"/><h3>{t(...m.title)}</h3><p>{t(...m.text)}</p><span className="text-link">{t('Learn more','Mëso më shumë')}<ArrowUpRight size={17}/></span></div></Link>
    </BlurFade>})}</div>
    {!expanded && <div className="center-action"><Button to="/ministries" secondary>{t('Explore all ministries','Eksploro të gjitha shërbesat')}</Button></div>}
  </section>
}

function GlobalConnection({ detailed=false }) {
  const t=useT()
  return <section className="connection-section shell">
    <div className="connection-panel">
      <div className="connection-copy"><Eyebrow>{t('Local faith, global connection','Besim lokal, lidhje globale')}</Eyebrow><h2>{t('The Global Methodist Church','Kisha Metodiste Globale')}</h2><p>{t('Our new chapter connects the story of our Albanian congregations with a worldwide movement shaped by the Wesleyan tradition, the authority of Scripture and a life of holiness and love.','Kapitulli ynë i ri e lidh historinë e bashkësive shqiptare me një lëvizje botërore të formuar nga tradita uesliane, autoriteti i Shkrimit dhe një jetë në shenjtëri e dashuri.')}</p>{detailed ? <Button to={sources.gmc} external>{t('Official global website','Faqja zyrtare globale')}</Button> : <Button to="/connection">{t('Explore our global connection','Eksploro lidhjen tonë globale')}</Button>}</div>
      <div className="connection-identity"><img src={img('gmc-logo.png')} alt="Global Methodist Church"/><Separator/><div><Globe size={27} weight="light"/><span>{t('A worldwide family of congregations','Një familje botërore bashkësish')}</span></div><div><BookOpen size={27} weight="light"/><span>{t('Rooted in the Wesleyan tradition','Të rrënjosur në traditën uesliane')}</span></div><div><Heart size={27} weight="light"/><span>{t('United in a mission of discipleship','Të bashkuar në misionin e dishepullizimit')}</span></div></div>
    </div>
  </section>
}

function PostImage({ story }) {
  if (!story.image) return <div className="post-image post-logo"><img src={img('gmc-logo.png')} alt=""/></div>
  return <div className="post-image"><img src={img(story.image)} alt=""/></div>
}

function PostMeta({ story }) {
  const t = useT()
  return <div className="post-meta">
    <span>{t(...story.category)}</span>
    {story.date && <span>{t(...story.date)}</span>}
  </div>
}

function PostLink({ story, featured = false }) {
  const t = useT()
  return <Link to={'/blog/' + story.id} className={featured ? 'post-link post-feature' : 'post-link'}>
    <PostImage story={story}/>
    <div className="post-summary">
      <PostMeta story={story}/>
      <h2>{t(...story.title)}</h2>
      <p>{t(...story.excerpt)}</p>
      <span className="post-action">{t('Read article','Lexo artikullin')} <ArrowRight size={19}/></span>
    </div>
  </Link>
}

function BlogPreview() {
  const t = useT()
  return <section className="blog-preview">
    <div className="shell">
      <div className="blog-heading">
        <h2>{t('From the church blog','Nga blogu i kishës')}</h2>
        <TextLink to="/blog">{t('All articles','Të gjithë artikujt')}</TextLink>
      </div>
      <div className="post-grid">{stories.slice(0,3).map(story => <PostLink key={story.id} story={story}/>)}</div>
    </div>
  </section>
}

function FaithPreview() {
  const t=useT()
  const cards = [
    ['/faith', BookOpen, t('Explore the Christian faith','Eksploro besimin e krishterë'),t('A guide to faith, grace, prayer and the first steps of discipleship.','Një udhëzues për besimin, hirin, lutjen dhe hapat e parë të dishepullizimit.')],
    ['/prayer', HandsPraying, t('We are here to pray with you','Jemi këtu për t’u lutur me ju'),t('Find prayer resources and connect with our pastoral team.','Gjeni burime lutjeje dhe lidhuni me ekipin baritor.')],
    ['/resources', Compass, t('Resources for your journey','Burime për rrugëtimin tënd'),t('Official church teaching, documents and practical guides.','Mësime, dokumente dhe udhëzues praktikë zyrtarë të kishës.')],
  ]
  return <section className="shell faith-preview"><div className="section-heading"><div><Eyebrow>{t('Take your next step','Hidh hapin e radhës')}</Eyebrow><h2>{t('Faith and prayer','Besimi dhe lutja')}</h2></div><p>{t('Wherever you are in your journey, there is room to ask questions, discover more and grow.','Kudo që të jeni në rrugëtimin tuaj, ka vend për pyetje, zbulim dhe rritje.')}</p></div><div className="faith-grid">{cards.map(([path,Icon,title,desc])=><Link to={path} className="faith-card" key={path}><Icon weight="light" size={33}/><h3>{title}</h3><p>{desc}</p><ArrowUpRight size={20}/></Link>)}</div></section>
}

function PageHero({ title, italic, description, eyebrow, image }) {
  const t = useT()
  return <section className={'page-hero shell ' + (image ? 'page-hero-photo' : '')}><div className="page-hero-inner"><div className="breadcrumbs"><Link to="/">{t('Home','Kryefaqja')}</Link><span>/</span>{eyebrow}</div><BlurFade><h1>{title} {italic && <em>{italic}</em>}</h1><p>{description}</p></BlurFade></div>{image && <BlurFade delay={.12} className="page-hero-image"><img src={img(image)} alt={eyebrow}/></BlurFade>}</section>
}

function About() {
  const t = useT()
  const milestones = [
    ['10 JAN 2021', '10 JAN 2021', 'Our beginnings', 'Fillimet tona', 'The church’s first gathering took place at the Aaron Mission Home in Elbasan.', 'Takimi i parë i kishës u zhvillua në Shtëpinë e Misionit Aaron në Elbasan.'],
    ['17 JAN 2021', '17 JAN 2021', 'A place to gather', 'Një vend takimi', 'The Elbasan congregation moved to its new worship space.', 'Bashkësia e Elbasanit u zhvendos në ambientin e ri të adhurimit.'],
    ['MAY 2021', 'MAJ 2021', 'Reaching Cërrik', 'Drejt Cërrikut', 'The ministry opened a second congregation in Cërrik.', 'Shërbesa hapi një bashkësi të dytë në Cërrik.'],
    ['TODAY', 'SOT', 'A new chapter', 'Një kapitull i ri', 'Our family now includes Mollas and is preparing for its new chapter with the Global Methodist Church.', 'Familja jonë tani përfshin Mollasin dhe po përgatitet për kapitullin e ri me Kishën Metodiste Globale.'],
  ]
  return <><PageHero eyebrow={t('About us', 'Rreth nesh')} title={t('Our story in Albania', 'Historia jonë në Shqipëri')} description={t('From our first gatherings in Elbasan to a growing family of three local congregations.', 'Nga takimet e para në Elbasan deri te një familje në rritje prej tri bashkësish lokale.')} image="archive-29.jpg" />
    <Welcome />
    <section className="timeline-section"><div className="shell"><Eyebrow>{t('Our journey', 'Rrugëtimi ynë')}</Eyebrow><h2>{t('Faith through the years.', 'Besimi ndër vite.')}</h2><div className="timeline">{milestones.map(([d,ds,title,ts,b,bs])=><div key={d}><span>{t(d,ds)}</span><h3>{t(title,ts)}</h3><p>{t(b,bs)}</p></div>)}</div><TextLink to={sources.history} external>{t('Read the 2022 mission report', 'Lexo raportin e misionit 2022')}</TextLink></div></section>
    <ImpactHistory/>
    <div id="leadership"><Pastors /></div>
    <section className="shell leadership-history"><img src={img('archive-33.jpg')} alt={t('Pastoral team ordination documented in the 2022 mission report','Shugurimi i ekipit baritor i dokumentuar në raportin e misionit 2022')} loading="lazy"/><div><Eyebrow>{t('Our ministry heritage','Trashëgimia e shërbesës sonë')}</Eyebrow><h2>{t('Serving together.','Duke shërbyer së bashku.')}</h2><p>{t('The 2022 mission report also identifies Mirson and Fjori Grace Dervishi as co-assistant pastors in the early ministry. It records pastoral training, Bible school graduates, baptisms and practical service to families in the community.', 'Raporti i misionit i vitit 2022 identifikon gjithashtu Mirson dhe Fjori Grace Dervishi si bashkëpastorë ndihmës në shërbesën e hershme. Ai dokumenton formimin baritor, të diplomuarit e shkollës biblike, pagëzimet dhe shërbimin praktik ndaj familjeve në bashkësi.')}</p><TextLink to={sources.history} external>{t('Explore the historical report','Eksploro raportin historik')}</TextLink></div></section>
    <section className="shell about-global"><Eyebrow>{t('Our global connection','Lidhja jonë globale')}</Eyebrow><h2>{t('A movement of faith.', 'Një lëvizje besimi.')}</h2><p>{t('The Global Methodist Church launched in May 2022, rooted in the Christian faith and the Wesleyan heritage. Its worldwide connection brings together churches committed to personal holiness, mission, and the life-changing power of the Holy Spirit. Our local community is preparing to join this larger story.', 'Kisha Metodiste Globale nisi në maj 2022, e rrënjosur në besimin e krishterë dhe trashëgiminë e Ueslit. Lidhja e saj mbarëbotërore bashkon kisha të përkushtuara ndaj shenjtërisë personale, misionit dhe fuqisë transformuese të Frymës së Shenjtë. Bashkësia jonë po përgatitet t’i bashkohet kësaj historie. ')}</p><Button to={sources.gmc} external>{t('Visit the global church', 'Vizito kishën globale')}</Button></section><CallToAction /></>
}

function Churches() {
  const t = useT()
  return <><PageHero eyebrow={t('Our churches', 'Kishat tona')} title={t('Our three churches', 'Tri kishat tona')} description={t('Three communities united by the grace of Jesus Christ in central Albania.', 'Tri bashkësi të bashkuara nga hiri i Jezu Krishtit në Shqipërinë e mesme.')} /><ChurchList full /><CallToAction /></>
}

function ChurchLocation({ church }) {
  const t = useT()
  const { lat, lon } = towns.find(town => town.id === church.id)
  const container = React.useRef(null)
  useEffect(() => {
    const element = container.current
    let active = true
    let map
    let observer
    import('leaflet').then(({ default: L }) => {
      if (!active) return
      map = L.map(element, { scrollWheelZoom: false }).setView([lat, lon], 14)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }).addTo(map)
      L.marker([lat, lon], {
        title: church.name,
        icon: L.divIcon({ className: 'town-marker', iconSize: [24, 24] })
      }).addTo(map).bindTooltip(church.name, { direction: 'top', offset: [0, -12] })
      observer = new ResizeObserver(() => map.invalidateSize())
      observer.observe(element)
    })
    return () => {
      active = false
      observer?.disconnect()
      map?.remove()
    }
  }, [lat, lon, church.name])
  return <section className="shell church-location" id="location">
    <div>
      <Eyebrow>{t('Approximate area','Zona e përafërt')}</Eyebrow>
      <h2>{church.name}, {t('Albania','Shqipëri')}</h2>
      <p>{t('The pin marks the town center. Call us for the exact meeting place and service time.', 'Shenja tregon qendrën e vendbanimit. Na telefononi për vendin e saktë të takimit dhe orarin e adhurimit.')}</p>
      <div className="location-actions">
        <Button external to={mapLink(lat + ',' + lon)}>{t('Open in Google Maps','Hap në Google Maps')}</Button>
        <a href={'tel:' + contact.phone.replaceAll(' ', '')}><Phone size={19}/>{contact.phone}</a>
      </div>
    </div>
    <div ref={container} className="town-map" role="region" aria-label={t('Area map of ','Harta e zonës së ')+church.name}/>
  </section>
}

function ChurchDetail() {
  const { id } = useParams()
  const t = useT()
  const c = churches.find(church => church.id === id)
  if (!c) return <NotFound />
  return <><PageHero eyebrow={t('Our churches', 'Kishat tona')} title={t(c.name, 'Kisha në')} italic={t('Church', c.name)} description={t(...c.tagline)} image={c.photo} />
    <ChurchLocation church={c}/>
    <section className="shell congregation-intro"><div><Eyebrow>{t('Welcome to ' + c.name, 'Mirë se vini në ' + c.name)}</Eyebrow><h2>{t('A community for you.', 'Një bashkësi për ju.')}</h2><p className="lead">{t(...c.summary)}</p><p>{t(...c.body)}</p><p>{t('Come as you are, explore what it means to follow Jesus, and meet the local church family.', 'Ejani ashtu si jeni, zbuloni çfarë do të thotë të ndjekësh Jezusin dhe njihuni me familjen kishtare lokale.')}</p><Button to={'/visit?church=' + c.id}>{t('Plan a visit', 'Planifiko vizitën')}</Button></div></section>
    <section className="shell church-local-life"><div className="section-heading"><div><Eyebrow>{t('Life in our congregation','Jeta në bashkësinë tonë')}</Eyebrow><h2>{t('Find your next step.','Gjej hapin tënd të radhës.')}</h2></div><p>{t('Whether you live nearby, are visiting the region or are exploring Christianity, our team can help you connect with the community in '+c.name+'.','Qoftë nëse jetoni pranë, po vizitoni rajonin ose po zbuloni krishterimin, ekipi ynë mund t’ju ndihmojë të lidheni me bashkësinë në '+c.name+'.')}</p></div>
      <div className="faith-grid">{[[MapPin,t('Visit a gathering','Vizito një takim'),t('Choose this location in our visit form to ask the pastoral team for the next meeting time and exact address.','Zgjidhni këtë vend në formularin tonë për të pyetur ekipin baritor për orarin e takimit të radhës dhe adresën e saktë.'),'/visit?church='+c.id],[BookOpen,t('Grow in your faith','Rritu në besimin tënd'),t('Explore Christian beliefs, Scripture and practices that can shape your life throughout the week.','Eksploroni besimin e krishterë, Shkrimin dhe praktikat që mund të formojnë jetën tuaj gjatë javës.'),'/faith'],[HandsPraying,t('Pray and serve','Lutu dhe shërbe'),t('Learn how to share a prayer request or offer time and practical support to your local community.','Mësoni si të ndani një kërkesë lutjeje ose të ofroni kohë dhe mbështetje praktike për bashkësinë lokale.'),'/prayer']].map(([Icon,title,desc,path])=><Link to={path} className="faith-card" key={path}><Icon size={33} weight="light"/><h3>{title}</h3><p>{desc}</p><ArrowUpRight size={20}/></Link>)}</div>
    </section><section className="other-churches shell"><h2>{t('Our other communities','Bashkësitë tona të tjera')}</h2>{churches.filter(x=> x.id !== id).map(other=><Link to={'/churches/' + other.id} key={other.id}><span>{other.name}</span><ArrowUpRight size={25}/></Link>)}</section><CallToAction /></>
}

function Beliefs() {
  const t = useT()
  return <><PageHero eyebrow={t('Our beliefs','Besimi ynë')} title={t('What we believe', 'Çfarë besojmë')} description={t('Grounded in Scripture, centered on Jesus and alive in the Holy Spirit.', 'Të rrënjosur në Shkrim, të përqendruar në Jezusin dhe të gjallë në Frymën e Shenjtë.')} />
    <section className="shell beliefs-section"><div className="sticky-intro"><Eyebrow>{t('What we believe','Çfarë besojmë')}</Eyebrow><h2>{t('Rooted in the Christian faith.', 'Të rrënjosur në besimin e krishterë.')}</h2><p>{t('Our Wesleyan heritage invites us into a lifelong journey of grace, holiness and love. Explore the foundations of our shared faith.', 'Trashëgimia jonë uesliane na fton në një rrugëtim të përjetshëm hiri, shenjtërie dhe dashurie. Zbuloni themelet e besimit tonë.')}</p><TextLink to={sources.doctrine} external>{t('Official doctrines and discipline','Doktrinat dhe disiplina zyrtare')}</TextLink></div><div className="belief-list">{beliefs.map(b=><article key={b.ref}><span><BookOpen size={24} weight="light" /></span><div><small>{b.ref}</small><h3>{t(...b.title)}</h3><p>{t(...b.text)}</p></div></article>)}</div></section><MissionBand /><CallToAction /></>
}

const icons = {worship: HandsPraying, bible: BookOpen, heart: Heart, family: UsersThree}
function Ministries() {
  const t = useT()
  return <><PageHero eyebrow={t('Ministries','Shërbesat')} title={t('Our ministries', 'Shërbesat tona')} description={t('Growing as disciples and serving the people God places in our lives.', 'Duke u rritur si dishepuj dhe duke u shërbyer njerëzve që Perëndia vendos në jetën tonë.')} image="archive-34.jpg" /><MinistryPreview expanded/><section className="shell info-feature"><div><Eyebrow>{t('Everyone can make a difference','Të gjithë mund të ndihmojnë')}</Eyebrow><h2>{t('Serve with us.','Shërbe me ne.')}</h2><p>{t('You do not need a special title to serve. Begin with prayer and the willingness to help. Tell our pastoral team about your skills and interests, and ask about opportunities at the congregation nearest to you.','Nuk ju duhet një titull i veçantë për të shërbyer. Filloni me lutje dhe gatishmërinë për të ndihmuar. Tregojini ekipit baritor për aftësitë dhe interesat tuaja dhe pyesni për mundësitë në bashkësinë më të afërt.')}</p><Button to="/contact">{t('Talk to our team','Bisedo me ekipin')}</Button></div><img src={img('archive-33.jpg')} alt={t('Historic ministry team photograph','Fotografi historike e ekipit të shërbesës')}/></section><CallToAction /></>
}

function MinistryPage() {
  const { id }=useParams()
  const t=useT()
  const m=ministries.find(x=>x.icon===id)
  if(!m) return <NotFound/>
  const detail=ministryDetails[id]
  const Icon=icons[id]
  return <><PageHero eyebrow={t('Ministries','Shërbesat')} title={t(...m.title)} description={t(...m.text)} image={m.image}/>
    <section className="shell article-layout"><article className="long-article"><Eyebrow>{t('About this ministry','Rreth kësaj shërbese')}</Eyebrow><h2>{t('Growing through community','Rritja përmes bashkësisë')}</h2><p>{t(...detail.intro)}</p><h3>{t('Ways to participate','Mënyrat për të marrë pjesë')}</h3><ul>{detail.actions.map(a=><li key={a[0]}>{t(...a)}</li>)}</ul><p>{t('Our pastoral team can help you find out what is currently available in Elbasan, Cërrik or Mollas.','Ekipi ynë baritor mund t’ju ndihmojë të mësoni çfarë është aktualisht e disponueshme në Elbasan, Cërrik ose Mollas.')}</p><Button to="/contact">{t('Contact the ministry team','Kontakto ekipin e shërbesës')}</Button></article><aside className="article-aside"><Icon size={35} weight="light"/><h3>{t('Learn more','Mëso më shumë')}</h3><TextLink to={detail.source} external>{t('Related ministry resources','Burime të lidhura me shërbesën')}</TextLink><Separator/><TextLink to="/visit">{t('Plan a visit','Planifiko një vizitë')}</TextLink></aside></section>
    <MinistryPreview expanded/><CallToAction/></>
}

function Blog() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const categories = [...new Map(stories.map(story => [story.category[0], story.category])).values()]
  const topic = categories.find(([name]) => name === params.get('topic'))
  const posts = topic ? stories.filter(story => story.category[0] === topic[0]) : stories.slice(1)
  return <section className="shell blog-page">
    <div className="blog-heading">
      <h1>{t('Church blog','Blogu i kishës')}</h1>
      <nav className="blog-filters" aria-label={t('Filter by topic','Filtro sipas temës')}>
        <button aria-pressed={!topic} onClick={() => setParams({})}>{t('All posts','Të gjithë')}</button>
        {categories.map(category =>
          <button key={category[0]} aria-pressed={topic === category} onClick={() => setParams({topic: category[0]})}>
            {t(...category)}
          </button>
        )}
      </nav>
    </div>
    {!topic && <PostLink story={stories[0]} featured/>}
    <div className="post-grid">{posts.map(story => <PostLink key={story.id} story={story}/>)}</div>
  </section>
}

function Story() {
  const t = useT()
  const { id } = useParams()
  const story = stories.find(post => post.id === id)
  if (!story) return <NotFound/>
  const others = stories.filter(post => post !== story)
  const related = [...others.filter(post => post.category[0] === story.category[0]),
    ...others.filter(post => post.category[0] !== story.category[0])].slice(0, 3)
  return <div className="shell blog-reader">
    <article>
      <header>
        <Link className="blog-back" to="/blog"><ArrowRight size={18}/>{t('Back to blog','Kthehu te blogu')}</Link>
        <PostMeta story={story}/>
        <h1>{t(...story.title)}</h1>
        <p>{t(...story.excerpt)}</p>
      </header>
      <PostImage story={story}/>
      <div className="post-body">
        {story.sections.map(section =>
          <section key={section.heading[0]}>
            <h2>{t(...section.heading)}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph[0]}>{t(...paragraph)}</p>)}
          </section>
        )}
        <TextLink external to={story.source}>{t('Read the original source','Lexo burimin origjinal')}</TextLink>
      </div>
    </article>
    <section className="more-posts">
      <div className="blog-heading">
        <h2>{t('Keep reading','Vazhdoni leximin')}</h2>
        <TextLink to="/blog">{t('All articles','Të gjithë artikujt')}</TextLink>
      </div>
      <div className="post-grid">{related.map(post => <PostLink story={post} key={post.id}/>)}</div>
    </section>
  </div>
}

function LegacyNews() {
  const { pathname, search, hash } = useLocation()
  return <Navigate replace to={pathname.replace('/news','/blog') + search + hash}/>
}

function Connection() {
  const t=useT()
  return <><PageHero eyebrow={t('Global connection','Lidhja globale')} title={t('One faith across the world.','Një besim në mbarë botën.')} description={t('Learn about the denomination that our local churches are preparing to join.','Mësoni për denominacionin që kishat tona lokale po përgatiten t’i bashkohen.')}/>
    <GlobalConnection detailed/><section className="shell article-layout"><article className="long-article">
      <h2>{t('A Wesleyan movement','Një lëvizje uesliane')}</h2><p>{t('The Global Methodist Church began on May 1, 2022, with a commitment to the historic Christian faith and the Wesleyan heritage. Its mission connects local churches around the world in discipleship, worship, service and Christian witness.','Kisha Metodiste Globale filloi më 1 maj 2022 me përkushtim ndaj besimit historik të krishterë dhe trashëgimisë uesliane. Misioni i saj lidh kishat lokale në mbarë botën në dishepullizim, adhurim, shërbim dhe dëshmi të krishterë.')}</p>
      <h2>{t('The connectional church','Kisha lidhëse')}</h2><p>{t('Local congregations participate in a wider connection through conferences, shared teaching and ministry. The church’s official Book of Doctrines and Discipline describes the framework for its beliefs, leadership, membership and life together.','Bashkësitë lokale marrin pjesë në një lidhje më të gjerë përmes konferencave, mësimit të përbashkët dhe shërbesës. Libri zyrtar i doktrinave dhe disiplinës përshkruan kuadrin e besimit, udhëheqjes, anëtarësisë dhe jetës së përbashkët.')}</p>
      <h2>{t('Our next chapter in Albania','Kapitulli ynë i radhës në Shqipëri')}</h2><p>{t('Our congregations in Elbasan, Cërrik and Mollas are preparing to join the movement. We look forward to developing relationships and learning from churches around the world while continuing to serve our local communities.','Bashkësitë tona në Elbasan, Cërrik dhe Mollas po përgatiten t’i bashkohen lëvizjes. Presim të zhvillojmë marrëdhënie dhe të mësojmë nga kisha në të gjithë botën, duke vazhduar t’u shërbejmë bashkësive tona lokale.')}</p><Button to={sources.gmc} external>{t('Visit the official global website','Vizito faqen zyrtare globale')}</Button>
    </article><aside className="article-aside"><Globe size={34} weight="light"/><h3>{t('Official resources','Burime zyrtare')}</h3><TextLink to={sources.formation} external>{t('Our formation','Formimi ynë')}</TextLink><TextLink to={sources.doctrine} external>{t('Doctrines and discipline','Doktrinat dhe disiplina')}</TextLink><TextLink to={sources.locator} external>{t('Global church directory','Drejtoria globale e kishave')}</TextLink></aside></section><BlogPreview/></>
}

function ExploreFaith() {
  const t=useT()
  const steps=[
    [t('Who is Jesus?','Kush është Jezusi?'),t('Christians trust Jesus Christ as Lord and Savior. His life reveals God’s love, his death brings forgiveness and his resurrection is the foundation of Christian hope. Begin by reading the Gospel of John or Mark and asking questions with a trusted Christian.','Të krishterët i besojnë Jezu Krishtit si Zot dhe Shpëtimtar. Jeta e tij zbulon dashurinë e Perëndisë, vdekja e tij sjell falje dhe ringjallja është themeli i shpresës së krishterë. Filloni duke lexuar Ungjillin sipas Gjonit ose Markut dhe duke bërë pyetje me një të krishterë të besuar.')],
    [t('Grace and forgiveness','Hiri dhe falja'),t('God offers grace freely. We respond by turning toward God, placing our trust in Christ and learning to live in the love he gives us. Spiritual growth is a lifelong journey.','Perëndia ofron hirin falas. Ne përgjigjemi duke u kthyer drejt Perëndisë, duke i besuar Krishtit dhe duke mësuar të jetojmë në dashurinë që ai na jep. Rritja shpirtërore është një rrugëtim gjatë gjithë jetës.')],
    [t('Prayer and Scripture','Lutja dhe Shkrimi'),t('Choose a regular moment to read a passage from Scripture and speak honestly to God. You can give thanks, ask for guidance, confess your struggles and pray for other people.','Zgjidhni një moment të rregullt për të lexuar një pjesë nga Shkrimi dhe për t’i folur sinqerisht Perëndisë. Mund të falënderoni, të kërkoni udhëzim, të rrëfeni vështirësitë dhe të luteni për të tjerët.')],
    [t('Baptism and community','Pagëzimi dhe bashkësia'),t('The Christian life is shared with others. Baptism marks entrance into the fellowship of faith, and Holy Communion invites believers to remember Christ and receive his grace. A pastor can help you explore these sacraments and the next steps in your journey.','Jeta e krishterë ndahet me të tjerët. Pagëzimi shënon hyrjen në bashkësinë e besimit dhe Darka e Zotit i fton besimtarët të kujtojnë Krishtin dhe të marrin hirin e tij. Një pastor mund t’ju ndihmojë të zbuloni këto sakramente dhe hapat e radhës.')],
  ]
  return <><PageHero eyebrow={t('Explore faith','Eksploro besimin')} title={t('Begin your journey with Jesus.','Fillo rrugëtimin tënd me Jezusin.')} description={t('A starting point for questions about Christianity, prayer, Scripture and discipleship.','Një pikënisje për pyetjet mbi krishterimin, lutjen, Shkrimin dhe dishepullizimin.')}/>
    <section className="shell article-layout"><article className="long-article">{steps.map(([h,p])=><div key={h}><h2>{h}</h2><p>{p}</p></div>)}<Button to="/visit">{t('Meet the local church','Njih kishën lokale')}</Button></article><aside className="article-aside"><BookOpen size={34} weight="light"/><h3>{t('Explore further','Eksploro më tej')}</h3><TextLink to="/beliefs">{t('Our beliefs','Besimi ynë')}</TextLink><TextLink to="/prayer">{t('Prayer resources','Burime lutjeje')}</TextLink><TextLink to={sources.catechism} external>{t('Global Methodist catechism','Katekizmi metodist global')}</TextLink></aside></section><CallToAction/></>
}

function Prayer() {
  const t=useT()
  return <><PageHero eyebrow={t('Prayer','Lutje')} title={t('Let us pray with you.','Le të lutemi me ju.')} description={t('Prayer is at the heart of Christian life. Wherever you are, you can turn to God.','Lutja është në zemër të jetës së krishterë. Kudo që të jeni, mund t’i drejtoheni Perëndisë.')} image="archive-30.jpg"/>
    <section className="shell article-layout"><article className="long-article"><h2>{t('Share a prayer request','Ndaj një kërkesë lutjeje')}</h2><p>{t('If you are walking through a difficult season, celebrating a blessing or simply seeking encouragement, you can contact the pastoral team. Share only what you feel comfortable sharing.','Nëse po kaloni një stinë të vështirë, po festoni një bekim ose thjesht kërkoni inkurajim, mund të kontaktoni ekipin baritor. Ndani vetëm atë që ndiheni rehat të ndani.')}</p><Button to={emailLink(t('Prayer request','Kërkesë lutjeje'))} external>{t('Email a prayer request','Dërgo një kërkesë lutjeje')}</Button><h2>{t('Make prayer part of your day','Bëje lutjen pjesë të ditës')}</h2><p>{t('Set aside a quiet moment and begin by thanking God. Read a short passage from the Bible, bring your concerns to him and remember those who need support. Pray for the people and churches of your community.','Gjeni një moment të qetë dhe filloni duke falënderuar Perëndinë. Lexoni një pjesë të shkurtër nga Bibla, sillni shqetësimet tuaja tek ai dhe kujtoni ata që kanë nevojë për mbështetje. Lutuni për njerëzit dhe kishat e bashkësisë suaj.')}</p><h2>{t('Pray with the global church','Lutu me kishën globale')}</h2><p>{t('The Global Methodist Prayer Network supports a shared life of prayer through resources, leadership and encouragement. Explore its materials as part of your personal or collective prayer life.','Rrjeti Global Metodist i Lutjes mbështet një jetë të përbashkët lutjeje përmes burimeve, udhëheqjes dhe inkurajimit. Eksploroni materialet e tij si pjesë e jetës suaj personale ose të përbashkët të lutjes.')}</p></article><aside className="article-aside"><HandsPraying size={34} weight="light"/><h3>{t('Prayer resources','Burime lutjeje')}</h3><TextLink to={sources.prayer} external>{t('Explore prayer guides','Eksploro udhëzuesit e lutjes')}</TextLink><TextLink to={sources.prayerNetwork} external>{t('Global Prayer Network','Rrjeti Global i Lutjes')}</TextLink><Separator/><TextLink to="/contact">{t('Connect with a pastor','Lidhu me një pastor')}</TextLink></aside></section><CallToAction/></>
}

function Resources() {
  const t = useT()
  const filters = [['all','All resources','Të gjitha'],['GMC','Global Methodist','Metodiste Globale'],['PDF','Local history','Historia lokale']]
  return <><PageHero eyebrow={t('Resources','Burime')} title={t('Resources for your faith.', 'Burime për besimin tuaj.')} description={t('Teachings, official documents and the history of our community.', 'Mësime, dokumente zyrtare dhe historia e bashkësisë sonë.')} /><section className="shell resource-section">
    <Tabs defaultValue="all">
      <div className="resource-top"><h2>{t('Explore resources','Eksploro burimet')}</h2><TabsList>{filters.map(([id,en,sq])=><TabsTrigger key={id} value={id}>{t(en,sq)}</TabsTrigger>)}</TabsList></div>
      {filters.map(([id])=><TabsContent key={id} value={id}>{resources.filter(r=>id==='all'||r.type===id).map(r=><a href={r.url} rel="noreferrer" target="_blank" className="resource-row" key={r.url}><BookOpen size={32} weight="light"/><div><small>{r.type}</small><h3>{t(...r.title)}</h3><p>{t(...r.body)}</p></div><span className="round-arrow"><ArrowUpRight size={23}/></span></a>)}</TabsContent>)}
    </Tabs>
  </section><CallToAction /></>
}

function VisitForm({ mode = 'visit' }) {
  const t=useT()
  const [params]=useSearchParams()
  const initial=churches.some(c=>c.id===params.get('church')) ? params.get('church') : 'elbasan'
  const [church,setChurch]=useState(initial)
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [message,setMessage]=useState('')
  const [prepared,setPrepared]=useState(false)
  const issue = mode==='visit' ? t('Planning a church visit','Planifikim i një vizite në kishë') : t('Church enquiry','Pyetje për kishën')
  function submit(e) {
    e.preventDefault()
    const nameOfChurch=churches.find(c=>c.id===church)?.name
    const body = `${issue}\n${t('Church','Kisha')}: ${nameOfChurch}\n${t('Name','Emri')}: ${name}\nEmail: ${email}\n\n${message}`
    window.location.href = emailLink(issue + ': ' + nameOfChurch) + '&body=' + encodeURIComponent(body)
    setPrepared(true)
  }
  return <Card className="visit-card">
    <CardHeader><CardTitle><h3>{mode==='visit'?t('Tell us you’re coming','Na tregoni se po vini'):t('Write to us','Na shkruani')}</h3></CardTitle><CardDescription>{t('Send a message using your email app.','Dërgoni një mesazh nga aplikacioni juaj i emailit.')}</CardDescription></CardHeader>
    <CardContent><form className="visit-form" onSubmit={submit}>
      <FieldGroup>
        <Field><FieldLabel htmlFor="visit-church">{t('Choose a congregation','Zgjidh një bashkësi')}</FieldLabel><NativeSelect id="visit-church" value={church} onChange={e=>setChurch(e.target.value)}>{churches.map(c=><NativeSelectOption value={c.id} key={c.id}>{c.name}</NativeSelectOption>)}</NativeSelect></Field>
        <Field><FieldLabel htmlFor="visit-name">{t('Your name','Emri juaj')}</FieldLabel><Input id="visit-name" value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder={t('First and last name','Emri dhe mbiemri')} /></Field>
        <Field><FieldLabel htmlFor="visit-email">{t('Email address','Adresa e emailit')}</FieldLabel><Input id="visit-email" value={email} onChange={e=>setEmail(e.target.value)} type="email" required autoComplete="email" placeholder="you@example.com" /></Field>
        <Field><FieldLabel htmlFor="visit-message">{t('Your message','Mesazhi juaj')}</FieldLabel><Textarea id="visit-message" value={message} onChange={e=>setMessage(e.target.value)} rows={4} placeholder={t('How can we help?','Si mund t’ju ndihmojmë?')} /></Field>
      </FieldGroup>
      <ShadButton className="site-button" type="submit" size="lg">{t('Open email draft','Hap draftin e emailit')}<ArrowUpRight data-icon="inline-end"/></ShadButton>
      {prepared && <p role="status" className="form-status"><Check size={18}/>{t('Your email draft is ready. Please send it from your email app.','Drafti i emailit është gati. Dërgojeni nga aplikacioni juaj i emailit.')}</p>}
    </form></CardContent>
  </Card>
}

function ContactInfo() {
  const t=useT()
  return <div className="contact-info"><Eyebrow>{t('Get in touch','Na kontaktoni')}</Eyebrow><h2>{t('We’d love to hear from you.','Do të gëzohemi të dëgjojmë nga ju.')}</h2><p>{t('Connect with our pastoral team for information about gathering times, prayer, serving and visiting any of our three congregations.', 'Lidhuni me ekipin tonë baritor për informacion mbi oraret, lutjen, shërbimin dhe vizitën në cilëndo nga tri bashkësitë tona.')}</p><a href={'mailto:'+ contact.email}><Envelope size={25} weight="light"/><div><small>{t('Email','Email')}</small><strong>{contact.email}</strong></div><ArrowUpRight size={18}/></a><a href={'tel:'+contact.phone.replaceAll(' ','')}><Phone size={25} weight="light"/><div><small>{t('Phone','Telefon')}</small><strong>{contact.phone}</strong></div><ArrowUpRight size={18}/></a><a href={mapLink(contact.address)} target="_blank" rel="noreferrer"><MapPin size={25} weight="light"/><div><small>{t('Previously listed church area','Zona e listuar më parë e kishës')}</small><strong>{contact.address}</strong></div><ArrowUpRight size={18}/></a><small className="source-note">{t('Contact details from the public church directory. We recommend confirming current meeting locations and times.','Të dhënat nga drejtoria publike e kishave. Ju rekomandojmë të konfirmoni vendet dhe oraret aktuale.')} <a href={sources.contact} target="_blank" rel="noreferrer">{t('Source','Burimi')}</a></small></div>
}

function VisitLocations() {
  const t = useT()
  return <section className="shell visit-locations">
    <h2>{t('Find your church','Gjeni kishën tuaj')}</h2>
    <div>
      {churches.map(church =>
        <Link key={church.id} to={'/churches/' + church.id + '#location'}>
          <MapPin size={26}/>
          <span>{church.name}<small>{t('View area map','Shiko hartën e zonës')}</small></span>
          <ArrowRight size={21}/>
        </Link>
      )}
    </div>
  </section>
}

function Visit() {
  const t=useT()
  return <><PageHero eyebrow={t('Plan a visit','Planifiko një vizitë')} title={t('Plan your visit','Planifikoni vizitën')} description={t('We would be delighted to welcome you in Elbasan, Cërrik or Mollas.','Do të ishim të lumtur t’ju mirëprisnim në Elbasan, Cërrik ose Mollas.')}/><VisitLocations/><section className="shell contact-layout"><ContactInfo/><VisitForm/></section><section className="shell visit-faq"><Eyebrow>{t('Your first visit','Vizita juaj e parë')}</Eyebrow><h2>{t('What to expect','Çfarë të prisni')}</h2><Accordion type="single" collapsible>{[[t('What happens at a worship gathering?','Çfarë ndodh gjatë një takimi adhurimi?'),t('A time of prayer, worship, Scripture and fellowship. Contact the team for information about the next gathering.','Një kohë lutjeje, adhurimi, Shkrimi dhe bashkësie. Kontaktoni ekipin për informacion rreth takimit të radhës.')],[t('Do I need to be Methodist?','A duhet të jem metodist?'),t('Anyone is welcome to visit, ask questions and learn about the Christian faith.','Çdokush është i mirëpritur të vizitojë, të bëjë pyetje dhe të mësojë rreth besimit të krishterë.')],[t('When and where do you meet?','Kur dhe ku takoheni?'),t('Please contact our pastoral team to confirm the current schedule and meeting place for your chosen congregation.','Ju lutemi kontaktoni ekipin tonë baritor për të konfirmuar orarin dhe vendin e takimit për bashkësinë e zgjedhur.')]].map(([q,a],i)=><AccordionItem value={String(i)} key={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent><p>{a}</p></AccordionContent></AccordionItem>)}</Accordion></section></>
}

function Contact() { const t=useT();return <><PageHero eyebrow={t('Contact','Kontakt')} title={t('Contact us','Na kontaktoni')} description={t('Questions, prayer requests or a conversation about faith. We are here for you.','Pyetje, kërkesa për lutje ose një bisedë rreth besimit. Jemi këtu për ju.')} /><section className="shell contact-layout"><ContactInfo/><VisitForm mode="contact"/></section></> }
function Giving() {
  const t=useT()
  return <><PageHero eyebrow={t('Generosity','Bujaria')} title={t('Giving in Albania','Dhurime në Shqipëri')} description={t('Your generosity can help support Christian ministry in the Elbasan region.','Bujaria juaj mund të mbështesë shërbesën e krishterë në rajonin e Elbasanit.')}/><section className="shell detail-section"><div><Eyebrow>{t('Support the mission','Mbështet misionin')}</Eyebrow><h2>{t('Love in practical ways.','Dashuri në mënyra praktike.')}</h2><p>{t('From prayer and discipleship to serving families in need, our shared ministry depends on people who offer their time, gifts and resources. If you would like to give to our local churches, please contact our pastoral team for the current verified giving instructions.','Nga lutja dhe dishepullizimi te shërbimi ndaj familjeve në nevojë, shërbesa jonë e përbashkët mbështetet te njerëzit që ofrojnë kohën, dhuratat dhe burimet e tyre. Nëse dëshironi të dhuroni për kishat tona lokale, kontaktoni ekipin baritor për udhëzimet aktuale të verifikuara.')}</p><Button to={emailLink(t('Local church giving enquiry','Pyetje rreth dhurimeve për kishën'))} external>{t('Ask about giving','Pyet rreth dhurimeve')}</Button></div><aside className="detail-card"><Heart size={38} weight="thin"/><h3>{t('Give your time','Dhuro kohën tënde')}</h3><p>{t('Serving, prayer, hospitality and practical help are ways to contribute to our community.','Shërbimi, lutja, mikpritja dhe ndihma praktike janë mënyra për të kontribuar në bashkësinë tonë.')}</p><TextLink to="/ministries">{t('Explore ministries','Eksploro shërbesat')}</TextLink></aside></section></>
}

function Footer() {
  const t=useT()
  return <footer className="footer"><div className="shell footer-main"><div className="footer-brand"><ChurchBrand/><p>{t('Serving Elbasan, Cërrik and Mollas since our first gathering in Elbasan in 2021.','Nga takimi i parë në Elbasan më 2021, sot u shërbejmë tri bashkësive në Elbasan, Cërrik dhe Mollas.')}</p></div><div><h4>{t('Explore','Eksploro')}</h4>{nav.slice(1).map(([path,en,sq])=><Link key={path} to={path}>{t(en,sq)}</Link>)}</div><div><h4>{t('Our churches','Kishat tona')}</h4>{churches.map(c=><Link key={c.id} to={'/churches/'+c.id}>{c.name}</Link>)}<Link to="/visit">{t('Plan a visit','Planifiko një vizitë')}</Link><Link to="/giving">{t('Giving','Dhurime')}</Link><Link to="/prayer">{t('Prayer','Lutje')}</Link></div><div><h4>{t('Connect','Lidhu')}</h4><Link to="/contact">{t('Contact us','Na kontaktoni')}</Link><Link to="/connection">{t('Global connection','Lidhja globale')}</Link><Link to="/faith">{t('Explore faith','Eksploro besimin')}</Link><a href={'tel:'+contact.phone.replaceAll(' ','')}>{contact.phone}</a><a href={'mailto:'+contact.email}>{contact.email}</a><a href={sources.gmc} target="_blank" rel="noreferrer">globalmethodist.org <ArrowUpRight size={13}/></a></div></div><Separator className="shell"/><div className="shell footer-bottom"><span>© {new Date().getFullYear()} Global Methodist Church, Elbasan, Albania.</span><details><summary>{t('Photography and map credits','Fotografitë dhe harta')}</summary><span>{t('Photos:','Fotografitë:')} <a href={sources.history} target="_blank" rel="noreferrer">2022 mission report</a> · <a href="https://commons.wikimedia.org/wiki/File:Elbasan_from_South.jpg" target="_blank" rel="noreferrer">Albinfo, Wikimedia Commons</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, {t('cropped','e prerë')}). <a href="https://commons.wikimedia.org/wiki/File:C%C3%ABrrik,_Albania_2018_04.jpg" target="_blank" rel="noreferrer">Pasztilla, Cërrik</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>). <a href="https://commons.wikimedia.org/wiki/File:Elbasan_Castle_1.JPG" target="_blank" rel="noreferrer">Brams, Elbasan Castle</a> (public domain). {t('Map:','Harta:')} <a href="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/" target="_blank" rel="noreferrer">Natural Earth</a>. {t('Town centers:','Qendrat e qyteteve:')} <a href="https://mapcarta.com/13910174" target="_blank" rel="noreferrer">Mapcarta</a>. {t('Homepage architecture, worship and Bible imagery are illustrative.','Arkitektura, imazhet e adhurimit dhe të Biblës në kryefaqe janë ilustruese.')}</span></details></div></footer>
}

function NotFound(){const t=useT();return <section className="shell not-found"><Eyebrow>404</Eyebrow><h1>{t('Page not found','Faqja nuk u gjet')}</h1><Button to="/">{t('Back to home','Kthehu në kryefaqe')}</Button></section>}
function ScrollManager(){
  const {pathname,hash}=useLocation()
  const {lang}=useContext(LangContext)
  useEffect(()=>{if(hash){requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'smooth'}))}else{window.scrollTo(0,0)}},[pathname,hash])
  useEffect(()=>{
    const heading=document.querySelector('main h1')?.textContent?.trim()
    document.title=pathname==='/'?'Global Methodist Church | Elbasan, Albania':(heading?heading+' | ':'')+'Global Methodist Church Albania'
  },[pathname,lang])
  return null
}
function App(){
  const [lang,setLang]=useState(()=>localStorage.getItem('gmc-language')==='sq'?'sq':'en')
  const t=(en,sq)=>lang==='sq'?sq:en
  useEffect(()=>{document.documentElement.lang=lang;localStorage.setItem('gmc-language',lang)},[lang])
  return <LangContext.Provider value={{lang,setLang,t}}><BrowserRouter><ScrollManager/><Header/><main><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/churches" element={<Churches/>}/><Route path="/churches/:id" element={<ChurchDetail/>}/><Route path="/beliefs" element={<Beliefs/>}/><Route path="/ministries" element={<Ministries/>}/><Route path="/ministries/:id" element={<MinistryPage/>}/><Route path="/news/*" element={<LegacyNews/>}/><Route path="/blog" element={<Blog/>}/><Route path="/blog/:id" element={<Story/>}/><Route path="/connection" element={<Connection/>}/><Route path="/faith" element={<ExploreFaith/>}/><Route path="/prayer" element={<Prayer/>}/><Route path="/resources" element={<Resources/>}/><Route path="/visit" element={<Visit/>}/><Route path="/contact" element={<Contact/>}/><Route path="/giving" element={<Giving/>}/><Route path="*" element={<NotFound/>}/></Routes></main><Footer/></BrowserRouter></LangContext.Provider>
}

const root = createRoot(document.getElementById('root'))
root.render(<App />)
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
