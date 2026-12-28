import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowRight, ArrowUpRight, Check, CircleHelp, Sparkles } from 'lucide-react';

interface Props { view: string; setCurrentView: (view:string)=>void; }
type Solution = {
  eyebrow:string; title:string; lead:string; image:string; detailImage:string; tag:string;
  problem:string; approach:string; points:string[]; benefits:string[]; steps:string[];
  faqs:{q:string;a:string}[]; brands?:string[];
};
const content: Record<string, Solution> = {
 'solution-ai': {
  eyebrow:'INTELIGENCIA ARTIFICIAL',title:'La inteligencia que transforma tu forma de trabajar.',
  lead:'Diseñamos soluciones de inteligencia artificial para que tu empresa pueda automatizar tareas, asistir a sus equipos y aprovechar mejor su información.',
  image:'/assets/marketai-ai-intelligence.svg',detailImage:'/assets/marketai-digital-network.svg',tag:'AI SYSTEMS / 01',
  problem:'La información dispersa, las consultas repetitivas y los procesos manuales consumen tiempo que tu equipo podría dedicar a tareas de mayor valor.',
  approach:'Analizamos cómo trabaja tu organización y proponemos una solución de IA conectada a objetivos concretos. No incorporamos tecnología por moda: definimos dónde aporta valor y cómo medir su utilidad.',
  points:['Asistentes inteligentes para consultas y tareas específicas','Agentes de IA orientados a procesos de negocio','Automatización de flujos con intervención humana cuando corresponde','Integración con aplicaciones, datos y herramientas existentes','Diseño de instrucciones, permisos y límites de uso'],
  benefits:['Menos tareas repetitivas para los equipos','Respuestas y procesos más consistentes','Información más accesible para decidir','Una implementación ajustada a la operación real'],
  steps:['Relevamiento: entendemos el proceso, sus usuarios y sus límites.','Diseño: definimos el agente, sus fuentes, permisos e integraciones.','Implementación: construimos, probamos y ajustamos con casos reales.','Evolución: documentamos y mejoramos según el uso.'],
  faqs:[{q:'¿La IA puede conectarse con mis sistemas?',a:'Se evalúa según las herramientas, sus APIs, permisos y condiciones técnicas. Definimos las integraciones posibles durante el relevamiento.'},{q:'¿Puedo empezar con un solo proceso?',a:'Sí. Se puede delimitar un primer caso de uso y ampliar la solución por etapas.'},{q:'¿La IA toma decisiones sin supervisión?',a:'El nivel de autonomía se define según el riesgo del proceso. Podemos incluir validaciones y aprobación humana.'}]
 },
 'solution-software': {
  eyebrow:'DESARROLLO DE SOFTWARE',title:'Software creado alrededor de tu negocio.',
  lead:'Creamos plataformas web, sistemas de gestión y aplicaciones a medida para ordenar operaciones, conectar equipos y acompañar el crecimiento.',
  image:'/assets/marketai-software-platform.svg',detailImage:'/assets/marketai-software-platform.svg',tag:'CUSTOM SOFTWARE / 02',
  problem:'Cuando las herramientas no se comunican o el negocio depende de planillas y tareas manuales, cuesta mantener el control y crecer sin fricción.',
  approach:'Diseñamos el sistema a partir de los procesos y roles de tu empresa. Definimos módulos, permisos, datos e integraciones antes de construir.',
  points:['Sistemas de gestión y paneles administrativos','Plataformas web y portales privados de clientes','Aplicaciones y herramientas internas','Integraciones entre servicios y bases de datos','Roles, permisos, reportes y trazabilidad'],
  benefits:['Procesos centralizados en una herramienta','Información ordenada y disponible para cada rol','Menos duplicación de tareas y datos','Una plataforma que puede evolucionar por módulos'],
  steps:['Descubrimiento: procesos, usuarios y objetivos.','Arquitectura: módulos, flujos, datos y permisos.','Construcción: desarrollo iterativo con revisiones.','Validación: pruebas, documentación y preparación de entrega.'],
  faqs:[{q:'¿Desarrollan sistemas desde cero?',a:'Sí. El alcance se define a partir de los procesos y requisitos del proyecto.'},{q:'¿Pueden integrar herramientas que ya usamos?',a:'Cuando las plataformas ofrecen APIs o mecanismos de integración adecuados, evaluamos y diseñamos esa conexión.'},{q:'¿El sistema puede crecer con mi empresa?',a:'La arquitectura y el alcance se plantean para permitir evolución y nuevas etapas.'}]
 },
 'solution-automation': {
  eyebrow:'AUTOMATIZACIÓN',title:'Conectá procesos. Recuperá tiempo.',
  lead:'Unimos herramientas, datos y tareas para reducir trabajo manual, evitar pasos repetidos y dar continuidad a los procesos de tu empresa.',
  image:'/assets/marketai-digital-network.svg',detailImage:'/assets/marketai-digital-network.svg',tag:'CONNECTED WORKFLOWS / 03',
  problem:'Copiar información entre sistemas, perseguir aprobaciones y repetir tareas simples genera demoras y errores evitables.',
  approach:'Mapeamos el recorrido de la información, detectamos cuellos de botella y conectamos los pasos que puedan automatizarse de forma confiable.',
  points:['Automatización de tareas administrativas repetitivas','Integración de aplicaciones y servicios compatibles','Notificaciones, alertas y asignación de tareas','Flujos de aprobación y validación','Registro de eventos y seguimiento de procesos'],
  benefits:['Menos carga operativa manual','Mayor continuidad entre herramientas','Procesos más fáciles de seguir','Menos errores por transcripción repetida'],
  steps:['Mapa del proceso actual y sus excepciones.','Diseño del flujo, reglas y responsables.','Configuración e integración de herramientas.','Pruebas, documentación y ajustes.'],
  faqs:[{q:'¿Se puede automatizar cualquier proceso?',a:'No todos. Primero evaluamos estabilidad, reglas, excepciones, herramientas y riesgos.'},{q:'¿Necesito cambiar mis sistemas actuales?',a:'No necesariamente. Si permiten integraciones adecuadas, podemos trabajar sobre las herramientas existentes.'},{q:'¿Qué pasa si una automatización falla?',a:'El diseño contempla registros y manejo de errores según el sistema y el alcance acordado.'}]
 },
 'solution-ecommerce': {
  eyebrow:'COMERCIO ELECTRÓNICO',title:'Tu negocio, listo para vender online.',
  lead:'Creamos y configuramos tiendas online profesionales sobre las plataformas que tus clientes ya conocen: Shopify, Tiendanube y WooCommerce.',
  image:'/assets/marketai-ecommerce-studio.svg',detailImage:'/assets/marketai-mobile-products.svg',tag:'E-COMMERCE / 04',
  problem:'Vender por redes o mensajes puede volverse difícil de administrar: catálogo disperso, pedidos manuales y una experiencia de compra poco clara.',
  approach:'Te ayudamos a elegir la plataforma adecuada, diseñamos la tienda y organizamos el recorrido de compra para que tus clientes puedan encontrar productos y completar pedidos.',
  points:['Tiendas online con Shopify','Tiendas online con Tiendanube','Tiendas WooCommerce sobre WordPress','Diseño visual, categorías y fichas de producto','Configuración de medios de pago y opciones de envío disponibles','Integraciones y herramientas comerciales según la plataforma','Preparación y revisión del recorrido de compra'],
  benefits:['Un catálogo online organizado y disponible','Una experiencia de compra coherente con tu marca','Pedidos centralizados en la plataforma elegida','Una base preparada para ampliar el canal digital'],
  steps:['Plataforma: comparamos necesidades, presupuesto operativo y funciones.','Estructura: definimos diseño, categorías y catálogo.','Configuración: pagos, envíos, dominio e integraciones disponibles.','Lanzamiento: revisamos navegación y proceso de compra antes de publicar.'],
  brands:['Shopify','Tiendanube','WooCommerce'],
  faqs:[{q:'¿Trabajan con Shopify?',a:'Sí. Diseñamos y configuramos tiendas sobre Shopify según el alcance del proyecto.'},{q:'¿También hacen tiendas con Tiendanube?',a:'Sí. Tiendanube es una de las plataformas contempladas para proyectos de comercio electrónico.'},{q:'¿Pueden crear una tienda WooCommerce?',a:'Sí. Trabajamos con WooCommerce sobre WordPress y definimos las extensiones e integraciones necesarias.'},{q:'¿Cuál plataforma me conviene?',a:'Depende del catálogo, operación, integraciones, presupuesto y autonomía que necesites. Te ayudamos a comparar antes de elegir.'}]
 },
 'solution-agency': {
  eyebrow:'AGENCIA DIGITAL · META ADS',title:'Nosotros te llevamos los clientes. Ustedes solo venden.',
  lead:'Planificamos y gestionamos campañas digitales para conectar tu negocio con personas interesadas en tus productos y servicios.',
  image:'/assets/marketai-marketing-performance.svg',detailImage:'/assets/marketai-software-platform.svg',tag:'GROWTH & PERFORMANCE / 05',
  problem:'Publicar sin estrategia o invertir en anuncios sin seguimiento dificulta saber qué funciona, dónde se pierde presupuesto y qué oportunidades llegan.',
  approach:'Trabajamos sobre objetivos comerciales, campañas de Facebook e Instagram, piezas creativas y seguimiento de resultados. La estrategia se adapta a tu negocio y al material disponible.',
  points:['Planificación de campañas en Meta Ads','Publicidad en Facebook e Instagram','Definición de objetivos y públicos','Diseño y revisión de piezas publicitarias','Seguimiento de campañas y métricas disponibles','Panel de seguimiento para clientes','Preparación de materiales y piezas publicitarias para campañas'],
  benefits:['Una estrategia de anuncios alineada al negocio','Seguimiento ordenado de campañas y materiales','Mayor claridad sobre el rendimiento publicitario','Vos podés concentrarte en atender y vender'],
  steps:['Diagnóstico: conocemos tu negocio, oferta y público.','Estrategia: definimos objetivos, campañas y materiales.','Activación: preparamos anuncios y revisamos su publicación.','Seguimiento: analizamos métricas disponibles y proponemos mejoras.'],
  faqs:[{q:'¿Qué plataformas publicitarias trabajan?',a:'La oferta contempla campañas de Meta Ads para Facebook e Instagram.'},{q:'¿Tengo que aportar fotos y videos?',a:'Podés compartir materiales de tu negocio para preparar campañas. Las funciones de carga, revisión y aprobación dentro del portal de clientes se habilitarán cuando el módulo esté implementado. El alcance de producción se acuerda para cada servicio.'},{q:'¿Voy a poder ver los resultados?',a:'El servicio contempla seguimiento de métricas. El panel de clientes y las funciones de gestión de materiales están en preparación; la disponibilidad de datos dependerá de la conexión y los permisos de las cuentas publicitarias.'},{q:'¿Garantizan una cantidad de ventas?',a:'No prometemos resultados fijos. El rendimiento depende de la oferta, mercado, inversión, materiales y otros factores.'}]
 },
 'solution-consulting': {
  eyebrow:'CONSULTORÍA Y ACOMPAÑAMIENTO',title:'Una mejor decisión empieza con una buena estrategia.',
  lead:'Te ayudamos a identificar oportunidades, ordenar prioridades y elegir tecnología con sentido para tu negocio.',
  image:'/assets/marketai-digital-network.svg',detailImage:'/assets/marketai-software-platform.svg',tag:'DIGITAL STRATEGY / 06',
  problem:'Elegir herramientas o iniciar proyectos sin un diagnóstico puede generar costos, retrabajo y soluciones que no responden al problema real.',
  approach:'Escuchamos tus objetivos, analizamos el contexto y te ayudamos a convertir necesidades en decisiones y un plan de acción claro.',
  points:['Diagnóstico de procesos y necesidades','Evaluación de plataformas y herramientas','Priorización de oportunidades digitales','Planificación de proyectos tecnológicos','Acompañamiento en decisiones e implementación'],
  benefits:['Prioridades más claras','Mejor criterio para elegir tecnología','Alcance y próximos pasos definidos','Acompañamiento durante el proceso'],
  steps:['Conversación inicial y contexto.','Relevamiento y evaluación de alternativas.','Propuesta de prioridades y alcance.','Acompañamiento según lo acordado.'],
  faqs:[{q:'¿La consultoría es solo para empresas grandes?',a:'No. El alcance se adapta al tamaño, etapa y necesidades del negocio.'},{q:'¿Puedo consultar antes de contratar un desarrollo?',a:'Sí. La consultoría puede ayudar a definir qué conviene construir y por dónde empezar.'},{q:'¿Entregan un plan de trabajo?',a:'El entregable se define según el alcance acordado al inicio.'}]
 },
 'solution-cleaner': {
  eyebrow:'PRODUCTOS MARKETAI',title:'MarketAI Cleaner. Un nuevo producto de nuestro ecosistema.',
  lead:'MarketAI Cleaner forma parte de la línea de aplicaciones Android de MarketAI. Estamos preparando su presentación comercial y la información oficial de disponibilidad.',
  image:'/assets/marketai-mobile-products.svg',detailImage:'/assets/marketai-mobile-products.svg',tag:'ANDROID PRODUCT / 07',
  problem:'Cada producto MarketAI nace para responder a una necesidad concreta con una experiencia simple y cuidada.',
  approach:'Estamos preparando los detalles oficiales de MarketAI Cleaner. Preferimos compartir funciones y requisitos confirmados cuando su ficha de producto esté validada.',
  points:['Aplicación de la línea Android MarketAI','Ficha técnica y funciones oficiales en preparación','Información de disponibilidad y contratación por canales comerciales'],
  benefits:['Un ecosistema de productos MarketAI','Información oficial antes de contratar','Soporte y novedades centralizados en MarketAI'],
  steps:['Presentación del producto y sus funciones confirmadas.','Publicación de requisitos y disponibilidad.','Acceso a contratación y soporte cuando esté habilitado.'],
  faqs:[{q:'¿Ya está disponible para descargar?',a:'La disponibilidad oficial todavía no está publicada. Consultanos para recibir novedades.'},{q:'¿Dónde voy a ver sus funciones y requisitos?',a:'Los publicaremos en esta página cuando la ficha técnica esté confirmada.'}]
 },
 'solution-products': {
  eyebrow:'ECOSISTEMA MARKETAI',title:'Productos digitales creados para resolver necesidades reales.',
  lead:'Desarrollamos aplicaciones y herramientas propias para acercar tecnología útil a personas y empresas.',
  image:'/assets/marketai-software-platform.svg',detailImage:'/assets/marketai-digital-network.svg',tag:'PRODUCT ECOSYSTEM / 08',
  problem:'La tecnología es más valiosa cuando responde a una necesidad concreta y puede evolucionar con quienes la utilizan.',
  approach:'Creamos productos digitales propios, con una experiencia enfocada y una evolución guiada por necesidades reales.',
  points:['Conductores Pro para conductores de plataformas','MarketAI Cleaner, producto Android en preparación','Nuevas aplicaciones y herramientas digitales','Información, licencias y soporte desde el ecosistema MarketAI'],
  benefits:['Productos con identidad y soporte centralizados','Experiencias enfocadas en problemas concretos','Evolución continua del ecosistema'],
  steps:['Identificamos una necesidad concreta.','Diseñamos y desarrollamos el producto.','Validamos la experiencia y preparamos su distribución.','Acompañamos su evolución.'],
  faqs:[{q:'¿Dónde veo los productos disponibles?',a:'Cada producto cuenta con su propia ficha en MarketAI. La disponibilidad se informa en cada una.'},{q:'¿Los productos tienen soporte?',a:'Los productos comercializados cuentan con canales de soporte definidos según sus condiciones.'}]
 },
 'solution-company': {
  eyebrow:'SOBRE MARKETAI',title:'Tecnología aplicada a desafíos reales.',
  lead:'MarketAI combina desarrollo de software, inteligencia artificial y estrategia digital para crear productos y soluciones que ayudan a personas y empresas a avanzar.',
  image:'/assets/marketai-digital-network.svg',detailImage:'/assets/marketai-digital-network.svg',tag:'INTELLIGENCE IN MOTION',
  problem:'Los desafíos digitales rara vez se resuelven con una herramienta aislada: requieren entender el negocio, conectar capacidades y acompañar la implementación.',
  approach:'Integramos productos propios, desarrollo a medida, comercio electrónico y servicios de marketing dentro de una propuesta tecnológica amplia.',
  points:['Aplicaciones y productos digitales','Inteligencia artificial y automatización','Software y plataformas a medida','Comercio electrónico y soluciones de venta','Publicidad digital y adquisición de clientes','Consultoría y soporte'],
  benefits:['Un punto de contacto para distintas necesidades digitales','Soluciones elegidas según objetivos concretos','Continuidad entre estrategia, desarrollo y operación'],
  steps:['Escuchamos y entendemos el desafío.','Definimos la solución y el alcance.','Construimos, configuramos o implementamos.','Acompañamos el siguiente paso.'],
  faqs:[{q:'¿MarketAI vende productos y también servicios?',a:'Sí. La propuesta combina productos digitales propios y servicios tecnológicos/comerciales.'},{q:'¿Trabajan con proyectos a medida?',a:'Sí. Evaluamos necesidades y definimos un alcance específico para cada proyecto.'}]
 }
};
const localizedContent: Record<string, Record<string, Partial<Solution>>> = {
 en: {
  'solution-ecommerce': {
   eyebrow:'E-COMMERCE', title:'Your business, ready to sell online.',
   lead:'We build and configure professional online stores on platforms your customers already know: Shopify, Tiendanube and WooCommerce.',
   problem:'Selling through social media or messages can become difficult to manage: scattered catalogs, manual orders and an unclear buying experience.',
   approach:'We help you choose the right platform, design your store and organize the buying journey so customers can find products and place orders.',
   points:['Online stores with Shopify','Online stores with Tiendanube','WooCommerce stores on WordPress','Visual design, categories and product pages','Available payment methods and shipping options','Platform-based integrations and commerce tools','Preparation and review of the checkout journey'],
   benefits:['An organized online catalog, available around the clock','A shopping experience consistent with your brand','Orders centralized on your chosen platform','A foundation to grow your digital sales channel'],
   steps:['Platform: compare needs, operating budget and features.','Structure: define design, categories and catalog.','Setup: configure available payments, shipping, domain and integrations.','Launch: review navigation and checkout before publishing.'],
   faqs:[
    {q:'Do you work with Shopify?',a:'Yes. We design and configure Shopify stores according to each project scope.'},
    {q:'Do you also build Tiendanube stores?',a:'Yes. Tiendanube is one of the platforms available for e-commerce projects.'},
    {q:'Can you build a WooCommerce store?',a:'Yes. We work with WooCommerce on WordPress and define the required extensions and integrations.'},
    {q:'Which platform is right for my business?',a:'It depends on your catalog, operations, integrations, budget and desired level of independence. We help you compare options before choosing.'}
   ]
  },
  'solution-agency': {
   eyebrow:'DIGITAL AGENCY · META ADS', title:'We bring you the customers. You focus on selling.',
   lead:'We plan and manage digital campaigns to connect your business with people interested in your products and services.',
   problem:'Posting without a strategy or running ads without tracking makes it difficult to understand what works, where budget is spent and which opportunities arrive.',
   approach:'We work around business goals, Facebook and Instagram campaigns, creative assets and performance tracking. The strategy adapts to your business and available materials.',
   points:['Meta Ads campaign planning','Advertising on Facebook and Instagram','Audience and campaign objective definition','Ad creative design and review','Campaign monitoring and available metrics','Client campaign reporting','Preparation of campaign materials and ad assets'],
   benefits:['An advertising strategy aligned with your business','Organized campaign and asset tracking','Clearer insight into advertising performance','You can focus on serving customers and selling'],
   steps:['Discovery: understand your business, offer and audience.','Strategy: define goals, campaigns and materials.','Activation: prepare ads and review their publication.','Monitoring: analyze available metrics and suggest improvements.'],
   faqs:[
    {q:'Which advertising platforms do you work with?',a:'Our current offer includes Meta Ads campaigns for Facebook and Instagram.'},
    {q:'Do I need to provide photos and videos?',a:'You can share business materials for campaign preparation. Upload, review and approval features inside the client portal will be enabled once that module is implemented. Production scope is agreed for each service.'},
    {q:'Will I be able to see the results?',a:'The service includes performance monitoring. The client dashboard and asset-management features are still in preparation; data availability depends on connection and permissions for the advertising accounts.'},
    {q:'Do you guarantee a specific number of sales?',a:'We do not promise fixed results. Performance depends on the offer, market, budget, materials and other factors.'}
   ]
  }
 },
 pt: {
  'solution-ecommerce': {
   eyebrow:'COMÉRCIO ELETRÔNICO', title:'Seu negócio pronto para vender online.',
   lead:'Criamos e configuramos lojas virtuais profissionais nas plataformas que seus clientes já conhecem: Shopify, Tiendanube e WooCommerce.',
   problem:'Vender pelas redes sociais ou mensagens pode ser difícil de administrar: catálogo disperso, pedidos manuais e uma experiência de compra pouco clara.',
   approach:'Ajudamos você a escolher a plataforma adequada, desenhamos a loja e organizamos a jornada de compra para que seus clientes encontrem produtos e façam pedidos.',
   points:['Lojas virtuais com Shopify','Lojas virtuais com Tiendanube','Lojas WooCommerce no WordPress','Design visual, categorias e páginas de produtos','Meios de pagamento e opções de envio disponíveis','Integrações e ferramentas comerciais conforme a plataforma','Preparação e revisão da jornada de compra'],
   benefits:['Catálogo online organizado e disponível','Experiência de compra coerente com sua marca','Pedidos centralizados na plataforma escolhida','Base preparada para ampliar o canal digital'],
   steps:['Plataforma: comparamos necessidades, orçamento operacional e recursos.','Estrutura: definimos design, categorias e catálogo.','Configuração: pagamentos, envios, domínio e integrações disponíveis.','Lançamento: revisamos navegação e processo de compra antes de publicar.'],
   faqs:[
    {q:'Vocês trabalham com Shopify?',a:'Sim. Criamos e configuramos lojas Shopify conforme o escopo de cada projeto.'},
    {q:'Também fazem lojas com Tiendanube?',a:'Sim. Tiendanube é uma das plataformas consideradas para projetos de comércio eletrônico.'},
    {q:'Podem criar uma loja WooCommerce?',a:'Sim. Trabalhamos com WooCommerce no WordPress e definimos as extensões e integrações necessárias.'},
    {q:'Qual plataforma é melhor para mim?',a:'Depende do catálogo, operação, integrações, orçamento e autonomia desejada. Ajudamos a comparar antes da escolha.'}
   ]
  },
  'solution-agency': {
   eyebrow:'AGÊNCIA DIGITAL · META ADS', title:'Nós levamos os clientes. Você só precisa vender.',
   lead:'Planejamos e gerenciamos campanhas digitais para conectar seu negócio a pessoas interessadas em seus produtos e serviços.',
   problem:'Publicar sem estratégia ou investir em anúncios sem acompanhamento dificulta entender o que funciona, onde o orçamento é gasto e quais oportunidades chegam.',
   approach:'Trabalhamos com objetivos comerciais, campanhas no Facebook e Instagram, peças criativas e acompanhamento de resultados. A estratégia se adapta ao seu negócio e aos materiais disponíveis.',
   points:['Planejamento de campanhas Meta Ads','Publicidade no Facebook e Instagram','Definição de objetivos e públicos','Criação e revisão de peças publicitárias','Acompanhamento de campanhas e métricas disponíveis','Painel de acompanhamento para clientes','Preparação de materiais e peças para campanhas'],
   benefits:['Estratégia de anúncios alinhada ao negócio','Acompanhamento organizado de campanhas e materiais','Mais clareza sobre o desempenho da publicidade','Você pode se concentrar em atender e vender'],
   steps:['Diagnóstico: conhecemos seu negócio, oferta e público.','Estratégia: definimos objetivos, campanhas e materiais.','Ativação: preparamos anúncios e revisamos sua publicação.','Acompanhamento: analisamos métricas disponíveis e sugerimos melhorias.'],
   faqs:[
    {q:'Quais plataformas de publicidade vocês utilizam?',a:'A oferta contempla campanhas Meta Ads para Facebook e Instagram.'},
    {q:'Preciso fornecer fotos e vídeos?',a:'Você pode compartilhar materiais do seu negócio para preparar campanhas. As funções de envio, revisão e aprovação dentro do portal serão habilitadas quando o módulo estiver implementado. O escopo de produção é combinado para cada serviço.'},
    {q:'Vou conseguir ver os resultados?',a:'O serviço contempla o acompanhamento de métricas. O painel de clientes e a gestão de materiais ainda estão em preparação; a disponibilidade dos dados depende da conexão e das permissões das contas de anúncios.'},
    {q:'Vocês garantem uma quantidade de vendas?',a:'Não prometemos resultados fixos. O desempenho depende da oferta, mercado, investimento, materiais e outros fatores.'}
   ]
  }
 }
};
const fallback = content['solution-ai'];
export function SolutionView({view,setCurrentView}:Props) {
 const { t, language } = useLanguage();
 const baseData=content[view]||fallback;
 const data={...baseData,...(localizedContent[language]?.[view]||{})};
 const isEcommerce=view==='solution-ecommerce';
 return <div className="ma-solution-page">
  <section className="ma-solution-hero">
   <div className="ma-solution-image" style={{backgroundImage:`linear-gradient(90deg,#070b16 0%,rgba(7,11,22,.94) 32%,rgba(7,11,22,.48) 100%),url(${data.image})`}}/>
   <div className="ma-solution-orb"/>
   <div className="ma-solution-hero-inner"><div className="ma-kicker"><span className="ma-live-dot"/>{data.eyebrow}</div><div className="ma-solution-code">{data.tag}</div><h1>{data.title}</h1><p>{data.lead}</p><div className="ma-solution-actions"><button className="ma-button ma-button-primary" onClick={()=>setCurrentView('support')}>{t('solutionPage.consult')} <ArrowUpRight size={17}/></button><button className="ma-button ma-button-ghost" onClick={()=>setCurrentView(view==='solution-products'?'conductores-pro':'home')}> {view==='solution-products' ? t('solutionPage.products') : t('solutionPage.explore')} <ArrowRight size={16}/></button></div></div>
   <div className="ma-solution-image-caption">{t('solutionPage.caption')}</div>
  </section>
  {isEcommerce&&<section className="ma-platform-strip"><div className="ma-platform-inner"><span>{t('solutionPage.brandLine')}</span>{data.brands?.map((brand)=><b key={brand}>{brand}</b>)}</div></section>}
  <section className="ma-solution-section ma-solution-context"><div className="ma-solution-heading"><div className="ma-kicker">{t('solutionPage.eyebrowProblem')}</div><h2>{t('solutionPage.problemTitle')} <span>{t('solutionPage.problemAccent')}</span></h2><p>{data.problem}</p></div><div className="ma-solution-context-visual" style={{backgroundImage:`linear-gradient(0deg,rgba(7,11,22,.7),rgba(7,11,22,.12)),url(${data.detailImage})`}}><span><Sparkles size={15}/> MARKETAI / SOLUTIONS</span></div></section>
  <section className="ma-solution-section ma-solution-includes"><div className="ma-solution-heading"><div className="ma-kicker">{t('solutionPage.includes')}</div><h2>{t('solutionPage.includesTitle')} <span>{t('solutionPage.includesAccent')}</span></h2><p>{data.approach}</p></div><div className="ma-solution-feature-grid">{data.points.map((point,i)=><article className="ma-solution-feature" key={point}><span>0{i+1}</span><Check size={18}/><h3>{point}</h3><p>El alcance se define y valida según las necesidades y condiciones de tu proyecto.</p></article>)}</div></section>
  <section className="ma-solution-benefits"><div><div className="ma-kicker">{t('solutionPage.value')}</div><h2>{t('solutionPage.valueTitle')}<br/><span>{t('solutionPage.valueAccent')}</span></h2></div><div className="ma-benefit-list">{data.benefits.map((benefit,i)=><div key={benefit}><span><Check size={16}/></span><p>{benefit}</p></div>)}</div></section>
  <section className="ma-solution-process"><div><div className="ma-kicker">{t('solutionPage.process')}</div><h2>{t('solutionPage.processTitle')} <span>{t('solutionPage.processAccent')}</span></h2></div><div className="ma-process-list">{data.steps.map((step,i)=><div key={step}><b>0{i+1}</b><span>{step}</span><ArrowUpRight size={17}/></div>)}</div></section>
  <section className="ma-solution-faq"><div className="ma-kicker"><CircleHelp size={15}/> {t('solutionPage.faq')}</div><h2>{t('solutionPage.faqTitle')} <span>{t('solutionPage.faqAccent')}</span></h2><div className="ma-faq-list">{data.faqs.map((faq)=><details key={faq.q}><summary>{faq.q}<ArrowUpRight size={16}/></summary><p>{faq.a}</p></details>)}</div></section>
  <section className="ma-solution-cta"><div className="ma-kicker">{t('solutionPage.next')}</div><h2>{t('solutionPage.nextTitle')}<br/><span>{t('solutionPage.nextAccent')}</span></h2><p>{t('solutionPage.nextText')}</p><button className="ma-button ma-button-primary" onClick={()=>setCurrentView('support')}>{t('solutionPage.consult')} <ArrowUpRight size={17}/></button></section>
 </div>;
}
