import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowRight, ArrowUpRight, BrainCircuit, MonitorSmartphone, Network, Sparkles, Workflow } from 'lucide-react';
interface Props {setCurrentView:(view:string)=>void}
const homeCopy = {
 es: {
  eyebrow:'{copy.eyebrow}', heroTitle:'{copy.heroTitle}', heroAccent:'en ventajas reales.', heroLead:'{copy.heroLead}', explore:'{copy.explore}', talk:'{copy.talk}', proof:'{copy.proof}',
  heroTopics:['INTELIGENCIA ARTIFICIAL','SOFTWARE','PRODUCTOS DIGITALES','CRECIMIENTO ONLINE'],
  introKicker:'{copy.introKicker}',introTitle:'{copy.introTitle}',introAccent:'{copy.introAccent}',introText:'{copy.introText}',
  solutionsKicker:'{copy.solutionsKicker}',solutionsTitle:'{copy.solutionsTitle}',solutionsAccent:'{copy.solutionsAccent}',solutionsDesc:'{copy.solutionsDesc}',discover:'{copy.discover}',
  cards:[
   {title:'Inteligencia artificial',desc:'Agentes inteligentes, asistentes y automatización para trabajar mejor.'},
   {title:'Software empresarial',desc:'Sistemas de gestión, plataformas y aplicaciones diseñadas para tu operación.'},
   {title:'Tiendas online',desc:'Creamos tu tienda con Shopify, Tiendanube o WooCommerce.'},
   {title:'Agencia digital',desc:'Campañas Meta Ads para atraer oportunidades y hacer crecer tus ventas.'}
  ],
  platformsKicker:'{copy.platformsKicker}',platformsDesc:'{copy.platformsDesc}',
  productsKicker:'{copy.productsKicker}',productsTitle:'{copy.productsTitle}',productsAccent:'{copy.productsAccent}',productsDesc:'{copy.productsDesc}',cleaner:'{copy.cleaner}',productsVisual:'{copy.productsVisual}',
  agencyKicker:'{copy.agencyKicker}',agencyTitle:'{copy.agencyTitle}',agencyAccent:'{copy.agencyAccent}',agencyDesc:'{copy.agencyDesc}',agencyButton:'{copy.agencyButton}',agencyDemo:'{copy.agencyDemo}',
  methodKicker:'{copy.methodKicker}',methodTitle:'{copy.methodTitle}',methodAccent:'{copy.methodAccent}',methodDesc:'{copy.methodDesc}',
  steps:[['Escuchamos','Conocemos tu negocio, tus procesos y tus objetivos.'],['Diseñamos','Definimos alcance, experiencia y herramientas adecuadas.'],['Construimos','Implementamos y validamos cada etapa del proyecto.'],['Acompañamos','Te ayudamos a poner en marcha y evolucionar la solución.']],
  ctaKicker:'{copy.ctaKicker}',ctaTitle:'{copy.ctaTitle}',ctaAccent:'{copy.ctaAccent}',ctaDesc:'{copy.ctaDesc}',ctaButton:'Hablemos de tu proyecto'
 },
 en: {
  eyebrow:'TECHNOLOGY THAT MOVES THE FUTURE',heroTitle:'We turn technology',heroAccent:'into real advantages.',heroLead:'Artificial intelligence, software, digital products and online growth. A connected ecosystem of solutions for people and businesses ready to move forward.',explore:'Explore solutions',talk:'Let’s discuss your project',proof:'Smart ideas. Useful technology. Tangible outcomes.',
  heroTopics:['ARTIFICIAL INTELLIGENCE','SOFTWARE','DIGITAL PRODUCTS','ONLINE GROWTH'],
  introKicker:'YOUR TECHNOLOGY PARTNER',introTitle:'No empty promises.',introAccent:'We build solutions.',introText:'From a mobile app to an enterprise platform or a digital acquisition strategy, we connect technology with business goals to solve real needs.',
  solutionsKicker:'WHAT WE DO',solutionsTitle:'Technology for your',solutionsAccent:'next step.',solutionsDesc:'Explore our areas of expertise and discover how we can help.',discover:'Explore solution',
  cards:[
   {title:'Artificial intelligence',desc:'Intelligent agents, assistants and automation to help your team work smarter.'},
   {title:'Business software',desc:'Management systems, platforms and applications designed around your operation.'},
   {title:'Online stores',desc:'We build your store with Shopify, Tiendanube or WooCommerce.'},
   {title:'Digital agency',desc:'Meta Ads campaigns that attract opportunities and help grow your sales.'}
  ],
  platformsKicker:'E-COMMERCE ON RECOGNIZED PLATFORMS',platformsDesc:'We help you choose the platform that best fits your catalog, operations and goals.',
  productsKicker:'MARKETAI PRODUCTS',productsTitle:'Original ideas.',productsAccent:'Useful technology.',productsDesc:'We develop apps and digital tools to solve practical challenges. Discover Conductores Pro and our growing product ecosystem.',cleaner:'MarketAI Cleaner',productsVisual:'MarketAI mobile applications',
  agencyKicker:'MARKETING & CUSTOMER ACQUISITION',agencyTitle:'We bring you',agencyAccent:'the customers. You focus on selling.',agencyDesc:'We manage Facebook and Instagram campaigns, creative assets and performance tracking so you can focus on serving customers and closing sales.',agencyButton:'Explore the agency',agencyDemo:'CONCEPTUAL VIEW · NO REAL DATA',
  methodKicker:'A CLEAR WAY FORWARD',methodTitle:'Understand. Design.',methodAccent:'Build. Evolve.',methodDesc:'First, we understand what you need to solve. Then we define a solution, build toward clear goals and support its evolution.',
  steps:[['We listen','We learn about your business, processes and goals.'],['We design','We define the scope, experience and right tools.'],['We build','We implement and validate every project stage.'],['We support','We help launch and continuously improve the solution.']],
  ctaKicker:'YOUR NEXT PROJECT STARTS HERE',ctaTitle:'What can we',ctaAccent:'build together?',ctaDesc:'Tell us what you need. We’ll help you find the right technology path.',ctaButton:'Let’s discuss your project'
 },
 pt: {
  eyebrow:'TECNOLOGIA QUE MOVE O FUTURO',heroTitle:'Transformamos tecnologia',heroAccent:'em vantagens reais.',heroLead:'Inteligência artificial, software, produtos digitais e crescimento online. Um ecossistema conectado de soluções para pessoas e empresas que querem avançar.',explore:'Explorar soluções',talk:'Vamos conversar sobre seu projeto',proof:'Ideias inteligentes. Tecnologia útil. Resultados concretos.',
  heroTopics:['INTELIGÊNCIA ARTIFICIAL','SOFTWARE','PRODUTOS DIGITAIS','CRESCIMENTO ONLINE'],
  introKicker:'SEU PARCEIRO TECNOLÓGICO',introTitle:'Sem promessas vazias.',introAccent:'Construímos soluções.',introText:'De um aplicativo móvel a uma plataforma empresarial ou estratégia de aquisição digital: conectamos tecnologia e objetivos de negócio para resolver necessidades reais.',
  solutionsKicker:'O QUE FAZEMOS',solutionsTitle:'Tecnologia para seu',solutionsAccent:'próximo passo.',solutionsDesc:'Conheça nossas áreas de atuação e descubra como podemos ajudar.',discover:'Conhecer solução',
  cards:[
   {title:'Inteligência artificial',desc:'Agentes inteligentes, assistentes e automação para sua equipe trabalhar melhor.'},
   {title:'Software empresarial',desc:'Sistemas de gestão, plataformas e aplicativos projetados para sua operação.'},
   {title:'Lojas online',desc:'Criamos sua loja com Shopify, Tiendanube ou WooCommerce.'},
   {title:'Agência digital',desc:'Campanhas Meta Ads para atrair oportunidades e aumentar suas vendas.'}
  ],
  platformsKicker:'COMÉRCIO ELETRÔNICO EM PLATAFORMAS RECONHECIDAS',platformsDesc:'Ajudamos você a escolher a plataforma mais adequada ao catálogo, operação e objetivos.',
  productsKicker:'PRODUTOS MARKETAI',productsTitle:'Ideias próprias.',productsAccent:'Tecnologia útil.',productsDesc:'Desenvolvemos aplicativos e ferramentas digitais para resolver desafios concretos. Conheça Conductores Pro e nosso ecossistema de produtos.',cleaner:'MarketAI Cleaner',productsVisual:'Aplicativos móveis MarketAI',
  agencyKicker:'MARKETING & AQUISIÇÃO',agencyTitle:'Nós trazemos',agencyAccent:'os clientes. Vocês só vendem.',agencyDesc:'Gerenciamos campanhas no Facebook e Instagram, criativos e acompanhamento de resultados para que você possa focar no atendimento e nas vendas.',agencyButton:'Conhecer a agência',agencyDemo:'VISUAL CONCEITUAL · SEM DADOS REAIS',
  methodKicker:'UM CAMINHO CLARO PARA AVANÇAR',methodTitle:'Entender. Projetar.',methodAccent:'Construir. Evoluir.',methodDesc:'Primeiro entendemos o que você precisa resolver. Depois definimos uma solução, construímos com objetivos claros e acompanhamos sua evolução.',
  steps:[['Escutamos','Conhecemos seu negócio, seus processos e seus objetivos.'],['Projetamos','Definimos escopo, experiência e ferramentas adequadas.'],['Construímos','Implementamos e validamos cada etapa do projeto.'],['Acompanhamos','Ajudamos a lançar e evoluir a solução.']],
  ctaKicker:'SEU PRÓXIMO PROJETO COMEÇA AQUI',ctaTitle:'O que podemos',ctaAccent:'construir juntos?',ctaDesc:'Conte o que você precisa. Ajudamos a encontrar o caminho tecnológico adequado.',ctaButton:'Vamos conversar sobre seu projeto'
 }
} as const;

const cardMeta = [
 {n:'01',view:'solution-ai',image:'/assets/marketai-ai-intelligence.svg',tag:'AI & AUTOMATION'},
 {n:'02',view:'solution-software',image:'/assets/marketai-software-platform.svg',tag:'CUSTOM SOFTWARE'},
 {n:'03',view:'solution-ecommerce',image:'/assets/marketai-ecommerce-studio.svg',tag:'E-COMMERCE'},
 {n:'04',view:'solution-agency',image:'/assets/marketai-marketing-performance.svg',tag:'GROWTH & ADS'}
];

export function HomeView({setCurrentView}:Props){
 const { language } = useLanguage();
 const copy = homeCopy[language];
 const cards = copy.cards.map((card,index) => ({...card,...cardMeta[index]}));
 return <div className="ma-home ma-home-new">
  <section className="ma-hero"><div className="ma-hero-grid"/><div className="ma-glow ma-glow-one"/><div className="ma-glow ma-glow-two"/><div className="ma-container ma-hero-layout">
   <div className="ma-hero-copy"><div className="ma-eyebrow"><span className="ma-live-dot"/> TECNOLOGÍA QUE MUEVE EL FUTURO</div><h1>Convertimos tecnología<br/>{copy.heroAccent && <> <span>{copy.heroAccent}</span></>}</h1><p className="ma-hero-lead">Inteligencia artificial, software, productos digitales y crecimiento online. Un ecosistema de soluciones para personas y empresas que quieren ir más lejos.</p><div className="ma-hero-actions"><button className="ma-button ma-button-primary" onClick={()=>setCurrentView('solution-ai')}>Explorar soluciones <ArrowUpRight size={18}/></button><button className="ma-button ma-button-ghost" onClick={()=>setCurrentView('support')}>Hablemos de tu proyecto <ArrowRight size={17}/></button></div><div className="ma-hero-proof"><span className="ma-proof-icon"><Sparkles size={15}/></span><span>Ideas inteligentes. Tecnología útil. Resultados concretos.</span></div></div>
   <div className="ma-visual-stage"><div className="ma-orbit ma-orbit-a"/><div className="ma-orbit ma-orbit-b"/><div className="ma-orbit ma-orbit-c"/><img src="/assets/marketai-ai-orb.svg" alt="Núcleo de inteligencia artificial MarketAI" className="ma-hero-visual-image"/><div className="ma-core"><div className="ma-core-inner"><BrainCircuit size={76}/></div><div className="ma-core-label">MARKET<span>AI</span></div></div><div className="ma-float-card ma-float-top"><span className="ma-float-icon violet"><Sparkles size={17}/></span><span><b>AI ENGINE</b><small>Intelligence layer</small></span><i className="ma-status"/></div><div className="ma-float-card ma-float-right"><span className="ma-float-icon cyan"><Network size={17}/></span><span><b>CONNECTED</b><small>Systems online</small></span></div><div className="ma-float-card ma-float-bottom"><span className="ma-float-icon blue"><Workflow size={17}/></span><span><b>SMART WORKFLOWS</b><small>Automate the ordinary</small></span></div></div>
  </div><div className="ma-container ma-hero-bottom">{copy.heroTopics.map((topic,index)=><React.Fragment key={topic}>{index>0&&<i className="ma-line"/>}<span>{topic}</span></React.Fragment>)}</div></section>
  <section className="ma-home-intro"><div className="ma-container ma-home-intro-grid"><div><div className="ma-kicker">UN SOCIO TECNOLÓGICO</div><h2>No vendemos humo.<br/><span>Construimos soluciones.</span></h2></div><p>Desde una aplicación móvil hasta una plataforma empresarial o una estrategia de adquisición digital: conectamos tecnología y objetivos de negocio para resolver necesidades concretas.</p></div></section>
  <section className="ma-home-solutions"><div className="ma-container"><div className="ma-home-heading"><div><div className="ma-kicker">QUÉ HACEMOS</div><h2>Tecnología para cada<br/><span>próximo paso.</span></h2></div><p>Explorá nuestras áreas de trabajo y descubrí cómo podemos ayudarte.</p></div><div className="ma-home-card-grid">{cards.map(card=><button className="ma-home-card" key={card.n} onClick={()=>setCurrentView(card.view)}><div className="ma-home-card-image" style={{backgroundImage:`linear-gradient(180deg,rgba(7,11,22,.05),rgba(7,11,22,.96)),url(${card.image})`}}/><div className="ma-home-card-content"><span>{card.n} / {card.tag}</span><h3>{card.title}</h3><p>{card.desc}</p><b>Descubrir solución <ArrowUpRight size={16}/></b></div></button>)}</div></div></section>
  <section className="ma-home-platforms"><div className="ma-container"><span>COMERCIO ELECTRÓNICO SOBRE PLATAFORMAS RECONOCIDAS</span><div><b>shopify</b><b>Tiendanube</b><b>WooCommerce</b></div><p>Elegimos con vos la plataforma que mejor se adapta a tu catálogo, operación y objetivos.</p></div></section>
  <section className="ma-home-product"><div className="ma-container ma-home-product-grid"><div><div className="ma-kicker">PRODUCTOS MARKETAI</div><h2>Ideas propias.<br/><span>Tecnología útil.</span></h2><p>Desarrollamos aplicaciones y herramientas digitales para resolver desafíos concretos. Conocé Conductores Pro y nuestro ecosistema de productos.</p><div className="ma-product-links"><button onClick={()=>setCurrentView('conductores-pro')}>Conductores Pro <ArrowUpRight size={16}/></button><button onClick={()=>setCurrentView('solution-cleaner')}>MarketAI Cleaner <ArrowUpRight size={16}/></button></div></div><div className="ma-home-product-art"><img className="ma-home-product-image" src="/assets/marketai-mobile-products.svg" alt="Aplicaciones móviles MarketAI"/><div className="ma-product-orbit"/><div className="ma-product-glass"><MonitorSmartphone size={68}/><span>MARKETAI / PRODUCTS</span><b>Digital experiences<br/>built for real life.</b></div><div className="ma-product-chip"><Sparkles size={15}/> ANDROID APPS</div></div></div></section>
  <section className="ma-home-agency"><div className="ma-container ma-home-agency-panel"><div><div className="ma-kicker">MARKETING & ADQUISICIÓN</div><h2>Nosotros te llevamos<br/><span>los clientes. Ustedes solo venden.</span></h2><p>Gestionamos campañas de Facebook e Instagram, creatividades y seguimiento de resultados para que puedas enfocarte en atender y vender.</p><button className="ma-button ma-button-primary" onClick={()=>setCurrentView('solution-agency')}>Conocer la agencia <ArrowUpRight size={17}/></button></div><div className="ma-agency-visual"><div className="ma-agency-screen"><div><span>CAMPAIGN PERFORMANCE</span><b>Audience insights</b><small className="ma-agency-demo-label">VISTA CONCEPTUAL · SIN DATOS REALES</small></div><div className="ma-agency-bars"><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="ma-agency-tags"><span>META ADS</span><span>CREATIVES</span><span>ANALYTICS</span></div></div></div></div></section>
  <section className="ma-home-method"><div className="ma-container ma-home-method-grid"><div><div className="ma-kicker">UNA FORMA CLARA DE AVANZAR</div><h2>Entender. Diseñar.<br/><span>Construir. Evolucionar.</span></h2><p>Primero entendemos qué necesitás resolver. Después definimos una solución, construimos con objetivos claros y acompañamos su evolución.</p></div><div className="ma-method-steps">{copy.steps.map((step,index)=><article key={step[0]}><b>0{index+1}</b><div><strong>{step[0]}</strong><p>{step[1]}</p></div></article>)}</div></div></section>
  <section className="ma-cta-section"><div className="ma-container ma-cta"><div className="ma-cta-spark"><Sparkles size={24}/></div><div className="ma-kicker">TU PRÓXIMO PROYECTO EMPIEZA ACÁ</div><h2>¿Qué podemos<br/><span>construir juntos?</span></h2><p>Contanos qué necesitás. Te ayudamos a encontrar el camino tecnológico adecuado.</p><button className="ma-button ma-button-primary" onClick={()=>setCurrentView('support')}>Hablemos de tu proyecto <ArrowUpRight size={18}/></button></div></section>
 </div>;
}
