import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  FileText,
  ShieldCheck,
  Search,
  ExternalLink,
  UploadCloud,
  Sparkles,
  Users,
  Activity,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  Award,
  Plus,
  Trash2,
  Copy,
  Check,
  Stethoscope,
  BarChart3,
  Globe,
  FileCheck2,
  KeyRound,
  Download,
  Smartphone,
  Share
} from 'lucide-react';

const InstagramIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// ============================================================================
// CONSTANTES E CONFIGURAÇÕES GLOBAIS (SUPABASE + ARMAZENAMENTO LOCAL)
// ============================================================================
const STORAGE_ARTICLES_KEY = 'gynnews_articles_archive_v1';
const STORAGE_DOCTORS_KEY = 'gynnews_doctors_registry_v1';
const STORAGE_METRICS_KEY = 'gynnews_metrics_registry_v1';
const STORAGE_SESSION_KEY = 'gynnews_active_session_v1';
const MAX_ARCHIVED_ARTICLES = 200;
const ADMIN_EMAIL = 'lbitencourt86@gmail.com';
const SUPABASE_URL = 'https://wutlbujiwnjlhzqrxyxa.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1dGxidWppd25qbGh6cXJ4eXhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjM1NzUsImV4cCI6MjExMjU5OTU3NX0.uOYC1-2_jSSBpZ79h-_wYZGsakVYvbzw7lNssX124g0';

const supabaseRequest = async (path, options = {}) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    throw new Error(`Supabase HTTP ${response.status}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

const DEFAULT_DOCTORS = [
  {
    id: 'doc-admin-larissa',
    name: 'Dra. Larissa Bitencourt',
    email: 'lbitencourt86@gmail.com',
    password: 'admin',
    crm: '24958',
    uf: 'BA',
    rqe: 'RQE 14464 • RQE 14465',
    role: 'admin',
    registeredAt: '01/12/2026',
    accessCount: 14
  },
  {
    id: 'doc-sample-1',
    name: 'Dra. Camila Mendes',
    email: 'camila.go@medicina.br',
    password: '',
    crm: '98432',
    uf: 'SP',
    role: 'doctor',
    registeredAt: '01/12/2026',
    accessCount: 4
  }
];

const DEFAULT_METRICS = {
  totalLogins: 18,
  articleClicks: 47,
  pdfsSummarized: 12,
  accessLogs: [
    { id: 'log-1', user: 'Dra. Larissa Bitencourt', crm: '24958-BA', action: 'Acesso ao Painel Editorial', time: 'Hoje, 18:02' },
    { id: 'log-2', user: 'Dra. Camila Mendes', crm: '98432-SP', action: 'Leitura: AJOG Preterm Preeclampsia', time: 'Hoje, 18:15' }
  ]
};

const ESTADOS_BR = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

const AREAS_LIST = [
  'Todas as Áreas',
  'Gerais (Ginecologia e Obstetrícia)',
  'Medicina Fetal e Ultrassonografia',
  'Reprodução Humana',
  'Oncologia Ginecológica',
  'Endocrinologia, Climatério e Cirurgia',
  'Brasileiras'
];

const INITIAL_JOURNALS = [
  {
    id: 'ajog',
    name: 'American Journal of Obstetrics and Gynecology (AJOG)',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    url: 'https://www.ajog.org',
    pubmedQuery: '"Am J Obstet Gynecol"[Journal]',
    badge: 'SCImago Q1 • Top Ranking'
  },
  {
    id: 'greenjournal',
    name: 'Obstetrics & Gynecology ("Green Journal")',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    url: 'https://journals.lww.com/greenjournal',
    pubmedQuery: '"Obstet Gynecol"[Journal]',
    badge: 'Oficial ACOG • Q1'
  },
  {
    id: 'bjog',
    name: 'BJOG: An International Journal of Obstetrics and Gynaecology',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    url: 'https://obgyn.onlinelibrary.wiley.com/journal/14710528',
    pubmedQuery: '"BJOG"[Journal]',
    badge: 'Revista RCOG • Q1'
  },
  {
    id: 'figo',
    name: 'International Journal of Gynecology & Obstetrics (FIGO)',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    url: 'https://obgyn.onlinelibrary.wiley.com/journal/18793479',
    pubmedQuery: '"Int J Gynaecol Obstet"[Journal]',
    badge: 'Saúde Global FIGO'
  },
  {
    id: 'acta',
    name: 'Acta Obstetricia et Gynecologica Scandinavica',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    url: 'https://obgyn.onlinelibrary.wiley.com/journal/16000412',
    pubmedQuery: '"Acta Obstet Gynecol Scand"[Journal]',
    badge: 'Nórdica • Q1/Q2'
  },
  {
    id: 'isuog',
    name: 'Ultrasound in Obstetrics & Gynecology (ISUOG)',
    area: 'Medicina Fetal e Ultrassonografia',
    url: 'https://obgyn.onlinelibrary.wiley.com/journal/14690705',
    pubmedQuery: '"Ultrasound Obstet Gynecol"[Journal]',
    badge: 'FI 6,3 • SCImago Q1'
  },
  {
    id: 'ajogmfm',
    name: 'AJOG MFM (Maternal-Fetal Medicine)',
    area: 'Medicina Fetal e Ultrassonografia',
    url: 'https://www.ajogmfm.org',
    pubmedQuery: '"Am J Obstet Gynecol MFM"[Journal]',
    badge: 'Medicina Materno-Fetal'
  },
  {
    id: 'humupd',
    name: 'Human Reproduction Update',
    area: 'Reprodução Humana',
    url: 'https://academic.oup.com/humupd',
    pubmedQuery: '"Hum Reprod Update"[Journal]',
    badge: 'Líder em Revisões • Q1'
  },
  {
    id: 'humrep',
    name: 'Human Reproduction',
    area: 'Reprodução Humana',
    url: 'https://academic.oup.com/humrep',
    pubmedQuery: '"Hum Reprod"[Journal]',
    badge: 'ESHRE • Q1'
  },
  {
    id: 'hropen',
    name: 'Human Reproduction Open',
    area: 'Reprodução Humana',
    url: 'https://academic.oup.com/hropen',
    pubmedQuery: '"Hum Reprod Open"[Journal]',
    badge: '2º Lugar SCImago • Open'
  },
  {
    id: 'fertstert',
    name: 'Fertility and Sterility (ASRM)',
    area: 'Reprodução Humana',
    url: 'https://www.fertstert.org',
    pubmedQuery: '"Fertil Steril"[Journal]',
    badge: 'Oficial ASRM • Q1'
  },
  {
    id: 'gynoncol',
    name: 'Gynecologic Oncology (SGO)',
    area: 'Oncologia Ginecológica',
    url: 'https://www.gynecologiconcology-online.net',
    pubmedQuery: '"Gynecol Oncol"[Journal]',
    badge: 'Oficial SGO • Q1'
  },
  {
    id: 'ijgc',
    name: 'International Journal of Gynecological Cancer (IGCS/ESGO)',
    area: 'Oncologia Ginecológica',
    url: 'https://ijgc.bmj.com',
    pubmedQuery: '"Int J Gynecol Cancer"[Journal]',
    badge: 'IGCS / ESGO'
  },
  {
    id: 'menopause',
    name: 'Menopause (The Menopause Society)',
    area: 'Endocrinologia, Climatério e Cirurgia',
    url: 'https://journals.lww.com/menopausejournal',
    pubmedQuery: '"Menopause"[Journal]',
    badge: 'The Menopause Society'
  },
  {
    id: 'jmig',
    name: 'Journal of Minimally Invasive Gynecology (AAGL)',
    area: 'Endocrinologia, Climatério e Cirurgia',
    url: 'https://www.jmig.org',
    pubmedQuery: '"J Minim Invasive Gynecol"[Journal]',
    badge: 'Oficial AAGL'
  },
  {
    id: 'rbgo',
    name: 'RBGO - Revista Brasileira de Ginecologia e Obstetrícia (Febrasgo)',
    area: 'Brasileiras',
    url: 'https://www.scielo.br/j/rbgo',
    pubmedQuery: '"Rev Bras Ginecol Obstet"[Journal]',
    badge: 'Acesso Aberto • RSS'
  },
  {
    id: 'femina',
    name: 'Femina (Febrasgo)',
    area: 'Brasileiras',
    url: 'https://www.febrasgo.org.br/femina',
    pubmedQuery: '"Femina"[Journal]',
    badge: 'Atualização Clínica'
  },
  {
    id: 'jbra',
    name: 'JBRA Assisted Reproduction',
    area: 'Brasileiras',
    url: 'https://www.jbra.com.br',
    pubmedQuery: '"JBRA Assist Reprod"[Journal]',
    badge: 'Rede Latino-Americana'
  },
  {
    id: 'mastology',
    name: 'Mastology (SBM)',
    area: 'Brasileiras',
    url: 'https://www.mastologyjournal.org',
    pubmedQuery: '"Mastology"[Journal]',
    badge: 'Soc. Bras. Mastologia'
  }
];

const FALLBACK_ARTICLES = [
  {
    id: 'fb-1',
    title: 'First-trimester combined screening and targeted aspirin prophylaxis for preterm preeclampsia: multicenter prospective cohort',
    authors: 'Nicolaides KH, Wright D, Poon LC, et al.',
    journal: 'American Journal of Obstetrics and Gynecology (AJOG)',
    area: 'Gerais (Ginecologia e Obstetrícia)',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.1016/j.ajog.2026.01.014',
    url: 'https://www.ajog.org',
    isOpenAccess: false
  },
  {
    id: 'fb-2',
    title: 'Three-dimensional power Doppler assessment of placental vascularization in fetal growth restriction',
    authors: 'Khalil A, Thilaganathan B, Papageorghiou AT, et al.',
    journal: 'Ultrasound in Obstetrics & Gynecology (ISUOG)',
    area: 'Medicina Fetal e Ultrassonografia',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.1002/uog.27642',
    url: 'https://obgyn.onlinelibrary.wiley.com/journal/14690705',
    isOpenAccess: false
  },
  {
    id: 'fb-3',
    title: 'Cumulative live birth rates following freeze-all versus fresh embryo transfer in high responders: updated meta-analysis',
    authors: 'Vuong LN, Maheshwari A, Bhattacharya S, et al.',
    journal: 'Human Reproduction Update',
    area: 'Reprodução Humana',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.1093/humupd/dmae019',
    url: 'https://academic.oup.com/humupd',
    isOpenAccess: false
  },
  {
    id: 'fb-4',
    title: 'Surgical de-escalation and sentinel lymph node mapping in early-stage endometrial cancer: long-term survival outcomes',
    authors: 'Ramirez PT, Abu-Rustum NR, Leitao MM, et al.',
    journal: 'Gynecologic Oncology (SGO)',
    area: 'Oncologia Ginecológica',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.1016/j.ygyno.2026.02.008',
    url: 'https://www.gynecologiconcology-online.net',
    isOpenAccess: false
  },
  {
    id: 'fb-5',
    title: 'Transdermal estradiol and micronized progesterone in symptomatic perimenopausal women: cardiovascular and metabolic safety',
    authors: 'Manson JE, Santoro N, Pinkerton JV, et al.',
    journal: 'Menopause (The Menopause Society)',
    area: 'Endocrinologia, Climatério e Cirurgia',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.1097/GME.0000000000002381',
    url: 'https://journals.lww.com/menopausejournal',
    isOpenAccess: false
  },
  {
    id: 'fb-6',
    title: 'Desfechos maternos e perinatais associados ao manejo ativo da hemorragia pós-parto em maternidades de referência brasileiras',
    authors: 'Alves ALL, Nagahama G, Nozaki AM, et al.',
    journal: 'RBGO - Revista Brasileira de Ginecologia e Obstetrícia (Febrasgo)',
    area: 'Brasileiras',
    pubDate: 'Edição Consolidada • 18:00',
    doi: '10.61622/rbgo/2026.0042',
    url: 'https://www.scielo.br/j/rbgo',
    isOpenAccess: true
  }
];

const STRICT_SUMMARY_SYSTEM_PROMPT = `Você é especialista em ginecologia e obstetrícia. Leia o artigo científico anexado na íntegra, sendo completamente fiel ao conteúdo — nunca invente dados nem alucine.

Antes do resumo, extraia com atenção em todo o documento:
- **Título original em inglês:** [extrair exatamente do PDF]
- **Autores:** [extrair do PDF]
- **Data de publicação online:** [extrair do PDF ou informar "Não especificada no documento"]
- **Revista:** [extrair do PDF]
- **DOI:** [extrair do PDF]
- **Link de acesso:** [extrair do PDF ou montar https://doi.org/{DOI} se o DOI estiver disponível]

Em seguida, gere o resumo elegante, em português do Brasil, exatamente com as seguintes seções e emojis:
📚 **Introdução**
🎯 **Objetivo** (sempre separado da introdução)
🔍 **Metodologia**
📊 **Resultados**
💬 **Discussão**
✅ **Conclusão**

Regras obrigatórias de redação e conteúdo:
1. Na metodologia, inclua tipo de estudo, desenho, população, amostra, intervenções e análise de dados.
2. Nos resultados, priorize achados com p < 0,05, apresentando os valores numéricos exatos presentes no artigo.
3. Na discussão, escreva sempre em texto corrido (parágrafos fluidos, sem tópicos ou listas), abordando interpretação dos resultados, comparação com outros estudos, implicações clínicas e limitações.
4. Use as seguintes traduções obrigatórias:
  - survival → sobrevida
  - nodal → linfonodal
  - screening → rastreamento
  - de-escalation → descalonamento
5. Escreva em estilo humano, com expressões idiomáticas e transições naturais, sem frases curtas separadas por ponto, travessão ou dois pontos — empregue vírgulas corretamente.
6. Não utilize abreviações (escreva os termos por extenso) e evite jargões desnecessários.
7. Ao final de cada resumo, deixe exatamente a seguinte nota em negrito:
**Resumo criado por inteligência artificial, não substitui a verificação e responsabilidade humana**`;

// ============================================================================
// GERADOR DO ÍCONE OFICIAL GYNNEWS EM DATA URI PARA PWA (IOS + ANDROID)
// ============================================================================
const buildGynNewsAppIconDataUri = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="112" fill="#8A1C34"/>
    <path d="M168 160H344L313.6 305.6C308.8 327.2 289.6 342.4 267.2 342.4H244.8C222.4 342.4 203.2 327.2 198.4 305.6L168 160Z" fill="#FFFFFF"/>
    <rect x="236" y="332" width="40" height="60" rx="18" fill="#FFFFFF"/>
    <path d="M180 180H140C110.4 180 92 200 92 228V248" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="92" cy="268" r="26" fill="#FFFFFF"/>
    <path d="M332 180H372C401.6 180 420 200 420 228V248" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="420" cy="268" r="26" fill="#FFFFFF"/>
    <line x1="208" y1="204" x2="304" y2="204" stroke="#8A1C34" stroke-width="18" stroke-linecap="round"/>
    <line x1="216" y1="244" x2="296" y2="244" stroke="#8A1C34" stroke-width="18" stroke-linecap="round"/>
    <line x1="224" y1="284" x2="288" y2="284" stroke="#8A1C34" stroke-width="18" stroke-linecap="round"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// ============================================================================
// RENDERIZADOR DE TEXTO FORMATADO (CONVERTE **NEGRITO** SEM EXIBIR ASTERISCOS)
// ============================================================================
const renderInlineBold = (text) => {
  if (typeof text !== 'string') return String(text || '');
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-bold text-stone-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const FormattedSummaryRenderer = ({ text }) => {
  if (!text || typeof text !== 'string') return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-3 text-stone-800 text-sm sm:text-base leading-relaxed font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.includes('Resumo criado por inteligência artificial')) {
          const cleanNote = trimmed.replace(/\*\*/g, '');
          return (
            <div
              key={idx}
              className="mt-6 p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-stone-950 font-bold text-xs sm:text-sm"
            >
              {cleanNote}
            </div>
          );
        }

        if (/^(📚|🎯|🔍|📊|💬|✅)/.test(trimmed)) {
          const cleanHeading = trimmed.replace(/\*\*/g, '');
          return (
            <h3
              key={idx}
              className="font-serif text-lg sm:text-xl font-bold text-rose-950 pt-4 pb-1 border-b border-stone-200/80"
            >
              {cleanHeading}
            </h3>
          );
        }

        return (
          <p key={idx} className="text-justify leading-relaxed">
            {renderInlineBold(trimmed)}
          </p>
        );
      })}
    </div>
  );
};

// ============================================================================
// LOGOMARCA EXCLUSIVA GYNNEWS
// ============================================================================
const GynNewsLogo = ({ size = 'md' }) => {
  const dimensions = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';

  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`${dimensions} relative flex items-center justify-center rounded-2xl bg-[#8A1C34] shadow-sm`}>
        <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M21 20H43L39.2 38.2C38.6 40.9 36.2 42.8 33.4 42.8H30.6C27.8 42.8 25.4 40.9 24.8 38.2L21 20Z"
            fill="#FFFFFF"
          />
          <rect x="29.5" y="41.5" width="5" height="7.5" rx="2.2" fill="#FFFFFF" />
          <path
            d="M22.5 22.5H17.5C13.8 22.5 11.5 25 11.5 28.5V31"
            stroke="#FFFFFF"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11.5" cy="33.5" r="3.4" fill="#FFFFFF" />
          <path
            d="M41.5 22.5H46.5C50.2 22.5 52.5 25 52.5 28.5V31"
            stroke="#FFFFFF"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="52.5" cy="33.5" r="3.4" fill="#FFFFFF" />
          <line x1="26" y1="25.5" x2="38" y2="25.5" stroke="#8A1C34" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="27" y1="30.5" x2="37" y2="30.5" stroke="#8A1C34" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="28" y1="35.5" x2="36" y2="35.5" stroke="#8A1C34" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-col">
        <div className={`font-serif font-bold tracking-tight text-stone-900 leading-none ${textSize}`}>
          Gyn<span className="text-[#8A1C34]">News</span>
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-semibold mt-0.5">
          Curadoria Científica • GO
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedSession = localStorage.getItem(STORAGE_SESSION_KEY);
      if (savedSession) {
        const parsedUser = JSON.parse(savedSession);
        if (parsedUser && parsedUser.id && parsedUser.email) {
          return parsedUser;
        }
      }
    } catch (e) {
      // Fallback silencioso
    }
    return null;
  });

  const [registeredDoctors, setRegisteredDoctors] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DOCTORS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // Fallback silencioso
    }
    return DEFAULT_DOCTORS;
  });

  // Campos de identificação simplificada (sem senha para médicos, senha apenas para Admin)
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formCrm, setFormCrm] = useState('');
  const [formUf, setFormUf] = useState('BA');
  const [authError, setAuthError] = useState('');

  const isAdminEmailInput = formEmail.toLowerCase().trim() === ADMIN_EMAIL;

  const [activeTab, setActiveTab] = useState('curadoria');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [journals, setJournals] = useState(INITIAL_JOURNALS);
  const [articles, setArticles] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ARTICLES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // Fallback silencioso
    }
    return FALLBACK_ARTICLES;
  });

  const [selectedArea, setSelectedArea] = useState('Todas as Áreas');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncingFeed, setIsSyncingFeed] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('Hoje às 18:00');
  const [syncStatusMessage, setSyncStatusMessage] = useState('');

  const [metrics, setMetrics] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_METRICS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.totalLogins === 'number') {
          return parsed;
        }
      }
    } catch (e) {
      // Fallback silencioso
    }
    return DEFAULT_METRICS;
  });

  // Estados do Resumidor de PDF
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfBase64, setPdfBase64] = useState('');
  const [isAnalyzingPdf, setIsAnalyzingPdf] = useState(false);
  const [summaryResult, setSummaryResult] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const fileInputRef = useRef(null);

  // Estados do Gerenciador de Revistas (Admin)
  const [newJournalName, setNewJournalName] = useState('');
  const [newJournalArea, setNewJournalArea] = useState('Gerais (Ginecologia e Obstetrícia)');
  const [newJournalUrl, setNewJournalUrl] = useState('');
  const [newJournalQuery, setNewJournalQuery] = useState('');

  // Controle de agendamento das 18:00 e sessão diária
  const lastAutoRunDateRef = useRef('');
  const sessionTrackedRef = useRef(false);

  // Estados do Modal de Alteração de Senha (Admin)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', text: '' });

  // Estados de Instalação como Aplicativo (PWA)
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);
  const [isSyncingCloudAdmin, setIsSyncingCloudAdmin] = useState(false);
  const [cloudSyncFeedback, setCloudSyncFeedback] = useState({ type: '', text: '' });

  const pushDoctorToCloud = async (doctorObj) => {
    try {
      await supabaseRequest('gynnews_doctors?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          id: doctorObj.id,
          name: doctorObj.name,
          email: doctorObj.email,
          crm: doctorObj.crm,
          uf: doctorObj.uf,
          rqe: doctorObj.rqe || '',
          role: doctorObj.role || 'doctor',
          registered_at: doctorObj.registeredAt || new Date().toLocaleDateString('pt-BR'),
          access_count: Number(doctorObj.accessCount || 1)
        })
      });
    } catch (e) {}
  };

  const pushLogToCloud = async (logObj, eventType = 'login') => {
    try {
      await supabaseRequest('gynnews_logs', {
        method: 'POST',
        body: JSON.stringify({
          id: logObj.id,
          user_name: logObj.user,
          crm: logObj.crm,
          action: logObj.action,
          time_label: logObj.time,
          event_type: eventType
        })
      });
    } catch (e) {}
  };

  const syncFromSupabaseCloud = async (pushLocalFirst = false) => {
    setIsSyncingCloudAdmin(true);
    setCloudSyncFeedback({ type: '', text: '' });
    try {
      if (pushLocalFirst) {
        for (const doc of registeredDoctors) {
          await pushDoctorToCloud(doc);
        }
      }

      const [cloudDoctors, cloudLogs] = await Promise.all([
        supabaseRequest('gynnews_doctors?select=*&order=access_count.desc'),
        supabaseRequest('gynnews_logs?select=*&order=created_at.desc&limit=100')
      ]);

      if (Array.isArray(cloudDoctors)) {
        if (cloudDoctors.length > 0) {
          const mappedDoctors = cloudDoctors.map((d) => ({
            id: d.id,
            name: d.name,
            email: d.email,
            password: d.email.toLowerCase().trim() === ADMIN_EMAIL ? 'admin' : '',
            crm: d.crm,
            uf: d.uf,
            rqe: d.rqe || '',
            role: d.role || (d.email.toLowerCase().trim() === ADMIN_EMAIL ? 'admin' : 'doctor'),
            registeredAt: d.registered_at || '',
            accessCount: Number(d.access_count || 1)
          }));

          setRegisteredDoctors((prev) => {
            const adminLocal = prev.find((p) => p.email.toLowerCase().trim() === ADMIN_EMAIL);
            return mappedDoctors.map((md) =>
              md.email.toLowerCase().trim() === ADMIN_EMAIL && adminLocal?.password
                ? { ...md, password: adminLocal.password }
                : md
            );
          });
        }

        setCloudSyncFeedback({
          type: 'success',
          text: `Nuvem sincronizada (${cloudDoctors.length} médicos registrados no banco central).`
        });
      }

      if (Array.isArray(cloudLogs) && cloudLogs.length > 0) {
        const totalLoginsCount = cloudLogs.filter((l) => l.event_type === 'login').length;
        const articleClicksCount = cloudLogs.filter((l) => l.event_type === 'click').length;
        const pdfsCount = cloudLogs.filter((l) => l.event_type === 'pdf').length;

        setMetrics({
          totalLogins: Math.max(totalLoginsCount, cloudLogs.length),
          articleClicks: articleClicksCount,
          pdfsSummarized: pdfsCount,
          accessLogs: cloudLogs.map((l) => ({
            id: l.id,
            user: l.user_name,
            crm: l.crm,
            action: l.action,
            time: l.time_label
          }))
        });
      }
    } catch (e) {
      setCloudSyncFeedback({
        type: 'error',
        text: `Falha ao conectar ao Supabase (${e.message}). Verifique se você clicou em "Run" no SQL Editor do Supabase.`
      });
    } finally {
      setIsSyncingCloudAdmin(false);
    }
  };

  // Carrega cadastros e métricas globais da nuvem ao abrir o site
  useEffect(() => {
    syncFromSupabaseCloud();
  }, []);

  // Atualiza automaticamente ao abrir o Painel Admin
  useEffect(() => {
    if (activeTab === 'admin' && currentUser?.role === 'admin') {
      syncFromSupabaseCloud();
    }
  }, [activeTab, currentUser]);

  // Persistência em localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOCTORS_KEY, JSON.stringify(registeredDoctors));
    } catch (e) {}
  }, [registeredDoctors]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_METRICS_KEY, JSON.stringify(metrics));
    } catch (e) {}
  }, [metrics]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch (e) {}
  }, [currentUser]);

  // Registra retorno automático do médico já identificado ao abrir o app/site novamente
  useEffect(() => {
    if (!currentUser || sessionTrackedRef.current) return;
    sessionTrackedRef.current = true;

    const todayKey = new Date().toISOString().split('T')[0];
    const lastVisitKey = `gynnews_last_visit_${currentUser.id}`;

    try {
      const lastRecordedDate = localStorage.getItem(lastVisitKey);
      if (lastRecordedDate !== todayKey) {
        localStorage.setItem(lastVisitKey, todayKey);

        const updatedUserForCloud = {
          ...currentUser,
          accessCount: (currentUser.accessCount || 0) + 1
        };

        setRegisteredDoctors((prev) =>
          prev.map((d) =>
            d.id === currentUser.id ? updatedUserForCloud : d
          )
        );

        const autoLog = {
          id: `log-auto-${Date.now()}`,
          user: currentUser.name,
          crm: `${currentUser.crm}-${currentUser.uf}`,
          action: 'Acesso direto via sessão salva / App',
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };

        setMetrics((prev) => ({
          ...prev,
          totalLogins: prev.totalLogins + 1,
          accessLogs: [autoLog, ...prev.accessLogs].slice(0, 100)
        }));

        pushDoctorToCloud(updatedUserForCloud);
        pushLogToCloud(autoLog, 'login');
      }
    } catch (e) {}
  }, [currentUser]);

  // Configuração PWA: ícone oficial bordô na tela inicial + modo tela cheia
  useEffect(() => {
    try {
      const iconUri = buildGynNewsAppIconDataUri();

      let appleIcon = document.querySelector("link[rel='apple-touch-icon']");
      if (!appleIcon) {
        appleIcon = document.createElement('link');
        appleIcon.rel = 'apple-touch-icon';
        document.head.appendChild(appleIcon);
      }
      appleIcon.href = iconUri;

      let favicon = document.querySelector("link[rel='icon']");
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
      }
      favicon.href = iconUri;

      const metaConfigs = [
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'GynNews' },
        { name: 'theme-color', content: '#8A1C34' }
      ];

      metaConfigs.forEach(({ name, content }) => {
        let tag = document.querySelector(`meta[name='${name}']`);
        if (!tag) {
          tag = document.createElement('meta');
          tag.name = name;
          document.head.appendChild(tag);
        }
        tag.content = content;
      });

      const manifestObj = {
        name: 'GynNews • Curadoria Científica GO',
        short_name: 'GynNews',
        description: 'Curadoria científica diária em Ginecologia e Obstetrícia',
        start_url: window.location.origin || '/',
        display: 'standalone',
        background_color: '#FAF8F6',
        theme_color: '#8A1C34',
        icons: [
          {
            src: iconUri,
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      };

      const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
      const manifestUrl = URL.createObjectURL(manifestBlob);

      let manifestLink = document.querySelector("link[rel='manifest']");
      if (!manifestLink) {
        manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        document.head.appendChild(manifestLink);
      }
      manifestLink.href = manifestUrl;

      const standaloneCheck =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsStandaloneApp(standaloneCheck);

      const handleBeforeInstallPrompt = (e) => {
        e.preventDefault();
        setDeferredInstallPrompt(e);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        URL.revokeObjectURL(manifestUrl);
      };
    } catch (e) {}
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
      return;
    }
    setIsInstallModalOpen(true);
  };

  // Agendamento automático das 18:00
  useEffect(() => {
    if (!currentUser) return;

    const checkEighteenOClockSchedule = () => {
      const now = new Date();
      const todayKey = now.toISOString().split('T')[0];

      if (now.getHours() === 18 && now.getMinutes() === 0 && lastAutoRunDateRef.current !== todayKey) {
        lastAutoRunDateRef.current = todayKey;
        fetchLivePubMedCuration(false);
        setMetrics((prev) => ({
          ...prev,
          accessLogs: [
            {
              id: `auto-${Date.now()}`,
              user: 'Agente Curador GynNews',
              crm: 'Ciclo 18:00',
              action: 'Reavaliação diária automática das revistas concluída',
              time: '18:00'
            },
            ...prev.accessLogs
          ]
        }));
      }
    };

    const intervalId = setInterval(checkEighteenOClockSchedule, 15000);
    return () => clearInterval(intervalId);
  }, [currentUser, journals]);

  const fetchLivePubMedCuration = async (silent = false) => {
    setIsSyncingFeed(true);
    if (!silent) {
      setSyncStatusMessage('Conectando às bases científicas e feeds PubMed de todas as revistas...');
    }

    try {
      const journalQueries = journals.map((j) => j.pubmedQuery).join(' OR ');

      const esearchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
        `(${journalQueries})`
      )}&retmode=json&retmax=50&sort=date`;

      const searchRes = await fetch(esearchUrl);
      const searchData = await searchRes.json();
      const idList = searchData?.esearchresult?.idlist || [];

      if (idList.length > 0) {
        const esummaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idList.join(
          ','
        )}&retmode=json`;

        const summaryRes = await fetch(esummaryUrl);
        const summaryData = await summaryRes.json();
        const resultObj = summaryData?.result || {};

        const liveArticles = idList
          .map((pmid) => {
            const item = resultObj[pmid];
            if (!item || !item.title) return null;

            const sourceLower = (item.source || '').toLowerCase();
            const fullJournalLower = (item.fulljournalname || '').toLowerCase();

            let matchedJournal = journals.find(
              (j) =>
                j.pubmedQuery.toLowerCase().includes(sourceLower) ||
                fullJournalLower.includes(j.name.toLowerCase().split('(')[0].trim().toLowerCase())
            );

            if (!matchedJournal) {
              if (sourceLower.includes('ultrasound') || sourceLower.includes('mfm')) {
                matchedJournal = journals.find((j) => j.area === 'Medicina Fetal e Ultrassonografia');
              } else if (sourceLower.includes('reprod') || sourceLower.includes('fertil')) {
                matchedJournal = journals.find((j) => j.area === 'Reprodução Humana');
              } else if (sourceLower.includes('oncol') || sourceLower.includes('cancer')) {
                matchedJournal = journals.find((j) => j.area === 'Oncologia Ginecológica');
              } else if (sourceLower.includes('menopaus') || sourceLower.includes('minim')) {
                matchedJournal = journals.find((j) => j.area === 'Endocrinologia, Climatério e Cirurgia');
              } else if (sourceLower.includes('bras') || sourceLower.includes('jbra')) {
                matchedJournal = journals.find((j) => j.area === 'Brasileiras');
              } else {
                matchedJournal = journals[0];
              }
            }

            const authorsList =
              item.authors && item.authors.length > 0
                ? item.authors
                    .slice(0, 3)
                    .map((a) => a.name)
                    .join(', ') + (item.authors.length > 3 ? ', et al.' : '')
                : 'Autores indexados no PubMed';

            const doiObj = (item.articleids || []).find((a) => a.idtype === 'doi');
            const doi = doiObj ? doiObj.value : `PMID: ${pmid}`;
            const articleUrl = doiObj
              ? `https://doi.org/${doiObj.value}`
              : `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;

            return {
              id: `pmid-${pmid}`,
              title: item.title.replace(/\.$/, ''),
              authors: authorsList,
              journal: matchedJournal ? matchedJournal.name : item.fulljournalname || item.source,
              area: matchedJournal ? matchedJournal.area : 'Gerais (Ginecologia e Obstetrícia)',
              pubDate: item.epubdate || item.pubdate || 'Publicação Recente • 18:00',
              doi,
              url: articleUrl,
              isOpenAccess: matchedJournal?.id === 'rbgo' || matchedJournal?.id === 'hropen'
            };
          })
          .filter(Boolean);

        if (liveArticles.length > 0) {
          let newItemsCount = 0;

          setArticles((prevArticles) => {
            const realPrevious = prevArticles.filter((a) => !a.id.startsWith('fb-'));
            const existingIds = new Set(realPrevious.map((a) => a.id));
            const brandNewArticles = liveArticles.filter((a) => !existingIds.has(a.id));
            newItemsCount = brandNewArticles.length;

            const updatedExisting = realPrevious.map((prevItem) => {
              const freshMatch = liveArticles.find((live) => live.id === prevItem.id);
              return freshMatch || prevItem;
            });

            const mergedArchive = [...brandNewArticles, ...updatedExisting].slice(
              0,
              MAX_ARCHIVED_ARTICLES
            );

            try {
              localStorage.setItem(STORAGE_ARTICLES_KEY, JSON.stringify(mergedArchive));
            } catch (e) {}

            return mergedArchive;
          });

          const now = new Date();
          const formattedTime = `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
          })}`;
          setLastSyncTime(formattedTime);
          setSyncStatusMessage(
            newItemsCount > 0
              ? `Curadoria atualizada: ${newItemsCount} novos artigos adicionados ao acervo.`
              : `Acervo sincronizado com sucesso (${liveArticles.length} artigos recentes verificados).`
          );
        }
      }
    } catch (error) {
      setSyncStatusMessage('Exibindo edição consolidada das 18:00.');
    } finally {
      setIsSyncingFeed(false);
      setTimeout(() => setSyncStatusMessage(''), 5000);
    }
  };

  // ==========================================================================
  // IDENTIFICAÇÃO SIMPLIFICADA SEM SENHA PARA MÉDICOS (SENHA APENAS PARA ADMIN)
  // ==========================================================================
  const handleDoctorIdentificationSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const normalizedEmail = formEmail.toLowerCase().trim();
    const cleanCrm = formCrm.replace(/\D/g, '');

    if (!normalizedEmail) {
      setAuthError('Por favor, informe seu e-mail profissional.');
      return;
    }

    // 1. Fluxo exclusivo da Administradora (Dra. Larissa) — exige senha
    if (normalizedEmail === ADMIN_EMAIL) {
      const adminRecord = registeredDoctors.find(
        (doc) => doc.email.toLowerCase().trim() === ADMIN_EMAIL
      ) || DEFAULT_DOCTORS[0];

      if (formPassword !== adminRecord.password) {
        setAuthError('Senha administrativa incorreta.');
        return;
      }

      const updatedAdmin = {
        ...adminRecord,
        accessCount: (adminRecord.accessCount || 0) + 1
      };

      setRegisteredDoctors((prev) =>
        prev.map((d) => (d.id === updatedAdmin.id ? updatedAdmin : d))
      );

      const adminLog = {
        id: `log-${Date.now()}`,
        user: updatedAdmin.name,
        crm: `${updatedAdmin.crm}-${updatedAdmin.uf}`,
        action: 'Acesso administrativo realizado',
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };

      setMetrics((prev) => ({
        ...prev,
        totalLogins: prev.totalLogins + 1,
        accessLogs: [adminLog, ...prev.accessLogs].slice(0, 100)
      }));

      await Promise.all([
        pushDoctorToCloud(updatedAdmin),
        pushLogToCloud(adminLog, 'login')
      ]);

      sessionTrackedRef.current = true;
      setCurrentUser(updatedAdmin);
      return;
    }

    // 2. Verifica se o médico já possui cadastro (local ou na nuvem) pelo E-mail ou CRM + UF
    let cloudMatch = null;
    try {
      const cloudMatches = await supabaseRequest(
        `gynnews_doctors?email=eq.${encodeURIComponent(normalizedEmail)}&limit=1`
      );
      if (Array.isArray(cloudMatches) && cloudMatches.length > 0) {
        const cm = cloudMatches[0];
        cloudMatch = {
          id: cm.id,
          name: cm.name,
          email: cm.email,
          password: '',
          crm: cm.crm,
          uf: cm.uf,
          rqe: cm.rqe || '',
          role: 'doctor',
          registeredAt: cm.registered_at || '',
          accessCount: Number(cm.access_count || 1)
        };
      }
    } catch (e) {}

    const existingDoctor =
      cloudMatch ||
      registeredDoctors.find(
        (doc) =>
          doc.email.toLowerCase().trim() === normalizedEmail ||
          (cleanCrm && doc.crm === cleanCrm && doc.uf === formUf)
      );

    if (existingDoctor) {
      const updatedDoctor = {
        ...existingDoctor,
        name: formName.trim() ? formName.trim() : existingDoctor.name,
        email: normalizedEmail,
        accessCount: (existingDoctor.accessCount || 0) + 1
      };

      setRegisteredDoctors((prev) => {
        const existsLocally = prev.some((d) => d.id === updatedDoctor.id);
        return existsLocally
          ? prev.map((d) => (d.id === updatedDoctor.id ? updatedDoctor : d))
          : [updatedDoctor, ...prev];
      });

      const loginLog = {
        id: `log-${Date.now()}`,
        user: updatedDoctor.name,
        crm: `${updatedDoctor.crm}-${updatedDoctor.uf}`,
        action: 'Acesso médico identificado (sem senha)',
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };

      setMetrics((prev) => ({
        ...prev,
        totalLogins: prev.totalLogins + 1,
        accessLogs: [loginLog, ...prev.accessLogs].slice(0, 100)
      }));

      await Promise.all([
        pushDoctorToCloud(updatedDoctor),
        pushLogToCloud(loginLog, 'login')
      ]);

      sessionTrackedRef.current = true;
      setCurrentUser(updatedDoctor);
      return;
    }

    // 3. Novo cadastro médico (Nome + CRM + UF + E-mail, sem senha)
    if (!formName.trim()) {
      setAuthError('Informe seu nome completo para concluir sua primeira identificação.');
      return;
    }

    if (cleanCrm.length < 4 || cleanCrm.length > 8) {
      setAuthError('Informe um número de CRM válido (somente números, entre 4 e 8 dígitos).');
      return;
    }

    const newDoctor = {
      id: `doc-${Date.now()}`,
      name: formName.trim(),
      email: normalizedEmail,
      password: '',
      crm: cleanCrm,
      uf: formUf,
      rqe: '',
      role: 'doctor',
      registeredAt: new Date().toLocaleDateString('pt-BR'),
      accessCount: 1
    };

    setRegisteredDoctors((prev) => {
      const nextDoctors = [newDoctor, ...prev];
      try {
        localStorage.setItem(STORAGE_DOCTORS_KEY, JSON.stringify(nextDoctors));
      } catch (e) {}
      return nextDoctors;
    });

    const registerLog = {
      id: `log-${Date.now()}`,
      user: newDoctor.name,
      crm: `${newDoctor.crm}-${newDoctor.uf}`,
      action: 'Novo cadastro médico validado',
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMetrics((prev) => {
      const nextMetrics = {
        ...prev,
        totalLogins: prev.totalLogins + 1,
        accessLogs: [registerLog, ...prev.accessLogs].slice(0, 100)
      };
      try {
        localStorage.setItem(STORAGE_METRICS_KEY, JSON.stringify(nextMetrics));
      } catch (e) {}
      return nextMetrics;
    });

    await Promise.all([
      pushDoctorToCloud(newDoctor),
      pushLogToCloud(registerLog, 'login')
    ]);

    sessionTrackedRef.current = true;
    setCurrentUser(newDoctor);
  };

  // ==========================================================================
  // RESUMIDOR DE PDF
  // ==========================================================================
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setPdfError('');
    setSummaryResult('');

    if (!file) return;

    if (file.type !== 'application/pdf') {
      setPdfError('Por favor, selecione exclusivamente um arquivo no formato PDF.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setPdfError('O arquivo PDF excede o limite de 15 MB para processamento rápido.');
      return;
    }

    setPdfFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result;
      const base64Content = resultStr.split(',')[1];
      setPdfBase64(base64Content);
    };
    reader.onerror = () => {
      setPdfError('Erro ao ler o arquivo PDF. Tente novamente.');
    };
    reader.readAsDataURL(file);
  };

  const generateScientificSummary = async () => {
    if (!pdfBase64 || !pdfFile) {
      setPdfError('Anexe um artigo científico em PDF antes de solicitar o resumo.');
      return;
    }

    setIsAnalyzingPdf(true);
    setPdfError('');
    setSummaryResult('');

    const apiKey = (() => {
      try {
        return import.meta.env.VITE_GEMINI_API_KEY || '';
      } catch (e) {
        return '';
      }
    })();

    if (!apiKey) {
      setPdfError(
        'Chave VITE_GEMINI_API_KEY não encontrada. Adicione-a em Settings > Environment Variables na Vercel e clique em Redeploy.'
      );
      setIsAnalyzingPdf(false);
      return;
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: 'Analise na íntegra este artigo científico em PDF anexado e produza o resumo rigorosamente estruturado conforme todas as diretrizes fornecidas.'
            },
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: pdfBase64
              }
            }
          ]
        }
      ],
      systemInstruction: {
        parts: [{ text: STRICT_SUMMARY_SYSTEM_PROMPT }]
      },
      generationConfig: {
        temperature: 0.15
      }
    };

    let attempt = 0;
    const maxRetries = 4;

    while (attempt < maxRetries) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (generatedText) {
          setSummaryResult(generatedText);
          const pdfLog = {
            id: `log-${Date.now()}`,
            user: currentUser.name,
            crm: `${currentUser.crm}-${currentUser.uf}`,
            action: `Gerou resumo de PDF: ${pdfFile.name.slice(0, 28)}...`,
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          };
          setMetrics((prev) => ({
            ...prev,
            pdfsSummarized: prev.pdfsSummarized + 1,
            accessLogs: [pdfLog, ...prev.accessLogs]
          }));
          pushLogToCloud(pdfLog, 'pdf');
          setIsAnalyzingPdf(false);
          return;
        } else {
          throw new Error('Resposta vazia do modelo');
        }
      } catch (err) {
        attempt++;
        if (attempt >= maxRetries) {
          setPdfError(
            'Não foi possível processar o PDF neste momento. Verifique se a chave VITE_GEMINI_API_KEY está configurada na Vercel e se o PDF possui texto selecionável.'
          );
          setIsAnalyzingPdf(false);
          return;
        }
        await new Promise((res) => setTimeout(res, Math.pow(2, attempt) * 1000));
      }
    }
  };

  const handleCopySummary = () => {
    if (!summaryResult) return;
    const cleanText = summaryResult.replace(/\*\*/g, '');
    navigator.clipboard.writeText(cleanText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleExportSummaryPdf = () => {
    if (!summaryResult) return;

    const htmlFormattedBody = summaryResult
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return '<div style="height: 8px;"></div>';

        const withBold = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        if (trimmed.includes('Resumo criado por inteligência artificial')) {
          const cleanNote = trimmed.replace(/\*\*/g, '');
          return `<div style="margin-top: 22px; padding: 12px 14px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; font-weight: 700; color: #1c1917; font-size: 12px;">${cleanNote}</div>`;
        }

        if (/^(📚|🎯|🔍|📊|💬|✅)/.test(trimmed)) {
          const cleanHeader = trimmed.replace(/\*\*/g, '');
          return `<h3 style="font-family: Georgia, serif; font-size: 15px; color: #4c0519; border-bottom: 1px solid #e7e5e4; padding-bottom: 4px; margin-top: 16px; margin-bottom: 6px;">${cleanHeader}</h3>`;
        }

        return `<p style="margin: 0 0 8px 0; line-height: 1.6; text-align: justify;">${withBold}</p>`;
      })
      .join('');

    const printWindow = window.open('', '_blank', 'width=900,height=750');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>GynNews - Resumo Científico</title>
        <style>
          @page { margin: 18mm; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #1c1917;
            font-size: 13px;
            margin: 0;
            padding: 0;
          }
          .header {
            border-bottom: 2px solid #881337;
            padding-bottom: 12px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .brand {
            font-family: Georgia, serif;
            font-size: 24px;
            font-weight: bold;
            color: #1c1917;
          }
          .brand span { color: #881337; }
          .subtitle {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #78716c;
            margin-top: 2px;
          }
          .meta-user {
            text-align: right;
            font-size: 11px;
            color: #57534e;
          }
          .footer {
            margin-top: 28px;
            padding-top: 12px;
            border-top: 1px solid #d6d3d1;
            font-size: 10.5px;
            color: #57534e;
            line-height: 1.5;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">Gyn<span>News</span></div>
            <div class="subtitle">Curadoria Científica em Ginecologia e Obstetrícia</div>
          </div>
          <div class="meta-user">
            <div>Gerado por: <strong>${currentUser.name}</strong> (CRM ${currentUser.crm}-${currentUser.uf})</div>
            <div>Data: ${new Date().toLocaleDateString('pt-BR')}</div>
          </div>
        </div>

        <div class="content">
          ${htmlFormattedBody}
        </div>

        <div class="footer">
          <div>
            Site criado por <strong>Larissa Bitencourt</strong> • CRM Bahia 24958 • RQE 14464 • RQE 14465 •
            <a href="https://www.instagram.com/dralarissabitencourt/" style="color: #881337; text-decoration: none; font-weight: 600;">@dralarissabitencourt</a>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 250);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleArticleRedirect = (article) => {
    const clickLog = {
      id: `log-${Date.now()}`,
      user: currentUser.name,
      crm: `${currentUser.crm}-${currentUser.uf}`,
      action: `Acessou artigo original (${article.journal.split('(')[0].trim()})`,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    setMetrics((prev) => ({
      ...prev,
      articleClicks: prev.articleClicks + 1,
      accessLogs: [clickLog, ...prev.accessLogs]
    }));
    pushLogToCloud(clickLog, 'click');
  };

  const handleAddJournal = (e) => {
    e.preventDefault();
    if (!newJournalName.trim() || !newJournalUrl.trim()) return;

    const newEntry = {
      id: `journal-${Date.now()}`,
      name: newJournalName.trim(),
      area: newJournalArea,
      url: newJournalUrl.startsWith('http') ? newJournalUrl.trim() : `https://${newJournalUrl.trim()}`,
      pubmedQuery: newJournalQuery.trim() || `"${newJournalName.trim()}"[Journal]`,
      badge: 'Adicionada pela Curadoria'
    };

    setJournals((prev) => [...prev, newEntry]);
    setNewJournalName('');
    setNewJournalUrl('');
    setNewJournalQuery('');
  };

  const handleRemoveJournal = (id) => {
    setJournals((prev) => prev.filter((j) => j.id !== id));
  };

  const openPasswordModal = () => {
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmNewPasswordInput('');
    setPasswordFeedback({ type: '', text: '' });
    setIsPasswordModalOpen(true);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordFeedback({ type: '', text: '' });

    if (currentPasswordInput !== currentUser.password) {
      setPasswordFeedback({
        type: 'error',
        text: 'A senha atual informada está incorreta.'
      });
      return;
    }

    if (newPasswordInput.trim().length < 4) {
      setPasswordFeedback({
        type: 'error',
        text: 'A nova senha deve conter pelo menos 4 caracteres.'
      });
      return;
    }

    if (newPasswordInput !== confirmNewPasswordInput) {
      setPasswordFeedback({
        type: 'error',
        text: 'A confirmação da nova senha não coincide.'
      });
      return;
    }

    const updatedUser = { ...currentUser, password: newPasswordInput };
    setCurrentUser(updatedUser);
    setRegisteredDoctors((prev) =>
      prev.map((doc) => (doc.id === currentUser.id ? updatedUser : doc))
    );

    setPasswordFeedback({
      type: 'success',
      text: 'Senha atualizada com sucesso!'
    });

    setTimeout(() => {
      setIsPasswordModalOpen(false);
    }, 1500);
  };

  // ==========================================================================
  // TELA DE IDENTIFICAÇÃO MÉDICA SIMPLIFICADA (SEM SENHA PARA MÉDICOS)
  // ==========================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] text-stone-900 flex flex-col justify-between font-sans selection:bg-rose-200">
        <div className="bg-rose-950 text-rose-100 text-xs py-2 px-4 text-center tracking-wide">
          EDIÇÃO DIÁRIA • ATUALIZAÇÃO AUTOMÁTICA ÀS 18:00 • ACESSO EXCLUSIVO PARA MÉDICOS COM CRM ATIVO
        </div>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-xl shadow-stone-200/70 border border-stone-200/80 overflow-hidden">
            <div className="lg:col-span-6 bg-gradient-to-br from-rose-950 via-rose-900 to-stone-900 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-rose-700/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-rose-100 text-xs font-medium mb-8">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Inteligência Científica em Ginecologia e Obstetrícia</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-white mb-4">
                  Artigos das principais revistas científicas do mundo, selecionados para você todos os dias às 18h.
                </h1>
                <p className="text-rose-100/85 text-sm sm:text-base leading-relaxed mb-8">
                  Acompanhe em um único painel as publicações diárias do AJOG, Green Journal, BJOG, ISUOG, Human Reproduction, RBGO e outras 13 revistas de referência, além de gerar resumos científicos estruturados a partir de seus PDFs.
                </p>
              </div>

              <div className="space-y-4 border-t border-white/15 pt-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-white/10 text-amber-300 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Acesso Direto sem Senha</h3>
                    <p className="text-xs text-rose-200/80">
                      Identifique-se apenas uma vez com seu CRM e e-mail. Nos próximos acessos você entra direto.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-white/10 text-amber-300 mt-0.5">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Análise Rigorosa de PDFs</h3>
                    <p className="text-xs text-rose-200/80">
                      Extração fiel de metadados, resultados com p &lt; 0,05 e terminologia médica padronizada.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <div className="mb-6">
                <GynNewsLogo size="md" />
                <p className="text-stone-600 text-sm mt-3 leading-relaxed">
                  Identifique-se com seu <strong>CRM e e-mail profissional</strong> (sem precisar criar senha). Seu acesso ficará salvo neste dispositivo.
                </p>
              </div>

              {authError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleDoctorIdentificationSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    E-mail Profissional *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="medico@exemplo.com.br"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                  />
                </div>

                {isAdminEmailInput ? (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-amber-800 mb-1.5">
                      Senha Administrativa *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Digite sua senha de administradora"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-amber-800/20 focus:border-amber-800"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Nome Completo do(a) Médico(a) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Dra. Mariana Silva"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                          Número do CRM *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Somente números"
                          value={formCrm}
                          onChange={(e) => setFormCrm(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                          Estado (UF) *
                        </label>
                        <select
                          value={formUf}
                          onChange={(e) => setFormUf(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                        >
                          {ESTADOS_BR.map((uf) => (
                            <option key={uf} value={uf}>
                              {uf}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-rose-900 hover:bg-rose-800 text-white font-semibold text-sm shadow-md shadow-rose-900/15 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isAdminEmailInput ? 'Entrar no Painel Admin' : 'Entrar no GynNews'}</span>
                </button>
              </form>
            </div>
          </div>
        </main>

        <footer className="bg-white/80 border-t border-stone-200/80 py-5 px-4 text-center text-xs text-stone-500">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-medium text-stone-700">
            <span>
              Site criado por <strong>Larissa Bitencourt</strong> • CRM Bahia 24958 • RQE 14464 • RQE 14465
            </span>
            <span className="text-stone-300">•</span>
            <a
              href="https://www.instagram.com/dralarissabitencourt/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-rose-900 hover:text-rose-700 font-semibold transition-colors"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>@dralarissabitencourt</span>
            </a>
          </div>
        </footer>
      </div>
    );
  }

  // ==========================================================================
  // ÁREA LOGADA DO PORTAL
  // ==========================================================================
  const filteredArticles = articles.filter((art) => {
    const matchesArea = selectedArea === 'Todas as Áreas' || art.area === selectedArea;
    const matchesSearch =
      !searchQuery.trim() ||
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.journal.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.authors.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesArea && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAF8F6] text-stone-900 flex flex-col font-sans">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('curadoria')}
              className="text-left focus:outline-none"
            >
              <GynNewsLogo size="md" />
            </button>

            <nav className="hidden md:flex items-center gap-1 ml-4">
              <button
                onClick={() => setActiveTab('curadoria')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === 'curadoria'
                    ? 'bg-rose-50 text-rose-900 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Curadoria Diária</span>
              </button>

              <button
                onClick={() => setActiveTab('resumidor')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === 'resumidor'
                    ? 'bg-rose-50 text-rose-900 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Resumir PDF</span>
              </button>

              <button
                onClick={() => setActiveTab('revistas')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === 'revistas'
                    ? 'bg-rose-50 text-rose-900 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>Revistas Indexadas ({journals.length})</span>
              </button>

              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                    activeTab === 'admin'
                      ? 'bg-amber-50 text-amber-900 border border-amber-200/80 font-semibold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-amber-700" />
                  <span>Painel Admin</span>
                </button>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {!isStandaloneApp && (
              <button
                onClick={handleInstallAppClick}
                title="Instalar GynNews na tela inicial"
                className="p-2.5 rounded-xl text-rose-900 bg-rose-50/80 hover:bg-rose-100 border border-rose-200/80 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <Smartphone className="w-4 h-4" />
                <span className="hidden sm:inline">Instalar App</span>
              </button>
            )}

            <div className="hidden sm:flex flex-col items-end ml-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-stone-800">{currentUser.name}</span>
                {currentUser.role === 'admin' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    Admin
                  </span>
                )}
              </div>
              <span className="text-xs text-stone-500 font-medium">
                CRM {currentUser.crm}-{currentUser.uf} {currentUser.rqe ? `• ${currentUser.rqe}` : ''}
              </span>
            </div>

            {currentUser.role === 'admin' && (
              <button
                onClick={openPasswordModal}
                title="Alterar minha senha administrativa"
                className="p-2.5 rounded-xl text-stone-600 hover:text-rose-900 hover:bg-rose-50 border border-stone-200 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <KeyRound className="w-4 h-4" />
                <span className="hidden lg:inline">Alterar Senha</span>
              </button>
            )}

            <button
              onClick={() => {
                sessionTrackedRef.current = false;
                setCurrentUser(null);
              }}
              title="Trocar usuário / Sair"
              className="p-2.5 rounded-xl text-stone-500 hover:text-rose-800 hover:bg-rose-50 border border-stone-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-stone-700 hover:bg-stone-100 border border-stone-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 py-3 space-y-1">
            <button
              onClick={() => {
                setActiveTab('curadoria');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-rose-50 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-rose-800" />
              Curadoria Diária
            </button>
            <button
              onClick={() => {
                setActiveTab('resumidor');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-rose-50 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-rose-800" />
              Resumir PDF
            </button>
            <button
              onClick={() => {
                setActiveTab('revistas');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-rose-50 flex items-center gap-2"
            >
              <Globe className="w-4 h-4 text-rose-800" />
              Revistas Indexadas
            </button>
            {currentUser.role === 'admin' && (
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-amber-900 bg-amber-50/70 flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4 text-amber-700" />
                Painel Administrativo
              </button>
            )}
            {!isStandaloneApp && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleInstallAppClick();
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-900 bg-rose-50/60 flex items-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-rose-800" />
                Instalar Aplicativo no Celular
              </button>
            )}
            {currentUser.role === 'admin' && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openPasswordModal();
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-rose-50 flex items-center gap-2 border-t border-stone-100 mt-1 pt-2.5"
              >
                <KeyRound className="w-4 h-4 text-rose-800" />
                Alterar Senha
              </button>
            )}
          </div>
        )}
      </header>

      {/* Modal de Instalação como Aplicativo (PWA) */}
      {isInstallModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#8A1C34] flex items-center justify-center shadow-sm">
                  <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7">
                    <path d="M21 20H43L39.2 38.2C38.6 40.9 36.2 42.8 33.4 42.8H30.6C27.8 42.8 25.4 40.9 24.8 38.2L21 20Z" fill="#FFFFFF" />
                    <rect x="29.5" y="41.5" width="5" height="7.5" rx="2.2" fill="#FFFFFF" />
                    <path d="M22.5 22.5H17.5C13.8 22.5 11.5 25 11.5 28.5V31" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
                    <circle cx="11.5" cy="33.5" r="3.4" fill="#FFFFFF" />
                    <path d="M41.5 22.5H46.5C50.2 22.5 52.5 25 52.5 28.5V31" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
                    <circle cx="52.5" cy="33.5" r="3.4" fill="#FFFFFF" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    Instalar App GynNews
                  </h3>
                  <p className="text-xs text-stone-500">Acesso direto pela tela inicial em tela cheia</p>
                </div>
              </div>
              <button
                onClick={() => setIsInstallModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-stone-700">
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                <p className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                  No iPhone / iPad (Safari)
                </p>
                <p className="text-xs leading-relaxed">
                  1. Toque no ícone de <strong>Compartilhar</strong> (<Share className="w-3.5 h-3.5 inline text-rose-800" />) na barra inferior do Safari.
                </p>
                <p className="text-xs leading-relaxed">
                  2. Role para baixo e toque em <strong>“Adicionar à Tela de Início”</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                <p className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                  No Android (Chrome)
                </p>
                <p className="text-xs leading-relaxed">
                  1. Toque nos <strong>três pontinhos (⋮)</strong> no canto superior direito do navegador.
                </p>
                <p className="text-xs leading-relaxed">
                  2. Selecione <strong>“Instalar aplicativo”</strong> ou <strong>“Adicionar à tela inicial”</strong>.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsInstallModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Alteração de Senha (Admin) */}
      {isPasswordModalOpen && currentUser.role === 'admin' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-900">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    Alterar Senha Administrativa
                  </h3>
                  <p className="text-xs text-stone-500">{currentUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordFeedback.text && (
              <div
                className={`mt-4 p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                  passwordFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {passwordFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{passwordFeedback.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Senha Atual
                </label>
                <input
                  type="password"
                  required
                  placeholder="Digite sua senha atual"
                  value={currentPasswordInput}
                  onChange={(e) => setCurrentPasswordInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Nova Senha
                </label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo de 4 caracteres"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  required
                  placeholder="Repita a nova senha"
                  value={confirmNewPasswordInput}
                  onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold shadow-sm"
                >
                  Salvar Nova Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'curadoria' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-900 text-xs font-semibold mb-3 border border-rose-200/60">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Edição Consolidada • Ciclo Diário 18:00 ({lastSyncTime})</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                  Boletim Científico em Ginecologia e Obstetrícia
                </h1>
                <p className="text-stone-600 text-sm mt-1.5 max-w-2xl">
                  Monitoramento contínuo de {journals.length} periódicos internacionais e brasileiros indexados via PubMed e feeds oficiais. Clique em qualquer publicação para acessar a íntegra no portal da revista.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  onClick={() => fetchLivePubMedCuration(false)}
                  disabled={isSyncingFeed}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncingFeed ? 'animate-spin' : ''}`} />
                  <span>{isSyncingFeed ? 'Varrendo Periódicos...' : 'Atualizar Feed Agora'}</span>
                </button>

                <button
                  onClick={() => setActiveTab('resumidor')}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Resumir PDF</span>
                </button>
              </div>
            </div>

            {syncStatusMessage && (
              <div className="mt-4 pt-3 border-t border-stone-100 text-xs text-emerald-700 font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{syncStatusMessage}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {AREAS_LIST.map((area) => {
                const count =
                  area === 'Todas as Áreas'
                    ? articles.length
                    : articles.filter((a) => a.area === area).length;
                return (
                  <button
                    key={area}
                    onClick={() => setSelectedArea(area)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                      selectedArea === area
                        ? 'bg-rose-900 text-white border-rose-900 shadow-sm'
                        : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
                    }`}
                  >
                    {area} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar tema, autor ou revista..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
              />
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
              <BookOpen className="w-10 h-10 text-stone-300 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-stone-800">
                Nenhum artigo encontrado nesta seleção
              </h3>
              <p className="text-sm text-stone-500 mt-1">
                Tente selecionar outra especialidade ou limpar o termo de busca.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="group bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-rose-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-semibold">
                        {article.area}
                      </span>
                      {article.isOpenAccess && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold">
                          Acesso Aberto
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-1.5">
                      {article.journal}
                    </div>

                    <h2 className="font-serif text-lg font-bold text-stone-900 leading-snug group-hover:text-rose-900 transition-colors mb-3">
                      {article.title}
                    </h2>

                    <p className="text-xs text-stone-500 mb-4">{article.authors}</p>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                    <div className="text-[11px] text-stone-400">
                      <div>{article.pubDate}</div>
                      <div className="font-mono mt-0.5">{article.doi}</div>
                    </div>

                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleArticleRedirect(article)}
                      className="px-4 py-2 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
                    >
                      <span>Ler na Revista</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      )}

      {activeTab === 'resumidor' && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-900 text-xs font-semibold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Análise Científica Estruturada • Fidelidade Integral</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                  Resumo Inteligente de Artigos em PDF
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Faça o upload do artigo baixado da revista. O sistema extrai os metadados originais e gera uma síntese médica padronizada com rigor metodológico e estatístico (p &lt; 0,05).
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-rose-700 bg-stone-50/70 hover:bg-rose-50/30 rounded-2xl p-8 text-center cursor-pointer transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-stone-200 flex items-center justify-center mx-auto mb-3 text-rose-800">
                  <UploadCloud className="w-6 h-6" />
                </div>

                {pdfFile ? (
                  <div>
                    <p className="text-sm font-bold text-stone-900">{pdfFile.name}</p>
                    <p className="text-xs text-stone-500 mt-1">
                      {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB • Clique para substituir o arquivo
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-semibold text-stone-800">
                      Clique aqui para selecionar o artigo científico em PDF
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Suporta artigos completos de periódicos internacionais e nacionais (até 15 MB)
                    </p>
                  </div>
                )}
              </div>

              {pdfError && (
                <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                  <span>{pdfError}</span>
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/70">
                <div className="text-xs text-stone-600 space-y-1">
                  <p className="font-semibold text-stone-800">Diretrizes aplicadas automaticamente:</p>
                  <p>
                    • Extração de Título original, Autores, Data, Revista, DOI e Link • Estrutura: 📚 Introdução, 🎯 Objetivo, 🔍 Metodologia, 📊 Resultados (p &lt; 0,05), 💬 Discussão em texto corrido e ✅ Conclusão.
                  </p>
                </div>

                <button
                  onClick={generateScientificSummary}
                  disabled={!pdfFile || isAnalyzingPdf}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-rose-900 hover:bg-rose-800 disabled:bg-stone-300 text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 shrink-0"
                >
                  {isAnalyzingPdf ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analisando na íntegra...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      <span>Gerar Resumo Padronizado</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {summaryResult && (
              <div className="mt-10 pt-8 border-t border-stone-200">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
                    Síntese Científica Gerada
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopySummary}
                      className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Texto</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleExportSummaryPdf}
                      className="px-4 py-2 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar PDF</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#FCFBF9] border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-inner">
                  <FormattedSummaryRenderer text={summaryResult} />
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {activeTab === 'revistas' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
              Fontes Científicas e Periódicos Monitorados
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Relação organizada por área temática segundo o ranking SCImago e diretrizes da curadoria editorial do GynNews.
            </p>
          </div>

          <div className="space-y-8">
            {AREAS_LIST.filter((a) => a !== 'Todas as Áreas').map((area) => {
              const areaJournals = journals.filter((j) => j.area === area);
              if (areaJournals.length === 0) return null;

              return (
                <section key={area} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm">
                  <div className="flex items-center gap-3 mb-5 pb-3 border-b border-stone-100">
                    <div className="p-2 rounded-xl bg-rose-50 text-rose-900">
                      <Award className="w-5 h-5" />
                    </div>
                    <h2 className="font-serif text-xl font-bold text-stone-900">{area}</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {areaJournals.map((j) => (
                      <a
                        key={j.id}
                        href={j.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-4 rounded-2xl border border-stone-200 hover:border-rose-300 bg-stone-50/40 hover:bg-rose-50/20 transition-all flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-semibold text-stone-600">
                              {j.badge}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-stone-400 group-hover:text-rose-800" />
                          </div>
                          <h3 className="font-semibold text-sm text-stone-900 group-hover:text-rose-900 leading-snug">
                            {j.name}
                          </h3>
                        </div>
                        <span className="text-[11px] text-stone-400 mt-3 truncate">{j.url}</span>
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      )}

      {activeTab === 'admin' && currentUser.role === 'admin' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Administração & Governança Médica
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Painel de Controle • Dra. Larissa
              </h1>
            </div>

            <button
              onClick={() => syncFromSupabaseCloud(true)}
              disabled={isSyncingCloudAdmin}
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center justify-center gap-2 self-start sm:self-auto shadow-sm disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloudAdmin ? 'animate-spin' : ''}`} />
              <span>{isSyncingCloudAdmin ? 'Sincronizando Nuvem...' : 'Sincronizar Cadastros da Nuvem'}</span>
            </button>
          </div>

          {cloudSyncFeedback.text && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2 border ${
                cloudSyncFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {cloudSyncFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              )}
              <span>{cloudSyncFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between text-stone-500 mb-2">
                <span className="text-xs font-semibold uppercase">Médicos Cadastrados</span>
                <Users className="w-4 h-4 text-rose-800" />
              </div>
              <div className="text-3xl font-serif font-bold text-stone-900">{registeredDoctors.length}</div>
              <p className="text-xs text-emerald-700 mt-1">100% validados com CRM + UF</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between text-stone-500 mb-2">
                <span className="text-xs font-semibold uppercase">Total de Acessos</span>
                <Activity className="w-4 h-4 text-rose-800" />
              </div>
              <div className="text-3xl font-serif font-bold text-stone-900">{metrics.totalLogins}</div>
              <p className="text-xs text-stone-500 mt-1">Sessões autenticadas na plataforma</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between text-stone-500 mb-2">
                <span className="text-xs font-semibold uppercase">Cliques em Artigos</span>
                <ExternalLink className="w-4 h-4 text-rose-800" />
              </div>
              <div className="text-3xl font-serif font-bold text-stone-900">{metrics.articleClicks}</div>
              <p className="text-xs text-stone-500 mt-1">Redirecionamentos para revistas</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between text-stone-500 mb-2">
                <span className="text-xs font-semibold uppercase">PDFs Resumidos</span>
                <FileText className="w-4 h-4 text-rose-800" />
              </div>
              <div className="text-3xl font-serif font-bold text-stone-900">{metrics.pdfsSummarized}</div>
              <p className="text-xs text-stone-500 mt-1">Sínteses geradas sem custo</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-stone-900 mb-4">
                Base de Médicos Cadastrados (CRM & Estado)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-500">
                      <th className="py-3 px-2">Profissional</th>
                      <th className="py-3 px-2">CRM / UF</th>
                      <th className="py-3 px-2">E-mail</th>
                      <th className="py-3 px-2 text-right">Acessos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                    {registeredDoctors.map((doc) => (
                      <tr key={doc.id} className="hover:bg-stone-50/80">
                        <td className="py-3 px-2 font-medium text-stone-900">{doc.name}</td>
                        <td className="py-3 px-2">
                          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-900 font-semibold text-xs">
                            {doc.crm}-{doc.uf}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-stone-500 text-xs">{doc.email}</td>
                        <td className="py-3 px-2 text-right font-semibold text-stone-800">{doc.accessCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-5 border-t border-stone-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                  Auditoria de Atividades Recentes
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {metrics.accessLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-stone-50"
                    >
                      <div>
                        <span className="font-semibold text-stone-800">{log.user}</span>{' '}
                        <span className="text-stone-400">({log.crm})</span> —{' '}
                        <span className="text-stone-600">{log.action}</span>
                      </div>
                      <span className="text-stone-400 shrink-0 ml-2">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-stone-900 mb-4">
                Gerenciar Fontes da Curadoria
              </h2>

              <form onSubmit={handleAddJournal} className="space-y-3 mb-6 p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
                <p className="text-xs font-semibold text-stone-700">Adicionar Novo Periódico</p>
                <input
                  type="text"
                  required
                  placeholder="Nome da Revista (ex: Climacteric)"
                  value={newJournalName}
                  onChange={(e) => setNewJournalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
                <select
                  value={newJournalArea}
                  onChange={(e) => setNewJournalArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                >
                  {AREAS_LIST.filter((a) => a !== 'Todas as Áreas').map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="URL oficial da revista"
                  value={newJournalUrl}
                  onChange={(e) => setNewJournalUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder='Filtro PubMed (opcional, ex: "Climacteric"[Journal])'
                  value={newJournalQuery}
                  onChange={(e) => setNewJournalQuery(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Incluir na Curadoria das 18:00</span>
                </button>
              </form>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {journals.map((j) => (
                  <div
                    key={j.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-stone-100 hover:bg-stone-50 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-800 truncate">{j.name}</p>
                      <p className="text-[10px] text-stone-500">{j.area}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveJournal(j.id)}
                      title="Remover revista"
                      className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      <footer className="bg-white border-t border-stone-200 mt-12 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-stone-700">
            <Stethoscope className="w-4 h-4 text-rose-800 shrink-0" />
            <span>
              Site criado por <strong className="text-stone-900">Larissa Bitencourt</strong>, CRM Bahia 24958, RQE 14464 e RQE 14465.
            </span>
            <span className="text-stone-300 hidden sm:inline">•</span>
            <a
              href="https://www.instagram.com/dralarissabitencourt/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-rose-900 hover:text-rose-700 font-semibold transition-colors"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>@dralarissabitencourt</span>
            </a>
          </div>
          <div className="text-stone-400 shrink-0">
            Atualização automática às 18:00 • Uso exclusivo para médicos
          </div>
        </div>
      </footer>
    </div>
  );
}
