import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowUpRight, AudioLines, Bell, Check,
  ChevronDown, CircleHelp, Clapperboard, Clock3, CloudUpload, Command,
  Download, Film, FolderOpen, Gauge, Instagram, Layers3, Link2, ListVideo,
  Menu, MessageSquareText, MoreHorizontal, Play, Plus, Radio, Search,
  Settings2, Sparkles, Subtitles, Upload, Video, WandSparkles, X, Youtube,
} from "lucide-react";

type Section = "overview" | "create" | "live" | "library" | "publishing";
type SourceType = "youtube" | "live" | "upload";

type Job = {
  id: number;
  title: string;
  source: string;
  status: "queued" | "draft";
  createdAt: string;
};

const initialJobs: Job[] = [
  { id: 1, title: "Podcast #42 — Como construir uma audiência", source: "YouTube", status: "draft", createdAt: "Hoje, 14:32" },
  { id: 2, title: "Live de negócios — Episódio especial", source: "Live", status: "queued", createdAt: "Hoje, 13:08" },
  { id: 3, title: "Entrevista sobre empreendedorismo", source: "Upload", status: "draft", createdAt: "Ontem, 18:45" },
];

const navigation: { id: Section; label: string; icon: typeof Activity }[] = [
  { id: "overview", label: "Visão geral", icon: Activity },
  { id: "create", label: "Criar cortes", icon: WandSparkles },
  { id: "live", label: "Lives em tempo real", icon: Radio },
  { id: "library", label: "Minha biblioteca", icon: Layers3 },
  { id: "publishing", label: "Publicações", icon: ArrowUpRight },
];

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isVideoFile(file: File) {
  return file.type.startsWith("video/") || /\.(mp4|mov|mkv|webm|m4v)$/i.test(file.name);
}

function Dashboard() {
  const [section, setSection] = useState<Section>("overview");
  const [sourceType, setSourceType] = useState<SourceType>("youtube");
  const [sourceUrl, setSourceUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [clipLength, setClipLength] = useState("30–60 segundos");
  const [clipCount, setClipCount] = useState("5 cortes");
  const [language, setLanguage] = useState("Português");
  const [captions, setCaptions] = useState(true);
  const [vertical, setVertical] = useState(true);
  const [publishTargets, setPublishTargets] = useState(["YouTube Shorts", "TikTok", "Facebook Reels"]);
  const [jobs, setJobs] = useState(initialJobs);
  const [notice, setNotice] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const pageTitle = useMemo(() => ({
    overview: "Visão geral",
    create: "Criar novos cortes",
    live: "Central de lives",
    library: "Minha biblioteca",
    publishing: "Central de publicações",
  })[section], [section]);

  const toggleTarget = (target: string) => {
    setPublishTargets((current) => current.includes(target)
      ? current.filter((item) => item !== target)
      : [...current, target]);
  };

  const addToQueue = () => {
    if (sourceType === "upload" && !selectedFile) {
      setNotice("Selecione um arquivo de vídeo antes de continuar.");
      return;
    }
    if (sourceType !== "upload" && !sourceUrl.trim()) {
      setNotice("Informe o link do conteúdo que deseja processar.");
      return;
    }
    if (sourceType !== "upload" && !/^https?:\/\//i.test(sourceUrl.trim())) {
      setNotice("Insira um endereço válido começando com https://");
      return;
    }

    const title = sourceType === "upload" ? selectedFile?.name ?? "Vídeo enviado" : sourceUrl.trim();
    setJobs((current) => [{
      id: Date.now(),
      title,
      source: sourceType === "upload" ? "Upload" : sourceType === "live" ? "Live" : "YouTube",
      status: "queued",
      createdAt: "Agora",
    }, ...current]);
    setNotice("Projeto adicionado à fila local. Conecte o motor de processamento para iniciar a geração real dos cortes.");
    setSection("library");
    setSourceUrl("");
    setSelectedFile(null);
  };

  const selectSection = (next: Section) => {
    setSection(next);
    setMobileMenuOpen(false);
    setNotice("");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Clapperboard size={20} strokeWidth={2.2} /></div>
          <div><span className="brand-name">CORTEX</span><span className="brand-caption">STUDIO</span></div>
          <button className="icon-button sidebar-close" aria-label="Fechar menu" onClick={() => setMobileMenuOpen(false)}><X size={18} /></button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">C</div>
          <div className="workspace-copy"><strong>Meu workspace</strong><span>Plano pessoal</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Navegação principal">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${section === id ? "active" : ""}`} onClick={() => selectSection(id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {id === "live" && <span className="live-dot" />}
            </button>
          ))}
        </nav>

        <div className="nav-label tools-label">FERRAMENTAS</div>
        <button className="nav-item" onClick={() => setNotice("O editor avançado será habilitado após a integração do motor de vídeo.")}><Subtitles size={18} /><span>Editor de legendas</span></button>
        <button className="nav-item" onClick={() => setNotice("As integrações estarão disponíveis na etapa de configuração.")}><Settings2 size={18} /><span>Integrações</span></button>

        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-heading"><span>Armazenamento</span><span>0%</span></div>
            <div className="usage-track"><span /></div>
            <small>Conecte seu storage para acompanhar o uso.</small>
          </div>
          <button className="profile-button">
            <div className="profile-avatar">CT</div>
            <div className="profile-copy"><strong>Meu perfil</strong><span>Configurações da conta</span></div>
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>

      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileMenuOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" aria-label="Abrir menu" onClick={() => setMobileMenuOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumbs"><span>Workspace</span><span className="crumb-separator">/</span><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="system-status"><span className="status-indicator" /> Ambiente local</div>
            <button className="icon-button notification-button" aria-label="Notificações"><Bell size={18} /><i /></button>
            <div className="topbar-avatar">CT</div>
          </div>
        </header>

        <div className="page-content">
          {notice && <div className="notice-banner"><CircleHelp size={17} /><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso"><X size={16} /></button></div>}

          {section === "overview" && <>
            <div className="page-heading">
              <div><div className="eyebrow">SEGUNDA-FEIRA, 07 DE DEZEMBRO</div><h1>Seu conteúdo, <span>multiplicado.</span></h1><p>Transforme vídeos longos em cortes prontos para conquistar novas audiências.</p></div>
              <button className="primary-button" onClick={() => selectSection("create")}><Plus size={17} /> Criar novos cortes</button>
            </div>

            <section className="hero-panel">
              <div className="hero-copy">
                <div className="hero-kicker"><Sparkles size={14} /> SEU ESTÚDIO DE CONTEÚDO COM IA</div>
                <h2>Uma live.<br /><span>Dezenas de possibilidades.</span></h2>
                <p>Encontre os melhores momentos, gere legendas e prepare vídeos verticais para suas redes em um só lugar.</p>
                <button className="hero-button" onClick={() => selectSection("create")}>Começar agora <ArrowUpRight size={16} /></button>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
                <div className="art-video-card"><div className="art-video-top"><span /><span /><span /></div><div className="art-video-scene"><div className="scene-sun" /><div className="scene-person" /><div className="scene-wave wave-a" /><div className="scene-wave wave-b" /></div><div className="art-video-controls"><span /><span /><span /></div></div>
                <div className="floating-tag tag-ai"><Sparkles size={13} /> AI CLIP</div>
                <div className="floating-tag tag-caption"><Subtitles size={14} /> Legendas</div>
                <div className="floating-tag tag-format">9:16 <span>VERTICAL</span></div>
              </div>
            </section>

            <div className="section-title-row"><div><h3>Seu painel</h3><p>Acompanhe a atividade do seu estúdio.</p></div><span className="period-label">Últimos 30 dias <ChevronDown size={14} /></span></div>
            <div className="stats-grid">
              <StatCard icon={<ScissorsIcon />} label="Cortes criados" value="—" detail="Aguardando processamento" />
              <StatCard icon={<Radio size={18} />} label="Lives monitoradas" value="—" detail="Conecte uma fonte ao vivo" />
              <StatCard icon={<CloudUpload size={18} />} label="Minutos processados" value="—" detail="Dados aparecerão aqui" />
              <StatCard icon={<ArrowUpRight size={18} />} label="Publicações" value="—" detail="Conecte suas redes sociais" />
            </div>

            <div className="dashboard-lower">
              <section className="content-panel recent-panel">
                <div className="panel-heading"><div><h3>Atividade recente</h3><p>Seus últimos projetos e tarefas.</p></div><button className="text-button" onClick={() => selectSection("library")}>Ver biblioteca <ArrowUpRight size={14} /></button></div>
                <JobList jobs={jobs.slice(0, 3)} />
              </section>
              <section className="content-panel quick-panel">
                <div className="panel-heading"><div><h3>Acesso rápido</h3><p>Comece por onde preferir.</p></div></div>
                <button className="quick-action" onClick={() => { setSourceType("youtube"); selectSection("create"); }}><div className="quick-icon purple"><Youtube size={19} /></div><div><strong>Vídeo do YouTube</strong><span>Transforme um vídeo em cortes</span></div><ArrowUpRight size={16} /></button>
                <button className="quick-action" onClick={() => selectSection("live")}><div className="quick-icon red"><Radio size={19} /></div><div><strong>Monitorar uma live</strong><span>Capture momentos enquanto acontece</span></div><ArrowUpRight size={16} /></button>
                <button className="quick-action" onClick={() => { setSourceType("upload"); selectSection("create"); }}><div className="quick-icon blue"><Upload size={19} /></div><div><strong>Enviar um arquivo</strong><span>Use um vídeo do seu computador</span></div><ArrowUpRight size={16} /></button>
              </section>
            </div>
          </>}

          {section === "create" && <section className="workflow-page">
            <div className="page-heading compact-heading"><div><div className="eyebrow">NOVO PROJETO</div><h1>Vamos criar <span>seus cortes.</span></h1><p>Escolha uma fonte, configure o resultado e prepare sua fila de produção.</p></div></div>
            <div className="workflow-grid">
              <div className="content-panel workflow-main">
                <div className="step-heading"><span className="step-number">01</span><div><h3>Escolha a origem do vídeo</h3><p>De onde vem o conteúdo que vamos transformar?</p></div></div>
                <div className="source-tabs">
                  <button className={sourceType === "youtube" ? "selected" : ""} onClick={() => setSourceType("youtube")}><Youtube size={18} /> YouTube</button>
                  <button className={sourceType === "live" ? "selected" : ""} onClick={() => setSourceType("live")}><Radio size={18} /> Live</button>
                  <button className={sourceType === "upload" ? "selected" : ""} onClick={() => setSourceType("upload")}><Upload size={18} /> Upload</button>
                </div>
                {sourceType === "upload" ? <div className="upload-zone" onClick={() => fileInput.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file && isVideoFile(file)) setSelectedFile(file); else setNotice("Formato não suportado. Envie um arquivo de vídeo."); }}>
                  <input ref={fileInput} type="file" accept="video/*,.mkv,.m4v" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file && isVideoFile(file)) setSelectedFile(file); else if (file) setNotice("Formato não suportado. Envie um arquivo de vídeo."); }} />
                  <div className="upload-icon"><CloudUpload size={24} /></div><strong>{selectedFile ? selectedFile.name : "Arraste seu vídeo até aqui"}</strong><span>{selectedFile ? formatBytes(selectedFile.size) : "ou clique para selecionar um arquivo"}</span><small>MP4, MOV, MKV ou WEBM · O limite dependerá do storage conectado</small>
                </div> : <div className="field-group"><label htmlFor="source-url">{sourceType === "live" ? "Link da transmissão" : "URL do vídeo"}</label><div className="url-input-wrap"><Link2 size={17} /><input id="source-url" type="url" placeholder={sourceType === "live" ? "https://www.youtube.com/live/..." : "https://www.youtube.com/watch?v=..."} value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} /><button className="paste-button" onClick={async () => { try { setSourceUrl(await navigator.clipboard.readText()); } catch { setNotice("Não foi possível acessar a área de transferência. Cole o link manualmente."); } }}>Colar link</button></div><small>{sourceType === "live" ? "Informe uma transmissão pública ou uma fonte compatível autorizada." : "Use vídeos próprios ou conteúdos para os quais você tenha autorização de uso."}</small></div>}

                <div className="form-divider" />
                <div className="step-heading"><span className="step-number">02</span><div><h3>Configure a inteligência artificial</h3><p>Defina como os melhores momentos devem ser identificados.</p></div></div>
                <div className="settings-grid">
                  <div className="field-group"><label htmlFor="clip-count">Quantidade de cortes</label><select id="clip-count" value={clipCount} onChange={(event) => setClipCount(event.target.value)}><option>3 cortes</option><option>5 cortes</option><option>10 cortes</option><option>15 cortes</option><option>Todos os momentos relevantes</option></select></div>
                  <div className="field-group"><label htmlFor="clip-length">Duração desejada</label><select id="clip-length" value={clipLength} onChange={(event) => setClipLength(event.target.value)}><option>15–30 segundos</option><option>30–60 segundos</option><option>60–90 segundos</option><option>90–180 segundos</option></select></div>
                  <div className="field-group"><label htmlFor="language">Idioma das legendas</label><select id="language" value={language} onChange={(event) => setLanguage(event.target.value)}><option>Português</option><option>English</option><option>Español</option><option>Detectar automaticamente</option></select></div>
                  <div className="field-group"><label>Formato de saída</label><div className="format-choice"><button className={vertical ? "format-selected" : ""} onClick={() => setVertical(true)}><span className="ratio-vertical" />9:16 Vertical</button><button className={!vertical ? "format-selected" : ""} onClick={() => setVertical(false)}><span className="ratio-horizontal" />16:9 Horizontal</button></div></div>
                </div>
                <div className="toggle-list">
                  <label className="toggle-row"><span className="toggle-icon"><Subtitles size={17} /></span><span><strong>Legendas automáticas</strong><small>Transcreva e sincronize as falas no vídeo.</small></span><input type="checkbox" checked={captions} onChange={(event) => setCaptions(event.target.checked)} /><i /></label>
                </div>

                <div className="form-divider" />
                <div className="step-heading"><span className="step-number">03</span><div><h3>Prepare a publicação</h3><p>Escolha onde pretende publicar depois de revisar seus cortes.</p></div></div>
                <div className="platform-options">
                  {["YouTube Shorts", "TikTok", "Facebook Reels"].map((target) => <button key={target} className={`platform-option ${publishTargets.includes(target) ? "platform-active" : ""}`} onClick={() => toggleTarget(target)}><span className="platform-check">{publishTargets.includes(target) && <Check size={12} />}</span>{target}</button>)}
                </div>
                <div className="workflow-footer"><span><Check size={15} /> Você poderá revisar cada corte antes de publicar.</span><button className="primary-button" onClick={addToQueue}>Adicionar à fila <ArrowUpRight size={16} /></button></div>
              </div>
              <aside className="workflow-aside">
                <div className="content-panel summary-card"><div className="summary-icon"><WandSparkles size={19} /></div><h3>Resumo do projeto</h3><p>Confira suas escolhas antes de iniciar.</p><div className="summary-line"><span>Origem</span><strong>{sourceType === "youtube" ? "YouTube" : sourceType === "live" ? "Transmissão ao vivo" : "Arquivo local"}</strong></div><div className="summary-line"><span>Quantidade</span><strong>{clipCount}</strong></div><div className="summary-line"><span>Duração</span><strong>{clipLength}</strong></div><div className="summary-line"><span>Formato</span><strong>{vertical ? "Vertical · 9:16" : "Horizontal · 16:9"}</strong></div><div className="summary-line"><span>Legendas</span><strong>{captions ? "Ativadas" : "Desativadas"}</strong></div><div className="summary-line"><span>Idioma</span><strong>{language}</strong></div><div className="summary-line"><span>Destinos</span><strong>{publishTargets.length} selecionados</strong></div><div className="summary-note"><Sparkles size={15} /><span>A análise inteligente será executada quando o serviço de processamento estiver conectado.</span></div></div>
                <div className="help-card"><div><CircleHelp size={17} /><strong>Precisa de ajuda?</strong></div><p>O fluxo de criação aceita vídeos enviados e fontes online autorizadas.</p><button onClick={() => setNotice("O guia de uso será adicionado junto à documentação da plataforma.")}>Ver guia de uso <ArrowUpRight size={14} /></button></div>
              </aside>
            </div>
          </section>}

          {section === "live" && <section className="workflow-page"><div className="page-heading compact-heading"><div><div className="eyebrow">CAPTURA CONTÍNUA</div><h1>Lives em <span>tempo real.</span></h1><p>Monitore transmissões e transforme momentos importantes em projetos de corte.</p></div><button className="primary-button" onClick={() => { setSourceType("live"); selectSection("create"); }}><Plus size={17} /> Adicionar transmissão</button></div><div className="live-empty content-panel"><div className="live-visual"><div className="live-ring"><Radio size={30} /></div><span className="live-pulse" /></div><h2>Sua central de lives está pronta.</h2><p>Adicione uma transmissão do YouTube, Twitch ou Kick para configurar o monitoramento. A captura contínua será ativada quando o serviço de ingestão estiver conectado.</p><button className="primary-button" onClick={() => { setSourceType("live"); selectSection("create"); }}><Plus size={17} /> Configurar primeira live</button><div className="supported-platforms"><span><Youtube size={16} /> YouTube Live</span><span><Video size={16} /> Twitch</span><span><Radio size={16} /> Kick</span></div></div><div className="info-strip"><Clock3 size={17} /><span>Arquitetura preparada para ingestão por segmentos e processamento incremental de transmissões.</span></div></section>}

          {section === "library" && <section className="workflow-page"><div className="page-heading compact-heading"><div><div className="eyebrow">SEUS PROJETOS</div><h1>Biblioteca de <span>conteúdo.</span></h1><p>Organize suas fontes, acompanhe os projetos e encontre seus próximos cortes.</p></div><button className="primary-button" onClick={() => selectSection("create")}><Plus size={17} /> Novo projeto</button></div><div className="library-toolbar"><div className="search-box"><Search size={17} /><input placeholder="Buscar projetos..." /></div><button className="filter-button"><ListVideo size={16} /> Todos os projetos <ChevronDown size={14} /></button></div><div className="content-panel library-list"><JobList jobs={jobs} expanded /></div><div className="info-strip"><CircleHelp size={17} /><span>Os itens desta primeira versão são registros locais da interface. O histórico persistente será conectado ao banco de dados na próxima etapa.</span></div></section>}

          {section === "publishing" && <section className="workflow-page"><div className="page-heading compact-heading"><div><div className="eyebrow">DISTRIBUIÇÃO</div><h1>Publique em <span>todo lugar.</span></h1><p>Conecte seus canais e escolha como seus cortes chegam à audiência.</p></div></div><div className="publishing-grid">{[{name:"YouTube",detail:"Shorts e vídeos",icon:<Youtube size={22} />,tone:"youtube"},{name:"TikTok",detail:"Vídeos verticais",icon:<MusicNote />,tone:"tiktok"},{name:"Facebook",detail:"Reels e vídeos",icon:<MessageSquareText size={22} />,tone:"facebook"}].map((platform) => <div className="content-panel integration-card" key={platform.name}><div className={`integration-icon ${platform.tone}`}>{platform.icon}</div><div><h3>{platform.name}</h3><p>{platform.detail}</p></div><span className="connection-pending">Não conectado</span><button className="secondary-button" onClick={() => setNotice(`A conexão com ${platform.name} será habilitada após configurar as credenciais OAuth da plataforma.`)}>Configurar conexão <ArrowUpRight size={14} /></button></div>)}</div><div className="content-panel publishing-note"><div className="note-icon"><Settings2 size={19} /></div><div><h3>Publicação com segurança</h3><p>As conexões serão feitas por OAuth e pelas APIs oficiais. Você poderá baixar os arquivos ou revisar e publicar diretamente, conforme as permissões de cada plataforma.</p></div></div></section>}
        </div>
      </main>
    </div>
  );
}

function ScissorsIcon() {
  return <Clapperboard size={18} />;
}

function MusicNote() {
  return <AudioLines size={22} />;
}

function StatCard({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return <div className="stat-card"><div className="stat-top"><span className="stat-icon">{icon}</span><span className="stat-period">30 dias</span></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-detail">{detail}</div></div>;
}

function JobList({ jobs, expanded = false }: { jobs: Job[]; expanded?: boolean }) {
  if (!jobs.length) return <div className="empty-list"><Film size={22} /><strong>Nenhum projeto por aqui ainda.</strong><span>Crie seu primeiro projeto para começar.</span></div>;
  return <div className="job-list">{jobs.map((job) => <div className="job-row" key={job.id}><div className="job-thumb"><Film size={19} /></div><div className="job-info"><strong>{job.title}</strong><span>{job.source} <i /> {job.createdAt}</span></div><span className={`job-status ${job.status}`}>{job.status === "draft" ? "Rascunho" : "Na fila"}</span>{expanded && <button className="icon-button" aria-label="Opções do projeto"><MoreHorizontal size={18} /></button>}</div>)}</div>;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cortex Studio — Seu estúdio inteligente de cortes" },
      { name: "description", content: "Transforme vídeos e transmissões ao vivo em cortes prontos para suas redes sociais." },
    ],
  }),
  component: Dashboard,
});
