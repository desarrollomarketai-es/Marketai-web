import React from 'react';
import {
  ArrowRight, ArrowUpRight, BrainCircuit, Bot, Boxes, Code2, Cpu, Database,
  Globe2, Layers3, MessageSquareText, MousePointer2, Network, Play, ShieldCheck,
  Sparkles, Workflow, Zap
} from 'lucide-react';

interface HomeViewProps {
  setCurrentView: (view: string) => void;
}

const services = [
  { icon: BrainCircuit, number: '01', title: 'Inteligencia artificial', text: 'Automatización inteligente, asistentes y soluciones que convierten procesos complejos en ventajas reales.', tone: 'violet' },
  { icon: Code2, number: '02', title: 'Software a medida', text: 'Plataformas y sistemas empresariales diseñados alrededor de tu negocio, no al revés.', tone: 'blue' },
  { icon: Globe2, number: '03', title: 'E-commerce', text: 'Tiendas online profesionales preparadas para vender, crecer y conectar con tus clientes.', tone: 'cyan' },
  { icon: Workflow, number: '04', title: 'Marketing & adquisición', text: 'Estrategia, campañas y tecnología para atraer oportunidades comerciales.', tone: 'pink' },
];

const capabilities = [
  { icon: Bot, title: 'Agentes inteligentes', detail: 'Asistentes que trabajan con objetivos y contexto.' },
  { icon: Network, title: 'Automatización', detail: 'Conectamos herramientas y eliminamos tareas repetitivas.' },
  { icon: Database, title: 'Datos accionables', detail: 'Información clara para tomar mejores decisiones.' },
  { icon: ShieldCheck, title: 'Tecnología segura', detail: 'Arquitecturas pensadas para crecer con confianza.' },
];

export function HomeView({ setCurrentView }: HomeViewProps) {
  return (
    <div className="ma-home">
      <section className="ma-hero">
        <div className="ma-hero-grid" aria-hidden="true" />
        <div className="ma-glow ma-glow-one" aria-hidden="true" />
        <div className="ma-glow ma-glow-two" aria-hidden="true" />
        <div className="ma-container ma-hero-layout">
          <div className="ma-hero-copy">
            <div className="ma-eyebrow"><span className="ma-live-dot" /> TECNOLOGÍA QUE MUEVE EL FUTURO</div>
            <h1>La inteligencia del futuro.<br /><span>En movimiento hoy.</span></h1>
            <p className="ma-hero-lead">Creamos tecnología, inteligencia artificial y experiencias digitales que impulsan negocios reales.</p>
            <div className="ma-hero-actions">
              <button className="ma-button ma-button-primary" onClick={() => setCurrentView('conductores-pro')}>Explorar soluciones <ArrowUpRight size={18} /></button>
              <button className="ma-button ma-button-ghost" onClick={() => setCurrentView('register')}>Crear mi cuenta <ArrowRight size={17} /></button>
            </div>
            <div className="ma-hero-proof"><span className="ma-proof-icon"><Sparkles size={15} /></span><span>Ideas inteligentes. Tecnología útil. Resultados concretos.</span></div>
          </div>

          <div className="ma-visual-stage" aria-label="Visualización abstracta de inteligencia artificial">
            <div className="ma-orbit ma-orbit-a" />
            <div className="ma-orbit ma-orbit-b" />
            <div className="ma-orbit ma-orbit-c" />
            <img src="/assets/marketai-ai-orb.svg" alt="Núcleo visual de inteligencia artificial de MarketAI" className="ma-hero-visual-image" />
            <div className="ma-core">
              <div className="ma-core-inner"><BrainCircuit size={76} strokeWidth={1.15} /></div>
              <div className="ma-core-label">MARKET<span>AI</span></div>
            </div>
            <div className="ma-float-card ma-float-top"><span className="ma-float-icon violet"><Sparkles size={17} /></span><span><b>AI ENGINE</b><small>Intelligence layer</small></span><i className="ma-status" /></div>
            <div className="ma-float-card ma-float-right"><span className="ma-float-icon cyan"><Network size={17} /></span><span><b>CONNECTED</b><small>Systems online</small></span></div>
            <div className="ma-float-card ma-float-bottom"><span className="ma-float-icon blue"><Workflow size={17} /></span><span><b>SMART WORKFLOWS</b><small>Automate the ordinary</small></span></div>
            <div className="ma-stage-crosshair">✳</div>
          </div>
        </div>
        <div className="ma-container ma-hero-bottom">
          <span>INNOVACIÓN APLICADA</span><span className="ma-line" /><span>SOFTWARE</span><span className="ma-line" /><span>INTELIGENCIA ARTIFICIAL</span><span className="ma-line" /><span>CRECIMIENTO DIGITAL</span>
        </div>
      </section>

      <section className="ma-section ma-intro">
        <div className="ma-container ma-intro-grid">
          <div><div className="ma-kicker">NO ES SOLO TECNOLOGÍA</div><h2>Es lo que podés<br /><span>hacer con ella.</span></h2></div>
          <div className="ma-intro-text"><p>En MarketAI unimos desarrollo de software, inteligencia artificial y estrategia digital para resolver desafíos concretos. Diseñamos herramientas que simplifican el trabajo, conectan oportunidades y ayudan a crecer.</p><button className="ma-text-link" onClick={() => setCurrentView('support')}>Hablemos de tu proyecto <ArrowUpRight size={17} /></button></div>
        </div>
      </section>

      <section className="ma-section ma-services">
        <div className="ma-container">
          <div className="ma-section-heading"><div><div className="ma-kicker">QUÉ HACEMOS</div><h2>Un ecosistema de soluciones.<br /><span>Una visión inteligente.</span></h2></div><p>Tecnología pensada para resolver, conectar y acelerar.</p></div>
          <div className="ma-service-grid">
            {services.map((service) => {
              const Icon = service.icon;
              return <article className={`ma-service-card ${service.tone}`} key={service.number}>
                <div className="ma-card-top"><span>{service.number} / SOLUTION</span><span className="ma-card-arrow"><ArrowUpRight size={18} /></span></div>
                <div className="ma-service-icon"><Icon size={27} strokeWidth={1.6} /></div>
                <h3>{service.title}</h3><p>{service.text}</p>
                <div className="ma-card-decoration" />
              </article>;
            })}
          </div>
        </div>
      </section>

      <section className="ma-section ma-ai-section">
        <div className="ma-container ma-ai-panel">
          <div className="ma-ai-art">
            <img src="/assets/marketai-neural-network.svg" alt="" aria-hidden="true" className="ma-ai-art-image" />
            <div className="ma-ai-ring ring-one" /><div className="ma-ai-ring ring-two" /><div className="ma-ai-ring ring-three" />
            <div className="ma-ai-center"><Cpu size={62} strokeWidth={1.1} /></div>
            <span className="ma-ai-node node-one"><Zap size={15} /></span><span className="ma-ai-node node-two"><Boxes size={15} /></span><span className="ma-ai-node node-three"><Layers3 size={15} /></span>
          </div>
          <div className="ma-ai-content"><div className="ma-kicker">INTELIGENCIA APLICADA</div><h2>Menos tareas repetitivas.<br /><span>Más posibilidades.</span></h2><p>La IA no debería ser una promesa lejana. La integramos en herramientas, procesos y experiencias que generan valor desde el primer día.</p>
            <div className="ma-capability-list">{capabilities.map((item) => { const Icon = item.icon; return <div className="ma-capability" key={item.title}><span><Icon size={19} /></span><div><b>{item.title}</b><small>{item.detail}</small></div></div>; })}</div>
            <button className="ma-button ma-button-primary" onClick={() => setCurrentView('support')}>Diseñemos una solución <ArrowUpRight size={18} /></button>
          </div>
        </div>
      </section>

      <section className="ma-section ma-feature">
        <div className="ma-container ma-feature-grid">
          <div className="ma-feature-copy"><div className="ma-kicker">PRODUCTO DESTACADO / 001</div><div className="ma-feature-brand"><span className="ma-feature-mark">CP</span><span>CONDUCTORES <b>PRO</b></span></div><h2>Tu trabajo.<br /><span>Con otra inteligencia.</span></h2><p>Una herramienta creada para conductores de plataformas que quieren tener más control sobre sus viajes, sus números y su jornada.</p><ul><li><ShieldCheck size={17} /> Información clara para decidir</li><li><Zap size={17} /> Herramientas pensadas para el ritmo real</li><li><MousePointer2 size={17} /> Control en tus manos</li></ul><button className="ma-button ma-button-primary" onClick={() => setCurrentView('conductores-pro')}>Conocer Conductores Pro <ArrowRight size={17} /></button></div>
          <div className="ma-product-visual"><div className="ma-product-halo" /><div className="ma-phone"><div className="ma-phone-camera" /><div className="ma-phone-screen"><div className="ma-phone-head">CONDUCTORES <b>PRO</b><span>● EN LÍNEA</span></div><div className="ma-phone-map"><div className="ma-map-grid" /><svg viewBox="0 0 240 170" role="img" aria-label="Mapa ilustrativo"><path d="M-5 130 C45 120 42 70 95 85 S155 120 250 28" fill="none" stroke="#26D7C1" strokeWidth="4" strokeLinecap="round" strokeDasharray="5 8"/><path d="M40 0 L75 170 M140 0 L120 170 M0 60 L240 90" stroke="#53668F" strokeWidth="2" opacity=".4"/><circle cx="95" cy="85" r="8" fill="#8B5CF6" stroke="#fff" strokeWidth="3"/><circle cx="210" cy="48" r="8" fill="#18B6A4" stroke="#fff" strokeWidth="3"/></svg></div><div className="ma-phone-metric"><small>RESUMEN DE JORNADA</small><b>$ 48.250</b><span>Ganancia estimada</span></div><div className="ma-phone-actions"><span>OFERTAS</span><span>VIAJES</span><span>RESUMEN</span></div></div></div><div className="ma-product-orbit" /><div className="ma-product-caption"><span className="ma-live-dot" /> DISEÑADO PARA EL DÍA A DÍA</div></div>
        </div>
      </section>

      <section className="ma-section ma-growth">
        <div className="ma-container ma-growth-panel"><div><div className="ma-kicker">CRECEMOS CON TU NEGOCIO</div><h2>Nosotros te llevamos<br /><span>los clientes. Vos vendés.</span></h2><p>Combinamos estrategia, campañas y tecnología para acercar tu negocio a las personas correctas. Vos te enfocás en hacer lo que mejor sabés hacer.</p><button className="ma-button ma-button-primary" onClick={() => setCurrentView('support')}>Quiero hacer crecer mi negocio <ArrowUpRight size={18} /></button></div><div className="ma-growth-visual"><div className="ma-growth-chart"><div className="ma-chart-label">GROWTH / DIGITAL</div><div className="ma-chart-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="ma-chart-footer"><span>STRATEGY</span><span>PERFORMANCE</span><span>RESULTS</span></div></div><div className="ma-growth-orb" /></div></div>
      </section>

      <section className="ma-cta-section"><div className="ma-container ma-cta"><div className="ma-cta-spark"><Sparkles size={24} /></div><div className="ma-kicker">EL PRÓXIMO PASO EMPIEZA ACÁ</div><h2>¿Y si hacemos que<br /><span>las ideas sucedan?</span></h2><p>Contanos qué necesitás. Nosotros ponemos la tecnología en movimiento.</p><div className="ma-hero-actions"><button className="ma-button ma-button-primary" onClick={() => setCurrentView('support')}>Hablemos de tu proyecto <ArrowUpRight size={18} /></button><button className="ma-button ma-button-ghost" onClick={() => setCurrentView('register')}>Crear una cuenta <ArrowRight size={17} /></button></div></div></section>
    </div>
  );
}
