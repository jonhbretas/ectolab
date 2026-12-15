
import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

/**
 * @fileoverview Página "Paracirurgia".
 */

// ============================================================
// 1. DADOS ESTÁTICOS DA PÁGINA (Altere os textos por aqui)
// ============================================================

const PROTOCOLO_PASSOS = [
  { n: "01", t: "A Solicitação", d: "O assistido preenche o formulário detalhando sua necessidade. O prazo limite é toda sexta-feira às 12h30." },
  { n: "02", t: "O Preparo", d: "Instruções específicas de dieta leve, repouso e mentalização para criar o acoplamento energético necessário." },
  { n: "03", t: "A Dinâmica", d: "Atividade grupal de 2 horas em espaço otimizado por voluntários ectoplastas e amparadores técnicos." },
  { n: "04", t: "O Sistema", d: "Após o atendimento, o assistido envia suas percepções para o sistema da DIP, fundamentais para o registro da pesquisa." }
];

const EQUIPE_FUNCOES = [
  { t: "Doadores de energia", d: "Homens ou mulheres que doam energias de forma voluntária – presencialmente ou à distância. Quando fisicamente presentes, sentam-se ao redor da elipse de energizadores." },
  { t: "Acopladores", d: "Consciências intrafísicas capazes de realizar acoplamento energético com consciências projetadas ou extrafísicas enfermas para entendimento, defesa energética e remissão de doenças." },
  { t: "Energizadores", d: "Voluntários com maior disponibilidade interassistencial que trabalham ombro a ombro com a equipe extrafísica, visando promover intervenção ectoplásmica e reequilíbrio holossomático." },
  { t: "Epicon", d: "Epicentro Consciencial. Consciência chave das operações interdimensionais, fulcro de lucidez. Responsável pela manutenção do campo bioenergético e líder nos debates de parapercepções." },
  { t: "Equipe de suporte", d: "Asseguram o acolhimento, organização e integridade. Abrangem: observador parapsíquico, cronometrista (indica acoplamentos), monitores, recepcionistas e coordenador." },
  { t: "Pesquisadores", d: "Equipe técnico-científica voluntária empenhada na observação, registro e análise dos fatos e parafatos visando construção de pesquisa científica e novas tecnologias assistenciais." }
];

const FAQ_ITENS = [
  { q: "A Paracirurgia substitui o tratamento médico?", a: "Não. É uma técnica complementar. Recomendamos enfaticamente que o assistido nunca interrompa tratamentos médicos convencionais." },
  { q: "Existe algum custo?", a: "Não. Todas as atividades assistenciais da Ectolab são gratuitas, realizadas por voluntários." },
  { q: "Posso solicitar para outra pessoa?", a: "Sim, é possível solicitar para terceiros (familiares, amigos) e até para animais de estimação, desde que haja um responsável pelo preparo do ambiente." },
  { q: "Como saberei se fui atendido?", a: "O atendimento ocorre no fim de semana. O 'feedback' é a sua própria percepção e a melhora dos sintomas, que deve ser registrada no relatório." }
];

// ============================================================
// 2. COMPONENTES VISUAIS (Interface do Usuário)
// ============================================================

import './paracirurgia.css';

const scenes = [
  [14, 'A dinâmica', 'Voluntários reunidos em círculo em torno de um acoplador'],
  [29, 'A distância', 'Globo terrestre com conexões luminosas entre regiões'],
  [41, 'O atendimento', 'Representação da pessoa em repouso durante a assistência']
];

function HeroParacirurgia() {
  const [index, select] = useState(0);
  const [motion, setMotion] = useState(() =>
    !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
  const [open, setOpen] = useState(false);
  const dialog = React.useRef(null);
  const stage = React.useRef(null);
  const video = React.useRef(null);
  const [time, , description] = scenes[index];

  React.useEffect(() => {
    const clip = video.current;
    if (!motion || open) {
      clip.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        clip.play().catch(error => {
          if (error.name !== 'AbortError') setMotion(false);
        });
      } else clip.pause();
    });
    observer.observe(clip);
    return () => observer.disconnect();
  }, [motion, index, open]);

  function tilt(event) {
    if (!motion || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    stage.current.style.setProperty('--ry', ((event.clientX-box.left)/box.width-.5)*12+'deg');
    stage.current.style.setProperty('--rx', (.5-(event.clientY-box.top)/box.height)*12+'deg');
  }

  return (
    <section className="dip" onPointerMove={tilt} onPointerLeave={() => stage.current.removeAttribute('style')}>
      <div className="wrap">
        <div className="dip-body">
          <div className="dip-copy">
            <div className="dip-label">Assistência a distância</div>
            <h1>Paracirurgia</h1>
            <p>Na visão da Ectolab, a paracirurgia é uma prática de assistência energética que utiliza o ectoplasma. A equipe se reúne enquanto você permanece em repouso em casa.</p>
            <div className="dip-actions">
              <a className="btn btn-orange" href="https://sistema.ectolab.org/pedido-paracirurgia" target="_blank" rel="noreferrer">Solicitar paracirurgia ↗</a>
              <button onClick={() => { setOpen(true); dialog.current.showModal(); }}>
                <span aria-hidden="true">▶</span> Assistir ao vídeo
              </button>
            </div>
          </div>
          <div className="dip-stage" ref={stage} data-motion={motion && !open}>
            <div className="dip-depth">
              <video key={time} ref={video} muted playsInline loop preload="none"
                poster={`/paracirurgia/${time}.webp`} src={`/paracirurgia/${time}.mp4`}
                aria-label={description} onError={() => setMotion(false)} />
              <div className="dip-orbit" aria-hidden="true"><i /></div>
            </div>
          </div>
        </div>
        <div className="dip-controls" role="group" aria-label="Cenas ilustrativas">
          {scenes.map(([id, label], i) =>
            <button key={id} aria-pressed={index === i} onClick={() => select(i)}><b>0{i+1}</b>{label}</button>
          )}
          <button className="dip-toggle" aria-label={motion ? 'Pausar animação' : 'Reproduzir animação'} onClick={() => setMotion(!motion)}>{motion ? 'Ⅱ' : '▶'}</button>
        </div>
      </div>
      <dialog ref={dialog} aria-label="Vídeo sobre paracirurgia" onClose={() => setOpen(false)}>
        <div><a href="https://www.youtube.com/watch?v=7DmLydqoius" target="_blank" rel="noreferrer">Abrir no YouTube ↗</a>
          <button onClick={() => dialog.current.close()}>Fechar ×</button></div>
        {open && <iframe title="Paracirurgia" src="https://www.youtube-nocookie.com/embed/7DmLydqoius?autoplay=1" allow="autoplay; fullscreen; encrypted-media" allowFullScreen />}
      </dialog>
    </section>
  );
}

function CitacaoVerbete() {
  return (
    <div className="wrap">
      <blockquote style={{ 
        margin: '0', 
        padding: '32px', 
        background: 'var(--white)', 
        borderLeft: '4px solid var(--orange)',
        borderRadius: '0 var(--r-md) var(--r-md) 0',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
      }}>
        <p className="serif" style={{ fontSize: '20px', color: 'var(--ink)', marginBottom: '12px', lineHeight: '1.4' }}>
          "A predisposição íntima a interassistência paracirurgica denota maturidade afetiva, 
          magnanimidade e superação dos traços fracos da consciência minipeça do 
          maximecanismo interassistencial."
        </p>
        <cite className="specimen" style={{ fontStyle: 'normal', color: 'var(--ink-3)' }}>
          — Verbete Paracirurgia, p. 51
        </cite>
      </blockquote>
    </div>
  );
}

function EntendaSeccao() {
  return (
    <section className="section" id="entenda" style={{ background: 'var(--paper-2)' }}>
      <div className="wrap">
        <div className="grid g2 gap-48 center">
          <div>
            <div className="eyebrow"><span className="dot"></span>O PROCESSO</div>
            <h2 className="h1" style={{ marginTop: 16 }}>Etapas do atendimento</h2>
            <p className="lede" style={{ marginTop: 20 }}>
              O atendimento é gratuito e não substitui o tratamento médico.
              <a className="link-arrow" href="#como-participar">Como participar da DIP ↓</a>
            </p>
          </div>
          <div className="grid g2 gap-24">
            {PROTOCOLO_PASSOS.map(p => (
              <div key={p.n} className="card" style={{ padding: '24px' }}>
                <span className="mono" style={{ color: 'var(--orange)', fontWeight: 600 }}>/{p.n}</span>
                <h3 className="h4" style={{ margin: '12px 0 8px' }}>{p.t}</h3>
                <p style={{ fontSize: '14px', lineHeight: '1.5', color: 'var(--ink-3)' }}>{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ComoFunciona() {
  return (
    <section className="section bg-white" id="como-funciona" style={{ background: 'var(--white)' }}>
      <div className="wrap">
        <div className="grid g2 gap-48 center">
          <div>
            <div className="eyebrow"><span className="dot"></span>A DINÂMICA (DIP)</div>
            <h2 className="h2" style={{ marginTop: 16 }}>Como funciona?</h2>
            <div className="prose" style={{ marginLeft: 0, marginTop: 24, fontSize: '16px' }}>
              <p>
                A Dinâmica Interassistencial de Paracirurgia é uma atividade grupal, semanal, 
                que ocorre em espaço físico tecnicamente otimizado pelo sinergismo voluntários 
                ectoplastas – amparadores técnicos em ectoplasmia paracirúrgica. Realizada 
                nas cidades de Foz do Iguaçu, Curitiba, São Paulo, Florianópolis, Brasília e 
                Rio de Janeiro. Realizada também em 2 países: Alemanha e Portugal.
              </p>
              <p>
                Sentados em cadeiras dispostas em 2 (duas) elipses concêntricas, os participantes 
                realizam atividades de doação e acoplamento energético sob a orientação de equipe 
                de voluntários e auxílio de equipe extrafísica de amparadores. A dinâmica tem 
                duração de 2 horas, sendo 1 hora e 30 minutos de atividades bioenergéticas e 30 
                minutos de debate sobre parapercepções.
              </p>
              <p>
                Em algumas dinâmicas, voluntários realizam experimentos científicos multidimensionais 
                e cosmoéticos relacionados aos fenômenos ectoplásmicos mediante consentimento dos 
                participantes.
              </p>
            </div>
          </div>
          <div className="card" style={{ padding: 8, background: 'var(--paper-2)' }}>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 'var(--r-md)' }}>
              <iframe 
                src="https://www.youtube.com/embed/ooaHsmZIows" 
                title="Vídeo Explicativo DIP"
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }} 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen>
              </iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FuncoesAssistenciais() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head">
          <div className="eyebrow"><span className="dot"></span>EQUIPE TÉCNICA</div>
          <h2 className="h2" style={{ marginTop: 16 }}>Quem atua na paracirurgia: funções.</h2>
        </div>
        <div className="grid g3 gap-16">
          {EQUIPE_FUNCOES.map(f => (
            <div key={f.t} className="card" style={{ padding: '24px' }}>
              <h3 className="h4" style={{ color: 'var(--teal)', marginBottom: '8px' }}>{f.t}</h3>
              <p style={{ fontSize: '14px', margin: 0 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComoParticipar() {
  return (
    <section className="section" id="como-participar" style={{ background: 'var(--white)' }}>
      <div className="wrap">
        <div className="section-head">
          <div className="eyebrow"><span className="dot"></span>INSCRIÇÕES E ACESSO</div>
          <h2 className="h2" style={{ marginTop: 16 }}>Como participar?</h2>
          <p className="lede" style={{ marginTop: 16, maxWidth: 800 }}>
            A Dinâmica Interassistencial de Paracirurgia é realizada nas cidades de Foz do Iguaçu, Curitiba, São Paulo, Florianópolis, Brasília e Rio de Janeiro. Realizada também em 2 países: Alemanha e Portugal.
          </p>
        </div>
        <div className="grid g3 gap-24">
          <div className="card" style={{ padding: '32px' }}>
            <span className="specimen">MODALIDADE 01</span>
            <h3 className="h3" style={{ margin: '16px 0' }}>Receber atendimento</h3>
            <p style={{ fontSize: '14.5px', color: 'var(--ink-2)' }}>Os atendimentos paracirúrgicos são feitos a distância. A pessoa permanece em casa e não precisa ir até o local da dinâmica. Basta preencher o formulário, seguir as instruções e colocar-se em repouso.</p>
            <a href="https://sistema.ectolab.org/pedido-paracirurgia" target="_blank" rel="noreferrer" className="link-arrow" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>Solicitar atendimento ↗</a>
          </div>
          
          <div className="card" style={{ padding: '32px', border: '1px solid var(--orange)' }}>
            <span className="specimen">MODALIDADE 02</span>
            <h3 className="h3" style={{ margin: '16px 0' }}>Doador ou Acoplador Presencial</h3>
            <p style={{ fontSize: '14.5px', color: 'var(--ink-2)' }}>Para participar da Dinâmica Interassistencial de Paracirurgia (DIP) como voluntário presencial, é preciso conhecer a técnica do estado vibracional. Inscrição via loja. O valor custeia aluguel da sala, materiais, logística dos Epicons e financiamento de pesquisas científicas.</p>
            <a href="/pages/dinamicas.html" target="_blank" className="link-arrow" style={{ color: 'var(--orange)', borderColor: 'var(--orange)', marginTop: 'auto', alignSelf: 'flex-start' }}>Verificar Localidades →</a>
          </div>

          <div className="card" style={{ padding: '32px' }}>
            <span className="specimen">MODALIDADE 03</span>
            <h3 className="h3" style={{ margin: '16px 0' }}>Doador à Distância</h3>
            <p style={{ fontSize: '14.5px', color: 'var(--ink-2)' }}>Para tenepessistas veteranos (+3 anos) ou experientes em acoplamento. Inscrição gratuita como membro da Rede Interassistencial à Distância para participar da sua própria residência.</p>
            <a href="/pages/rede.html" target="_blank" className="link-arrow" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>Cadastrar na Rede →</a>
          </div>
        </div>
        
        <div className="glass" style={{ marginTop: '48px', padding: '24px', borderRadius: 'var(--r-md)', fontSize: '14px' }}>
          <p className="muted" style={{ margin: 0 }}>
            <strong>Nota sobre os valores:</strong> As inscrições para participação presencial como doador/acoplador são utilizadas 
            exclusivamente para despesas de infraestrutura (aluguel de salas, materiais, logística dos Epicons) e 
            financiamento de pesquisas científicas.
          </p>
        </div>
      </div>
    </section>
  );
}

function FormularioSolicitacao() {
  return (
    <section className="section" id="solicitar">
      <div className="wrap">
        <div className="glass-teal dip-portal" style={{ padding: 'clamp(18px, 5vw, 64px)', borderRadius: 'var(--r-lg)' }}>
          <div className="grid g2 gap-48">
            <div>
              <div className="eyebrow" style={{ color: 'var(--orange)' }}>
                <span className="dot" style={{ background: 'var(--orange)' }}></span>
                PORTAL DO ASSISTIDO
              </div>
              <h2 className="h1" style={{ marginTop: 16, color: 'var(--white)' }}>
                Solicite seu <br />atendimento.
              </h2>
              <p className="lede" style={{ marginTop: 24, color: 'rgba(255,255,255,0.8)' }}>
                O atendimento é gratuito e realizado 100% por voluntários. 
                Certifique-se de ler todas as instruções antes de enviar.
              </p>
              <div className="col gap-16" style={{ marginTop: 32 }}>
                <div className="flex center gap-12">
                  <span className="tag gold">Aviso</span>
                  <span className="specimen" style={{ color: 'var(--white)' }}>Prazo: Sexta-feira, 12:30</span>
                </div>
              </div>
            </div>
            <div className="glass flex col center" style={{ padding: '48px 32px', borderRadius: 'var(--r-md)', justifyContent: 'center', textAlign: 'center' }}>
              <p className="lede" style={{ marginBottom: 24 }}>
                Os agendamentos são realizados através de nossa plataforma externa dedicada.
              </p>
              <a href="https://sistema.ectolab.org/pedido-paracirurgia" target="_blank" rel="noreferrer" className="btn btn-orange" style={{ width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
                Acessar Portal do Assistido <span className="arrow">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQParacirurgia() {
  const items = [
    { q: "A paracirurgia substitui o tratamento médico?", a: "Não. É uma técnica complementar. Recomendamos enfaticamente que o assistido nunca interrompa tratamentos médicos convencionais." },
    { q: "Existe algum custo?", a: "Depende. A participação na condição de assistido é gratuita, não havendo qualquer custo envolvido. Contudo, a participação como assistente, na modalidade presencial, implica contribuição financeira, em função das despesas operacionais, tais como aluguel do espaço, energia elétrica, internet e demais custos diretos e indiretos necessários à manutenção das atividades." },
    { q: "Posso solicitar para outra pessoa?", a: "Sim, é possível solicitar para terceiros (familiares, amigos) e até para animais de estimação, desde que haja um responsável pelo preparo do ambiente." },
    { q: "Como saberei se fui atendido?", a: "O atendimento ocorre no fim de semana. O 'feedback' é a sua própria percepção e a melhora dos sintomas, que deve ser registrada no relatório." },
    { q: "Posso solicitar uma paracirurgia para quem está no hospital?", a: "Sim. Nesses casos, um parente ou responsável deve preencher o formulário e sintonizar mentalmente durante o horário do campo vibracional, servindo de ponte." },
    { q: "Posso me alimentar antes da paracirurgia?", a: "Pode sim. Cerca de 2h antes, faça um lanche leve e ingira pouco líquido, evitando cafeína, chá ou estimulantes. Ao final, poderá fazer outro lanche leve." },
    { q: "Preciso crer em algo para fazer a paracirurgia?", a: "Não. A paracirurgia atua de forma energética, baseada na doação e aplicação de ectoplasma. Funciona independente de crença ou religião." },
    { q: "É possível pedir paracirurgia para meu animal de estimação?", a: "Sim. Para animais, solicitamos que o tutor responsável repouse ao lado do animal, acariciando ou mantendo conexão afetuosa no horário da intervenção." }
  ];

  const [open, setOpen] = useState(0);

  return (
    <section className="section" id="faq">
      <div className="wrap">
        <div className="grid g2 gap-48">
          <div>
            <div className="eyebrow"><span className="dot"></span>DÚVIDAS FREQUENTES</div>
            <h2 className="h2" style={{ marginTop: 16 }}>Informações Técnicas.</h2>
            <p className="lede" style={{ marginTop: 16 }}>Esclarecimentos fundamentais sobre a natureza científica e laica da assistência.</p>
          </div>
          <div className="col gap-12">
          {items.map((item, i) => (
            <div key={i} className="card" style={{ cursor: 'pointer', border: open === i ? '1px solid var(--teal)' : '1px solid var(--line)' }} onClick={() => setOpen(open === i ? -1 : i)}>
              <div className="flex between center" style={{ padding: '20px 24px' }}>
                <h4 className="h4" style={{ paddingRight: '24px' }}>{item.q}</h4>
                <span className="mono" style={{ fontSize: '20px' }}>{open === i ? '−' : '+'}</span>
              </div>
              {open === i && (
                <div style={{ padding: '0 24px 20px', color: 'var(--ink-2)', fontSize: '15px' }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PilarDescrenca() {
  return (
    <section className="section-sm">
      <div className="wrap">
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '40px', textAlign: 'center' }}>
          <div className="eyebrow" style={{ justifyContent: 'center', display: 'flex' }}>
            <span className="dot"></span>PRINCÍPIO DA DESCRENÇA
          </div>
          <p className="serif" style={{ fontSize: '24px', marginTop: 16, maxWidth: '800px', margin: '16px auto' }}>
            "Não acredite em nada, nem mesmo no que informamos nesta página. 
            <strong style={{ color: 'var(--teal)' }}> Experimente.</strong> Tenha suas próprias experiências pessoais."
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */

function App() {
  return (
    <>
      <HeroParacirurgia />
      <EntendaSeccao />
      <CitacaoVerbete />
      <ComoFunciona />
      <FuncoesAssistenciais />
      <ComoParticipar />
      <FormularioSolicitacao />
      <FAQParacirurgia />
      <PilarDescrenca />
      
      {/* CTA Final */}
      <section className="section" style={{ textAlign: 'center', background: 'var(--paper-2)' }}>
        <div className="wrap">
          <h2 className="h2">Quer aprofundar na pesquisa?</h2>
          <p className="lede" style={{ margin: '20px 0 32px' }}>
            Conheça os cursos e laboratórios para quem deseja atuar como voluntário.
          </p>
          <div className="flex center gap-16" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="trilha.html" className="btn btn-primary">Começar pela Trilha</a>
            <a href="cursos.html" className="btn btn-ghost">Ver Cursos</a>
          </div>
        </div>
      </section>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("app"));
root.render(<App />);

// Ajuste para scroll suave em âncoras
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
