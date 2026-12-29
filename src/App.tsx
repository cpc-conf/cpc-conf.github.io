import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { readings, type Language, type Pair } from './conference'
import logo from './assets/logo.png'
import './index.css'

const invitedSpeakers: { name: Pair; photo?: string; affiliation?: Pair; title?: Pair; position?: string }[] = [
  { name: ['谷口忠大', 'Tadahiro Taniguchi'], affiliation: ['京都大学 大学院情報学研究科', 'Graduate School of Informatics, Kyoto University'], photo: '/speakers/taniguchi.jpg', position: 'center top' },
  { name: ['鈴木大地', 'Daichi G. Suzuki'], affiliation: ['筑波大学 生命環境系', 'Faculty of Life and Environmental Sciences, University of Tsukuba'], photo: '/speakers/suzuki.jpg', position: 'center 30%' },
  { name: ['堀井隆斗', 'Takato Horii'], affiliation: ['大阪大学 大学院基礎工学研究科', 'Graduate School of Engineering Science, The University of Osaka'], photo: 'https://www.takatohorii.jp/media/authors/me_hu_f31ad100b82dd6a8.jpg' },
  { name: ['橋本幸士', 'Koji Hashimoto'], affiliation: ['京都大学 大学院理学研究科', 'Graduate School of Science, Kyoto University'], photo: '/speakers/hashimoto.jpg' },
  { name: ['林祐輔', 'Yusuke Hayashi'], affiliation: ['AIアライメントネットワーク', 'AI Alignment Network'], photo: '/speakers/hayashi.jpg' },
  { name: ['島崎秀昭', 'Hideaki Shimazaki'], affiliation: ['京都大学 大学院情報学研究科', 'Graduate School of Informatics, Kyoto University'], photo: '/speakers/shimazaki.jpg' },
  { name: ['谷口彰', 'Akira Taniguchi'], affiliation: ['九州工業大学 大学院情報工学研究院', 'Kyushu Institute of Technology'], photo: '/speakers/taniguchi-akira.jpg' },
  { name: ['金孝竜', 'Koryu Kin'], affiliation: ['順天堂大学 医学部', 'Faculty of Medicine, Juntendo University'], photo: '/speakers/kin.jpg' },
  { name: ['平井靖史', 'Yasushi Hirai'], affiliation: ['慶應義塾大学 文学部', 'Faculty of Letters, Keio University'], photo: '/speakers/hirai.jpg' },
  { name: ['谷島貫太', 'Kanta Tanishima'], affiliation: ['二松学舎大学 文学部', 'Faculty of Literature, Nishogakusha University'], photo: '/speakers/tanishima.jpg' },
  { name: ['石川竜一郎', 'Ryuichiro Ishikawa'], affiliation: ['早稲田大学 国際学術院', 'Faculty of International Research and Education, Waseda University'], photo: '/speakers/ishikawa.jpg' },
  { name: ['山中司', 'Tsukasa Yamanaka'], affiliation: ['立命館大学 生命科学部', 'College of Life Sciences, Ritsumeikan University'] },
  { name: ['土畑重人', 'Shigeto Dobata'], affiliation: ['東京大学 大学院総合文化研究科', 'Graduate School of Arts and Sciences, The University of Tokyo'] },
  { name: ['田中友香理', 'Yukari Tanaka'], affiliation: ['京都大学 大学院教育学研究科', 'Graduate School of Education, Kyoto University'] },
  { name: ['中村友昭', 'Tomoaki Nakamura'], affiliation: ['電気通信大学 大学院情報理工学研究科', 'Graduate School of Informatics and Engineering, The University of Electro-Communications'] },
  { name: ['宮下太陽', 'Taiyo Miyashita'], affiliation: ['日本総合研究所', 'The Japan Research Institute'] },
]

// Related talks on YouTube (Japanese unless noted).
const relatedVideos: { title: Pair; note: Pair; url: string }[] = [
  { title: ['集合的予測符号化仮説とその先へ', 'Collective predictive coding hypothesis and beyond'], note: ['谷口忠大 · 講演', 'Tadahiro Taniguchi · talk'], url: 'https://www.youtube.com/watch?v=i9EHqfo-N90' },
  { title: ['#15 原子たちの会話から秩序が創発する ～物理学 meets CPC～', '#15 Order emerging from conversations among atoms: physics meets CPC'], note: ['記号創発クロストーク · ゲスト：橋本幸士', 'Symbol Emergence Crosstalk · guest: Koji Hashimoto · in Japanese'], url: 'https://www.youtube.com/watch?v=Iqsd0XWGCwo' },
  { title: ['#16 アテンションが“世界”をつくる ～『アテンション資本論』をめぐって～', '#16 Attention makes the “world”: on Attention Capitalism'], note: ['記号創発クロストーク · ゲスト：谷島貫太', 'Symbol Emergence Crosstalk · guest: Kanta Tanishima · in Japanese'], url: 'https://www.youtube.com/watch?v=_Kb9rKpF2OU' },
  { title: ['#4-1 時間と記憶の哲学とAI～生成する学際対話【前編】', '#4-1 Philosophy of time and memory, and AI (part 1)'], note: ['記号創発クロストーク · ゲスト：平井靖史', 'Symbol Emergence Crosstalk · guest: Yasushi Hirai · in Japanese'], url: 'https://www.youtube.com/watch?v=GbYTeWmf5xo' },
  { title: ['#1 なぜAIに感情が必要なのか', '#1 Why does AI need emotions?'], note: ['記号創発クロストーク · ゲスト：堀井隆斗', 'Symbol Emergence Crosstalk · guest: Takato Horii · in Japanese'], url: 'https://www.youtube.com/watch?v=tA4zZP2fA-o' },
]

// The contact address is decoded only when a visitor asks for it, so it never appears as plain text in the source.
const contactCodes = [116, 118, 106, 53, 115, 112, 104, 116, 110, 71, 111, 106, 104, 108, 121, 123, 124, 118, 53, 110, 121, 108, 116, 108, 53, 115, 118, 105, 116, 128, 122]
// 問い合わせフォームのURL。決まるまで空のまま（空なら従来の表示）。
const inquiryFormUrl = 'https://forms.gle/2sDeYbpaZcxXHRex5'
const contactAddress = () => String.fromCharCode(...contactCodes.map((c) => c - 7).reverse())

const subtitle = ['集合的予測符号化と記号創発システム', 'Conference on Collective Predictive Coding and Symbol Emergence Systems'] as const
const venue = ['京都大学 吉田キャンパス 総合研究8号館 3階 NSホール', 'NS Hall, 3rd Floor, Research Building No. 8, Kyoto University, Kyoto, Japan'] as const
const venueShort = ['京都大学 NSホール', 'NS Hall, Kyoto University, Japan'] as const
const initialLang = (): Language => {
  const value = new URLSearchParams(location.search).get('lang')
  return value === 'ja' || value === 'en' ? value : location.pathname.endsWith('/en.html') ? 'en' : 'ja'
}

// Corresponding Bézier points turn the cell membrane into a speech bubble.
const cell = [-49,0,-52,-26,-34,-50,-7,-49,23,-48,46,-39,49,-9,53,12,44,28,31,38,28,40,25,42,22,43,18,45,14,46,10,47,-19,54,-46,34,-49,0]
const bubble = [-56,0,-56,-27,-31,-43,0,-43,33,-43,56,-25,56,0,56,14,48,25,35,33,36,41,41,49,48,54,34,54,21,49,13,42,-22,47,-56,29,-56,0]
const palette = ['#dee1e4','#cbd1d5','#ffccbc','#f04421','none','none']
const rows = ['1402104','0241051','1052430','0410241','2145023','4013204','0510421','1241050','4023104']
function shapePath(t: number) {
  const points = cell.map((v, i) => v + (bubble[i] - v) * t)
  return `M${points.slice(0, 2)} C${points.slice(2)}Z`
}

function CoverArt() {
  return <div aria-hidden="true" className="relative h-[43vw] overflow-hidden md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[51%]">
    <svg className="absolute top-1/2 w-full -translate-y-1/2" viewBox="0 0 658 800">
      {rows.map((row, y) => [...row].map((tone, x) => {
        const t = Math.min(1, Math.max(0, (x - .5 + (y % 2) * .55) / 4.5))
        return <path key={`${y}-${x}`} d={shapePath(t)} transform={`translate(${47+100*x+46*(y%2)} ${400+92*(y-4)}) scale(${y%2 ? -.77 : .77} .77)`}
          fill={palette[Number(tone)]} stroke={tone==='4' ? '#bdc6cb' : tone==='5' ? '#f6a08a' : 'none'} strokeWidth="1.7" />
      }))}
    </svg>
  </div>
}

// A single strip of the cover motif: cells on the left become speech bubbles on the right.
const footerTones = '04104210421043105'
function FooterArt() {
  return <div aria-hidden="true" className="h-16 overflow-hidden border-b border-line sm:h-20">
    <svg className="h-full w-full" viewBox="0 0 1700 80" preserveAspectRatio="xMidYMid slice">
      {[...footerTones].map((tone, x) => <path key={x} d={shapePath(Math.min(1, x / (footerTones.length - 3)))}
        transform={`translate(${50 + x * 100} ${x % 2 ? 46 : 36}) scale(${x % 2 ? -.6 : .6} .6)`}
        fill={x === 13 ? '#f04421' : palette[Number(tone)]} stroke={tone === '4' ? '#bdc6cb' : tone === '5' ? '#f6a08a' : 'none'} strokeWidth="2.2" />)}
    </svg>
  </div>
}

function Band({ id, title, children, label }: { id: string; title: string; children: ReactNode; label?: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`} className="wrap py-12 sm:py-16">
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <h2 id={`${id}-title`} className="text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-semibold tracking-tight">{title}</h2>{label}
    </div>
    <div className="max-w-[48rem]">{children}</div>
  </section>
}

// Header items and the page sections that belong to each while scrolling.
const groups = [
  ['会議について','About',['welcome','conference-information']],
  ['プログラム','Program',['program']],
  ['発表募集','Submit',['call']],
  ['参加案内','Attend',['attend','faq']],
  ['主催・運営','Organizers',['organizers','archive']],
] as const

function Disclosure({ title, children, id }: { title: ReactNode; children: ReactNode; id?: string }) {
  return <details id={id} className="group border-t border-line last:border-b">
    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">{title}<span aria-hidden="true" className="me-1 size-2 shrink-0 rotate-45 border-b border-r border-current text-muted group-open:-rotate-[135deg]" /></summary>
    <div className="pb-5">{children}</div>
  </details>
}

function App() {
  const [lang, setLang] = useState(initialLang)
  const [target, setTarget] = useState(location.hash.slice(1))
  const [mobile, setMobile] = useState(false)
  const [contact, setContact] = useState('')
  const [current, setCurrent] = useState('')
  const header = useRef<HTMLElement>(null)
  const scrollAnchor = useRef<{ element: HTMLElement; top: number } | null>(null)
  const index = lang === 'ja' ? 0 : 1
  const tr = (ja: string, en: string) => lang === 'ja' ? ja : en
  const pick = (pair: Pair) => pair[index]
  const date = lang === 'ja' ? <><time dateTime="2027-03-26">2027年3月26日（金）</time>・<time dateTime="2027-03-27">27日（土）</time></> : <><time dateTime="2027-03-26">March 26 (Fri)</time> – <time dateTime="2027-03-27">27 (Sat), 2027</time></>

  useLayoutEffect(() => {
    document.documentElement.lang = lang
    const saved = scrollAnchor.current
    if (saved) {
      window.scrollBy(0, saved.element.getBoundingClientRect().top - saved.top)
      scrollAnchor.current = null
    }
  }, [lang])

  useLayoutEffect(() => {
    const navigate = () => { setTarget(location.hash.slice(1)); setLang(initialLang()) }
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMobile(false)
    }
    const spy = () => {
      const line = Math.max(140, innerHeight * 0.4)
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) return setCurrent(groups.at(-1)![2][0])
      const passed = groups.flatMap(([, , ids]) => ids.map(id => [id, ids[0]] as const))
        .map(([id, group]) => [document.getElementById(id)?.getBoundingClientRect().top ?? Infinity, group] as const)
        .filter(([top]) => top <= line).sort((a, b) => b[0] - a[0])[0]
      setCurrent(passed?.[1] ?? '')
    }
    spy()
    window.addEventListener('hashchange', navigate)
    window.addEventListener('scroll', spy, { passive: true })
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('scroll', spy)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])

  useLayoutEffect(() => {
    const el = document.getElementById(target)
    if (el instanceof HTMLDetailsElement) {
      el.open = true
      el.scrollIntoView()
    }
  }, [target])

  function switchLanguage(next: Language) {
    if (next === lang) return
    const current = Array.from(document.querySelectorAll<HTMLElement>('main section[id], main details[id]')).filter((el) => el.getClientRects().length && el.getBoundingClientRect().top <= 100).at(-1)
    if (current) scrollAnchor.current = { element: current, top: current.getBoundingClientRect().top }
    const url = new URL(location.href)
    url.searchParams.set('lang', next)
    history.replaceState(history.state, '', url)
    setLang(next)
  }

  function reading(item: (typeof readings)[number], showLanguage = false) {
    return <article key={item.url} className="min-w-0 pt-4">
      <p className="text-sm text-muted">{showLanguage && <strong>{item.lang === 'ja' ? '日本語' : 'English'} · </strong>}{pick(item.label)}</p>
      <a href={item.url} lang={item.lang} className="inline-flex min-h-11 items-center gap-2 py-2 font-semibold underline decoration-line underline-offset-4 hover:decoration-current"><span>{item.title}</span><span aria-hidden="true">↗</span></a>
      <p lang={item.lang} className="text-sm text-muted">{item.cite}</p>
    </article>
  }

  return <>
    <a className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-paper focus:p-3" href="#main">{tr('本文へ移動', 'Skip to content')}</a>
    <div id="top" />
    <header ref={header} className="sticky top-0 z-10 border-b border-line bg-paper"
      onKeyDown={e=>{if(e.key==='Escape') setMobile(false)}}
      onClick={e=>{
        const link=(e.target as HTMLElement).closest('a')
        if (!link) return
        setMobile(false)
        if(link.hash===location.hash){
          const el=document.getElementById(target)
          if(el instanceof HTMLDetailsElement) el.open=true
        }
      }}>
      <div className="wrap flex items-center gap-2 py-2">
        <a href="#top" className="mr-auto inline-flex min-h-11 shrink-0 items-center" aria-label={tr('CPC Conf 2027 トップへ', 'CPC Conf 2027, home')}><img src={logo} alt="CPC Conf 2027" width="704" height="240" className="w-[clamp(120px,34vw,150px)]" /></a>
        <nav id="navigation" aria-label={tr('サイト内ナビゲーション','Conference navigation')} className={`${mobile?'block':'hidden'} absolute inset-x-0 top-full max-h-[75dvh] overflow-auto border-y border-line bg-white px-[6%] shadow-md min-[56rem]:static min-[56rem]:block min-[56rem]:overflow-visible min-[56rem]:border-0 min-[56rem]:bg-transparent min-[56rem]:p-0 min-[56rem]:shadow-none`}>
        <ul className="flex flex-col min-[56rem]:flex-row min-[56rem]:gap-[clamp(1.25rem,2.6vw,2.75rem)]">
          {groups.map(([ja,en,ids])=>{
            const id = ids[0]
            const active = current === id
            return <li key={en} className="border-b border-line last:border-0 min-[56rem]:border-0">
              <a href={`#${id}`} aria-current={active ? 'page' : undefined} className={`flex min-h-12 items-center whitespace-nowrap text-[15px] min-[56rem]:min-h-11 ${active ? 'font-semibold text-ink min-[56rem]:underline min-[56rem]:decoration-2 min-[56rem]:underline-offset-[7px]' : 'font-medium text-muted hover:text-ink'}`}>{tr(ja,en)}</a>
            </li>
          })}
        </ul>
        </nav>
        <div className="flex shrink-0 items-center rounded-full border border-line p-0.5 text-xs min-[56rem]:ml-[clamp(1.25rem,2.6vw,2.75rem)] sm:text-sm" role="group" aria-label={tr('表示言語', 'Language')}>
          <button className="min-h-8 rounded-full px-2.5 text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white" lang="ja" aria-pressed={lang === 'ja'} onClick={() => switchLanguage('ja')}>日本語</button>
          <button className="min-h-8 rounded-full px-2.5 text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white" lang="en" aria-label="English" aria-pressed={lang === 'en'} onClick={() => switchLanguage('en')}>EN</button>
        </div>
        <button className="grid size-11 shrink-0 place-items-center min-[56rem]:hidden" aria-label={tr('メニュー','Menu')} aria-controls="navigation" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d={mobile?'M3 3L19 19M3 19L19 3':'M1 5H21M1 11H21M1 17H21'} stroke="currentColor" strokeWidth="1.7"/></svg>
        </button>
      </div>
    </header>

    <main id="main" className="min-h-[75vh]">
      <section id="cover" className="relative overflow-hidden bg-[#f6f7f8]">
        <div className="wrap py-9 md:py-[clamp(3rem,4.8vw,5.5rem)]">
          <div className="md:w-[48%]">
          <h1 className="-ml-[.045em] font-display text-[clamp(3rem,16vw,6rem)] font-[480] leading-[.95] tracking-[-.052em] md:text-[min(8.55vw,8.25rem)]">CPC Conf<br /><span className="text-[#eb3918]">2027</span></h1>
          <p className="mt-6 max-w-[24em] text-[clamp(1rem,1.58vw,1.5rem)] font-semibold leading-snug text-balance">{pick(subtitle)}</p>
          <p lang={lang === 'ja' ? 'en' : 'ja'} className="mt-1.5 max-w-[31em] text-[clamp(.875rem,1.17vw,1.125rem)] leading-snug text-balance text-muted">{subtitle[1-index]}</p>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[clamp(.95rem,1.27vw,1.25rem)]">
            <p className="font-semibold">{date}</p>
            <p className="font-medium">{pick(venueShort)}</p>
          </div>
          <p className="mt-2 text-sm text-muted">{tr('対面開催・参加無料・要登録', 'In person · Free admission · Registration required')}</p>
          </div>
        </div>
        <CoverArt />
      </section>

      <div className="wrap grid gap-y-14 py-12 sm:gap-y-16 sm:py-16">
        <section id="welcome" aria-labelledby="welcome-title" className="max-w-[48rem]">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2"><h2 id="welcome-title" className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-tight">{tr('開催にあたって', 'Welcome')}</h2></div>
          <p className="prose mb-4">{tr('異なる経験をもつ個体が相互作用を重ねるなかで、どのように言葉や概念が生まれ、共有されるのでしょうか。集合的予測符号化（Collective Predictive Coding, CPC）は、個体が経験から学ぶ過程と、集団のなかで記号が形成・更新される過程を結びつける仮説です。', 'How do words and concepts emerge and come to be shared among individuals with different experiences? The collective predictive coding (CPC) hypothesis connects learning from individual experience with the formation and revision of shared symbols in a group.')}{' '}<a href="#about-more" className="underline decoration-line underline-offset-4 hover:decoration-current">{tr('→ CPCについて', '→ About CPC')}</a></p>
          <div className="prose space-y-4">
                <p>{tr('本会議では、記号創発や言語進化、認知・ロボティクスの研究に加え、社会制度や科学における知識形成を扱う研究を持ち寄ります。数理モデル、シミュレーション、実験や観察、哲学的な分析を手がかりに、異なる分野で見られる現象のどこに共通の仕組みがあり、どこからは別の説明が必要になるのかを議論します。', 'The conference brings together work on symbol emergence, language evolution, cognition and robotics, along with research on social institutions and the formation of scientific knowledge. Using mathematical models, simulations, experiments, observations, and philosophical analysis, we will examine where the same mechanisms may explain phenomena across fields and where other explanations are needed.')}</p>
                <p>{tr('CPCの理論や応用に関する成果とともに、仮説の前提を問い直す研究や、既存の説明では捉えにくい事例も歓迎します。講演や発表を通じて知見を共有し、どのようなデータや実験があれば仮説を検討できるのか、次の研究課題を具体化する場にしたいと考えています。', 'We welcome work on CPC theory and applications, as well as studies that question its assumptions or examine cases that existing accounts struggle to explain. Through talks and contributed presentations, we aim to identify the observations and experiments needed to evaluate the hypothesis and to formulate questions for future research.')}</p>
                <p className="font-semibold">{tr('CPC Conf 2027 実行委員会', 'CPC Conf 2027 Organizing Committee')}</p>
              </div>
        </section>
      </div>

      <div className="bg-[#f6f7f8]">
        <Band id="conference-information" title={tr('開催概要', 'Conference overview')}>
          <dl className="facts">
            <div><dt>{tr('会期', 'Dates')}</dt><dd>{date}</dd></div>
            <div><dt>{tr('会場', 'Venue')}</dt><dd>{pick(venue)}</dd></div>
            <div><dt>{tr('開催形式', 'Format')}</dt><dd>{tr('対面開催・参加無料・要登録', 'In person · Free admission · Registration required')}</dd></div>
          </dl>
          <h3 id="dates" className="mt-8 mb-3 text-lg font-semibold">{tr('重要な日程', 'Important dates')}</h3>
          <dl className="facts">
            <div><dt>{tr('2026年12月下旬', 'Late December 2026')}</dt><dd>{tr('参加登録・発表募集の開始', 'Registration and call for presentations open')}</dd></div>
            <div><dt>{tr('2027年2月14日', 'February 14, 2027')}</dt><dd>{tr('発表の投稿締切', 'Submission deadline')}</dd></div>
            <div><dt>{tr('3月1日（予定）', 'March 1 (estimated)')}</dt><dd>{tr('採択通知（口頭発表／ポスター発表）', 'Notification of acceptance (oral or poster)')}</dd></div>
            <div><dt>{tr('3月19日', 'March 19')}</dt><dd>{tr('参加登録締切（定員あり）', 'Registration deadline (limited capacity)')}</dd></div>
            <div><dt>{tr('3月26日・27日', 'March 26–27')}</dt><dd>{tr('開催', 'Conference')}</dd></div>
          </dl>
        </Band>
      </div>

      <Band id="program" title={tr('プログラム・登壇者', 'Program & speakers')}>
        <div className="prose">
          <p className="font-bold">{tr('3月26日（金）・27日（土）｜京都大学', 'March 26 (Fri) & 27 (Sat) | Kyoto University')}</p>
          <p>{tr('招待講演、パネル、公募口頭発表、ポスター発表を予定しています。講演の日時と詳細は決まり次第お知らせします。', 'Invited talks, panels, contributed oral presentations, and poster sessions are planned. Talk times and details will be announced when confirmed.')}</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {([
            [['3月26日（金）', 'Day 1 · March 26 (Fri)'], [['オープニング・プレナリー講演', 'Opening and plenary talks'], ['招待講演', 'Invited talks'], ['公募の口頭発表', 'Contributed oral presentations'], ['ポスターのライトニングトーク', 'Poster lightning talks']]],
            [['3月27日（土）', 'Day 2 · March 27 (Sat)'], [['Bio-CPC スペシャルセッション', 'Bio-CPC special session'], ['招待講演', 'Invited talks'], ['公募の口頭発表', 'Contributed oral presentations'], ['ポスター発表', 'Poster session'], ['クロージング', 'Closing']]],
          ] as const).map(([day, items]) => <div key={day[1]} className="border-t-4 border-[#eb3918] bg-[#f6f7f8] p-5">
            <h3 className="font-semibold">{pick(day)}</h3>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-[15px]">{items.map((item) => <li key={item[1]}>{pick(item)}</li>)}</ul>
          </div>)}
        </div>
        <div className="mt-10">
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2"><h3 className="text-lg font-semibold">{tr('講演者一覧', 'Speakers')}</h3></div>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-10">
            {invitedSpeakers.map((speaker) => <li key={speaker.name[0]} className="min-w-0 border-t border-line pt-4">
              {speaker.photo && <img className="block aspect-square w-full max-w-[10rem] bg-[#f6f7f8] object-cover object-center grayscale-[20%]" style={speaker.position ? { objectPosition: speaker.position } : undefined} src={speaker.photo} alt="" width="160" height="160" loading="lazy" referrerPolicy="no-referrer" />}
              <h4 className="mt-3 text-[1.075rem] font-semibold leading-snug tracking-tight sm:text-xl">{pick(speaker.name)}</h4>
              {speaker.affiliation && <p className="mt-1 text-sm leading-snug text-muted" data-speaker-affiliation>{pick(speaker.affiliation)}</p>}
              {speaker.title && <p className="mt-2 text-sm font-medium leading-snug" lang="en">{pick(speaker.title)}</p>}
            </li>)}
          </ul>
          <p className="mt-8 text-lg font-semibold">{tr('ほか', 'and more')}</p>
        </div>
      </Band>

      <div className="bg-[#f6f7f8]">
      <Band id="call" title={tr('発表募集', 'Call for contributions')}>
        <div className="prose mb-6 space-y-4">
          <p>{tr("異なる経験をもつ個体は、相互作用を通じてどのように意味や知識、表象を共有していくのでしょうか。そして、共有された表象は、個々の認知や行動をどのように形づくるのでしょうか。", "How do individuals with different experiences develop shared meanings, knowledge, and representations through interaction? How do these shared representations, in turn, shape individual cognition and behavior?")}</p>
          <p>{tr("集合的予測符号化（CPC）仮説は、これらの問いに取り組むための理論的枠組みです。CPCを発展させる、検証する、あるいは批判的に問い直す、実証的・理論的・計算論的・哲学的な研究を募集します。CPCの枠組みを明示的に採用していなくても、関連する現象に別の理論的観点から取り組む研究も同様に歓迎します。", "The Collective Predictive Coding (CPC) hypothesis offers a theoretical framework for addressing these questions. We invite empirical, theoretical, computational, and philosophical contributions that develop, test, or challenge CPC. We equally welcome contributions that address related phenomena from alternative theoretical perspectives, even if they do not explicitly adopt the CPC framework.")}</p>
          <p>{tr("とくに、未解決の問いや限界、CPC仮説のさらなる発展を促しうる実証的知見を示す研究を歓迎します。", "We particularly encourage contributions that identify open questions, limitations, or empirical findings that may inspire further development of the CPC hypothesis.")}</p>
          <p>{tr("2027年2月14日 23:59（日本時間）までに、応募フォームからご提出ください。", "Submit your proposal via the submission form by February 14, 2027, 23:59 JST.")}</p>
          <p><a href="https://forms.gle/w11qMvmDFAxDxA5T9" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-ink px-4 font-semibold text-white hover:underline">{tr("応募フォーム", "Submission form")} <span aria-hidden="true">↗</span></a></p>
        </div>
        <div className="mb-6">
          <Disclosure id="call-topics" title={tr('募集するテーマ', 'Topics of interest')}>
            <div className="prose">
              <ul className="list-disc ps-5">
                <li>{tr("記号創発、言語進化、意味の社会的起源", "Symbol emergence, language evolution, and the social origins of meaning")}</li>
                <li>{tr("ロボティクスとマルチエージェントシステムにおける創発コミュニケーション", "Emergent communication in robotics and multi-agent systems")}</li>
                <li>{tr("大規模言語モデルと集合的世界モデル", "Large language models and collective world models")}</li>
                <li>{tr("社会的学習、集団意思決定、共有された感情のダイナミクス", "Social learning, collective decision-making, and the dynamics of shared emotions")}</li>
                <li>{tr("社会的相互作用における予測符号化、能動的推論、自由エネルギー原理", "Predictive coding, active inference, and the free energy principle in social interaction")}</li>
                <li>{tr("生物システムにおける集合的予測計算（Bio-CPC）", "Collective predictive computation in biological systems (Bio-CPC)")}</li>
                <li>{tr("集合的エージェンシーと表象に関する哲学的・記号論的観点", "Philosophical and semiotic perspectives on collective agency and representation")}</li>
                <li>{tr("人間・動物・人工システムにおける集合知、協調、自己組織化", "Collective intelligence, coordination, and self-organization in human, animal, and artificial systems")}</li>
                <li>{tr("社会的認知の発達的・身体的・情動的側面", "Developmental, embodied, and affective aspects of social cognition")}</li>
                <li>{tr("科学と社会における知識形成、文化進化、集合的推論", "Knowledge formation, cultural evolution, and collective inference in science and society")}</li>
              </ul>
            </div>
          </Disclosure>
          <Disclosure id="call-submit" title={tr('応募方法', 'How to submit')}>
            <div className="prose space-y-4">
              <p>{tr("著者の氏名と所属、英語のタイトル、約250語の英語の要旨を記入してください。要旨では、研究が本会議のテーマとどう関係するかを簡潔に説明してください。", "Please include the authors’ names and affiliations, a title in English, and an English abstract of approximately 250 words. In your abstract, briefly explain how your work relates to the conference themes.")}</p>
              <p>{tr("プレプリントや拡張要旨へのリンク（arXiv、Googleドキュメントなど）を任意で添えることができます。プログラム委員と参加者がアクセス申請なしで閲覧できる状態にしてください。", "You may also provide a link to a preprint or extended abstract (e.g., on arXiv or in Google Docs). Please ensure the Program Committee and attendees can view it without requesting access.")}</p>
              <p>{tr("本会議のテーマの議論に貢献する、独自の研究、既発表の研究、研究途上の成果、理論的な提案、ポジションペーパーを歓迎します。", "We welcome original research, previously published work, work in progress, theoretical proposals, and position papers that contribute to the discussion of the conference themes.")}</p>
              <p className="text-sm text-muted">{tr("注：CPC Conf 2027での要旨や発表は既発表とはみなしません。各投稿先の規定の範囲で、他の会議・論文誌への同時投稿も可能です。要旨の投稿とWebサイトでの公開が、その研究を投稿済みまたは投稿予定の他の会議・論文誌の規定に沿っていることを、著者ご自身でご確認ください。", "Note: We do not regard abstracts or presentations at CPC Conf 2027 as prior publication, and we allow simultaneous submission to other venues subject to their policies. Authors should ensure that the submission and public posting of their abstracts comply with the policies of any other venues to which the work has been or will be submitted.")}</p>
            </div>
          </Disclosure>
          <Disclosure id="call-presentations" title={tr('発表と参加', 'Presentations and participation')}>
            <div className="prose space-y-4">
              <p>{tr("本会議はどなたでも参加でき、対面で開催します。プログラムには招待講演とパネルディスカッションが含まれます。", "The conference is open to all and will take place in person. The program will include invited talks and panel discussions.")}</p>
              <p>{tr("公募発表はポスター発表を基本とします。プログラム委員が一部の投稿を、口頭発表（質疑を含む）に選出することがあります。", "Posters are the standard format for contributed presentations. The Program Committee may select some submissions for talks including Q&A.")}</p>
              <p>{tr("口頭発表は英語（推奨）または日本語で行えます。スライドは英語でお願いします。ポスター（A0縦）は原則英語でお願いします。", "Talks may be in English (preferred) or Japanese, with slides in English. Posters (A0, portrait) should generally be in English.")}</p>
              <p>{tr("ポスター発表者は両日ご参加いただき、3月26日に短いライトニングトークを行い、26日と27日の両日にポスター発表を行っていただく予定です。口頭発表に選ばれた方は、ポスター発表は必須ではありません。投稿時に、ポスター発表のみを希望することもできます。詳しくは", "Poster presenters are expected to attend both days, give a brief lightning talk on March 26, and present their posters on March 26 and 27. Selected oral presenters are not required to present a poster. Authors may indicate a preference for poster-only presentation. Please refer to the ")}<a href="#program" className="underline decoration-line underline-offset-4 hover:decoration-current">{tr("仮プログラム", "tentative program")}</a>{tr("をご覧ください。", " for details.")}</p>
              <p className="text-sm text-muted">{tr("注：謝金、旅費・宿泊費の支給はありません。", "Note: The conference provides no honoraria or funding for travel or accommodation.")}</p>
            </div>
          </Disclosure>
          <Disclosure id="copyright" title={tr('著作権', 'Copyright')}>
            <div className="prose">
              <p>{tr("投稿された要旨および発表資料の著作権は、著者またはその他の正当な権利者に帰属し、主催者への著作権の移転は生じません。著者は投稿により、採択された発表の題目、著者名、所属、要旨および任意で提供されたリンクを、CPC Conf 2027の主催者が公式Webサイトおよびプログラムに掲載することを、無償かつ非独占的に許諾するものとします。発表スライド、ポスターおよびリンク先の資料そのものは、別途許諾を得た場合を除き、主催者による転載・再配布の対象には含まれません。不採択の投稿は公開しません。第三者の著作物を使用する場合は、著者の責任において必要な許諾を得てください。", "Copyright in submitted abstracts and presentation materials remains with the authors or other rightful copyright holders. By submitting, authors grant the organizers of CPC Conf 2027 a royalty-free, non-exclusive license to publish the titles, author names, affiliations, abstracts, and optionally provided links of accepted presentations on the official conference website and in the program. Presentation slides, posters, and the materials themselves at linked destinations will not be reproduced or redistributed by the organizers without separate permission. Unaccepted submissions will not be published. Authors are responsible for obtaining any necessary permissions for third-party materials.")}</p>
            </div>
          </Disclosure>
        </div>
        <div className="prose">
          <dl className="facts">
            <div><dt>{tr("採択通知", "Notification of acceptance")}</dt><dd>{tr("2027年3月1日（予定）", "March 1, 2027 (estimated)")}</dd></div>
            <div><dt>{tr("問い合わせ", "Contact")}</dt><dd>{inquiryFormUrl
              ? <>{tr("プログラム委員（鈴木大地、堀井隆斗）へのお問い合わせは、", "For inquiries, please contact the Program Committee (Daichi Suzuki, Takato Horii) through the ")}<a href={inquiryFormUrl} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-current">{tr("問い合わせフォーム", "inquiry form")}</a>{tr("からお願いします。", ".")}</>
              : <>{tr("鈴木大地、堀井隆斗（プログラム委員）", "Daichi Suzuki, Takato Horii (Program Committee)")}<span className="ms-2 text-sm font-normal text-muted">{tr("連絡は", "Contact via ")}<a href="#contact" className="underline decoration-line underline-offset-4 hover:decoration-current">{tr("お問い合わせ欄", "the Contact section")}</a>{tr("から", "")}</span></>}</dd></div>
          </dl>
        </div>
      </Band>
      </div>

      <Band id="attend" title={tr('参加登録・会場', 'Registration & venue')}>
        <div className="prose mb-5">
          <p>{tr('参加無料・要登録（定員あり）。発表の有無にかかわらず参加登録できます。参加登録の締切は2027年3月19日です。', 'Admission is free and registration is required (limited capacity). You can register whether or not you present. The registration deadline is March 19, 2027.')}</p>
          <p><a href="https://forms.gle/PSkMoMRwj1H39ZVb6" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-ink px-4 font-semibold text-white no-underline hover:bg-[#eb3918]">{tr('参加登録フォーム', 'Registration form')} <span aria-hidden="true">↗</span></a></p>
          <p className="text-sm text-muted">{tr('当日は、講演の録画や写真撮影を行い、後日ウェブサイトやYouTube等で公開する場合があります。写りたくない方には配慮しますので、当日スタッフに遠慮なくお知らせください。', 'Talks may be recorded and photographs may be taken, and some of these may later be published online (e.g., on our website or YouTube). If you prefer not to appear, please feel free to let our staff know on the day, and we will accommodate your request.')}</p>
          <p className="font-semibold">{pick(venue)}</p>
        </div>
        <div className="prose">
          <p><a className="text-link" href={tr('https://www.kyoto-u.ac.jp/ja/access/campus/yoshida/map6r-y', 'https://www.kyoto-u.ac.jp/en/access/main-campus-map')} target="_blank" rel="noreferrer">{tr('会場へのアクセス（京都大学 本部・西部構内マップ、総合研究8号館は59番）', 'Access to the venue (Kyoto University Main Campus map; Research Bldg. No. 8 is No. 59)')} <span aria-hidden="true">↗</span></a></p>
          <p className="mt-2">{tr('会期は京都の観光シーズンと重なります。宿泊先は早めに確保されることをおすすめします。', 'The conference coincides with the tourist season in Kyoto. We recommend booking accommodation early.')}</p>
        </div>
      </Band>

      <section id="faq" aria-labelledby="faq-title" className="wrap pb-12 sm:pb-16">
        <h3 id="faq-title" className="mb-3 max-w-[48rem] text-lg font-semibold">{tr('よくある質問', 'Frequently asked questions')}</h3>
        <div className="max-w-[48rem]">
        <Disclosure id="faq-language" title={tr('発表や議論の言語は？', 'What languages will be used?')}>
          <p className="prose mt-2">{tr('発表は原則英語で、日本語での発表や議論も可能とする予定です。スライドとポスターは原則英語です。日本語で発表する場合も、スライドは英語でお願いします。', 'Presentations will generally be in English, with presentations and discussions in Japanese also expected to be possible. Slides and posters should generally be in English, including for talks given in Japanese.')}</p>
        </Disclosure>
        <Disclosure id="faq-support" title={tr('旅費・宿泊費の補助や謝金はありますか？', 'Will travel, accommodation, or honoraria be covered?')}>
          <p className="prose mt-2">{tr('招待登壇者を含め、旅費・宿泊費は各自でご負担いただく予定です。謝金のお支払いも予定していません。', 'All participants, including invited speakers, are expected to cover their own travel and accommodation costs. No honoraria are planned.')}</p>
        </Disclosure>
        </div>
      </section>

      <div className="bg-[#f6f7f8]">
      <Band id="organizers" title={tr('主催・運営', 'Organizers')}>
        <dl className="facts mt-3 mb-8">
          <div><dt>{tr('主催', 'Host')}</dt><dd>{tr('京都大学 大学院情報学研究科 谷口研究室', 'Taniguchi Laboratory, Graduate School of Informatics, Kyoto University')}</dd></div>
          <div><dt>{tr('実行委員長', 'General chair')}</dt><dd>{tr('谷口忠大', 'Tadahiro Taniguchi')}</dd></div>
          <div><dt>{tr('プログラム委員', 'Program committee')}</dt><dd>{tr('鈴木大地・堀井隆斗', 'Daichi Suzuki and Takato Horii')}</dd></div>
        </dl>
        <Disclosure id="archive" title={tr('アーカイブ・関連イベント', 'Archive & related events')}>
        <ul className="divide-y divide-line">
          {[2025, 2026].map((year) => <li key={year}><a className="text-link w-full justify-between" href={`https://sites.google.com/view/cpc-spring-camp-${year}/report`}>CPC Spring Camp {year} {tr('開催報告', 'Report')} <span aria-hidden="true">↗</span></a></li>)}
          <li><a className="text-link w-full justify-between" href="https://iwaiworkshop.github.io/">{tr('関連イベント', 'Related event')} · IWAI Kyoto <span aria-hidden="true">↗</span></a></li>
        </ul>
        </Disclosure>
      </Band>
      </div>
        <section id="about" aria-label={tr('CPCについて', 'About CPC')} className="wrap my-10 sm:my-12">
          <div className="max-w-[48rem]">
            <Disclosure id="about-more" title={tr('CPCについて', 'About CPC')}>
              <div className="prose space-y-4">
                <p>{tr('記号や言語の意味はどのように生まれ、共有されるのでしょうか。この問いは、記号接地問題（symbol grounding problem）として認知科学や人工知能で論じられてきたほか、言語ゲームや名付けゲーム（naming game）を用いた言語進化・創発コミュニケーションの研究、記号論、社会的認識論など、複数の分野で扱われてきました。記号創発ロボティクス（symbol emergence in robotics）は、ロボットが身体を通じた経験から概念や語彙を獲得し、他者との相互作用のなかで共有していく過程を、確率的生成モデルを用いて構成的に研究してきました。', 'How do the meanings of symbols and language emerge and come to be shared? This question has been discussed in cognitive science and artificial intelligence as the symbol grounding problem, and has also been addressed in studies of language evolution and emergent communication using language games and naming games, in semiotics, and in social epistemology. Symbol emergence in robotics has studied, constructively and with probabilistic generative models, how robots acquire concepts and vocabularies from embodied experience and come to share them through interaction with others.')}</p>
                <p>{tr('一方、神経科学では、脳を感覚入力を予測する生成モデルとして捉える予測符号化（predictive coding）や、知覚・行為・学習を変分自由エネルギーの最小化として統一的に記述する自由エネルギー原理（free-energy principle）が提案され、能動的推論（active inference）として展開されてきました。これらの理論は、主に個体の認知を対象としています。', 'In neuroscience, predictive coding views the brain as a generative model that predicts sensory input, and the free-energy principle describes perception, action, and learning in a unified way as the minimization of variational free energy, developed further as active inference. These theories have mainly addressed cognition in individuals.')}</p>
                <p>{tr('集合的予測符号化（Collective Predictive Coding, CPC）仮説は、これらの流れを結びつけ、予測符号化を個体から集団へと拡張する理論的枠組みです。各エージェントは環境との身体的な相互作用を通じて内部表現を形成し、その表現は他者との記号的な相互作用によって形づくられる共有された意味に依存します。確率的生成モデルとMetropolis–Hastings名付けゲームに基づく分析では、エージェントが分散的に行う記号のやりとりを、集団が共有する表現についての分散ベイズ推論とみなせることが示されています。CPC仮説はこの見方から、記号創発を社会全体での自由エネルギー原理として位置づけ、言語を集団が形成する世界のモデルとして捉えます。', 'The Collective Predictive Coding (CPC) hypothesis connects these lines of research and extends predictive coding from individuals to groups. Each agent forms internal representations through embodied interaction with its environment, and these representations depend on shared meanings formed through semiotic interaction with others. Analyses based on probabilistic generative models and the Metropolis–Hastings naming game show that the distributed exchange of symbols among agents can be understood as decentralized Bayesian inference over representations shared by the group. From this perspective, the CPC hypothesis frames symbol emergence in terms of a society-wide free-energy principle and regards language as a world model formed by the group.')}</p>
                <p>{tr('この見方は、言語進化や文化進化、集合知、人とAIの相互作用など、個体を超えた知の形成を扱う研究と接点をもちます。身体や感覚器官をもたない大規模言語モデルが世界について知っているように見える理由の説明や、科学における知識形成を集合的な推論として捉える試みなど、適用の範囲は広がりつつあります。同時に、どの現象にどこまで適用できるのか、どのような観察や実験によって検証できるのかは、開かれた問いとして残されています。', 'This view connects with research on knowledge formation beyond the individual, including language and cultural evolution, collective intelligence, and human–AI interaction. Its scope is widening, from explaining why large language models, which lack bodies and sensory organs, appear to know about the world, to treating knowledge formation in science as collective inference. At the same time, which phenomena it can explain, to what extent, and through what observations and experiments it can be tested remain open questions.')}</p>
              </div>
              <section id="readings" className="mt-6 border-t border-line pt-4" aria-labelledby="readings-title">
                <h3 id="readings-title" className="text-base font-semibold">{tr('主要参考文献', 'Selected readings')}</h3>
              <div className="grid gap-1">{readings.map((item) => reading(item, true))}</div>
              </section>
              <section id="videos" className="mt-6 border-t border-line pt-4" aria-labelledby="videos-title">
                <h3 id="videos-title" className="text-base font-semibold">{tr('関連講演動画', 'Related talks (video)')}</h3>
                <div className="grid gap-1">{relatedVideos.map((item) => <article key={item.url} className="min-w-0 pt-4">
                  <p className="text-sm text-muted">{pick(item.note)}</p>
                  <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 py-2 font-semibold underline decoration-line underline-offset-4 hover:decoration-current"><span>{pick(item.title)}</span><span aria-hidden="true">↗</span></a>
                </article>)}</div>
                <a className="text-link mt-3" href="https://www.youtube.com/playlist?list=PLZ3ERUqlfpWFOOyGYKMnFtWgpkP4-qVuG" target="_blank" rel="noreferrer">{tr('記号創発クロストーク（再生リスト）', 'Symbol Emergence Crosstalk (playlist, in Japanese)')} <span aria-hidden="true">↗</span></a>
              </section>
            </Disclosure>
          </div>
        </section>
        <section id="policies" aria-label={tr('プライバシーポリシー', 'Privacy Policy')} className="wrap mb-10 sm:mb-12">
          <div className="max-w-[48rem]">
            <Disclosure id="privacy" title={tr('プライバシーポリシー', 'Privacy Policy')}>
              <div className="prose space-y-3 text-[15px]">
                <p>{tr("CPC Conf 2027 実行委員会（以下「主催者」）は、発表応募と参加登録で提供いただいた個人情報を、次のとおり取り扱います。", "The CPC Conf 2027 Organizing Committee handles personal information provided through the submission and registration forms as follows.")}</p>
                <p><strong>{tr("1. 取得する情報：", "1. Information we collect:")}</strong> {tr("氏名、所属、メールアドレス、発表の題目・要旨、その他フォームに入力された情報、当日撮影する場合がある写真・映像、お問い合わせのメールに記載された情報", "name, affiliation, email address, presentation title and abstract, any other information entered in the forms, photographs and video that may be taken at the event, and information included in inquiries sent to us by email.")}</p>
                <p><strong>{tr("2. 利用目的：", "2. Purposes:")}</strong> {tr("発表の審査と結果の通知、プログラムの作成と公開、参加の受付と当日の運営、会議に関する連絡、お問い合わせへの回答、会議の記録と広報、個人を特定しない形での参加者数等の集計", "reviewing submissions and notifying authors; preparing and publishing the program; managing registration and running the event; contacting you about the conference; responding to inquiries; recording and publicizing the conference; and compiling statistics that do not identify individuals.")}</p>
                <p><strong>{tr("3. 公開する情報：", "3. Information we publish:")}</strong> {tr("採択された発表の題目、著者名、所属、要旨および任意で提供されたリンクは、ウェブサイトとプログラムに掲載します。メールアドレスは公開しません。", "for accepted contributions, the title, author names, affiliations, abstract, and any link provided will appear on the website and in the program. Email addresses will not be published.")}</p>
                <p><strong>{tr("4. 共有と提供：", "4. Sharing:")}</strong> {tr("取得した情報は、運営に必要な範囲で、実行委員とプログラム委員（主催者以外の機関に所属する者を含む）が共有します。法令に基づく場合を除き、本人の同意なくそれ以外の第三者に提供しません。", "information is shared, as needed to run the conference, among the organizing and program committee members, including members at other institutions. We will not provide it to other third parties without your consent, except as required by law.")}</p>
                <p><strong>{tr("5. 外部サービス：", "5. External services:")}</strong> {tr("受付にはGoogle LLC（米国）のGoogleフォームとGmailを利用します。データは日本国外のサーバに保存されることがあります。", "we use Google Forms and Gmail, provided by Google LLC (USA). Data may be stored on servers outside Japan.")}</p>
                <p><strong>{tr("6. 管理：", "6. Management:")}</strong> {tr("閲覧できる者を運営担当者に限定し、利用目的に必要な期間を過ぎた情報は削除します。3で公開した情報は、記録として掲載を続けることがあります。", "access is limited to those running the conference, and information is deleted once it is no longer needed for the purposes above. Information published under item 3 may remain online as a record.")}</p>
                <p><strong>{tr("7. 開示・訂正・削除とお問い合わせ：", "7. Requests and contact:")}</strong> {tr("ご自身の情報の開示、訂正、削除等のご希望は、", "to request access to, correction of, or deletion of your information, please ")}<a href="#contact" className="underline decoration-line underline-offset-4 hover:decoration-current">{tr("お問い合わせ先", "contact us")}</a>{tr("までご連絡ください。", ".")}</p>
              </div>
            </Disclosure>
            <Disclosure id="contact" title={tr('お問い合わせ', 'Contact')}>
              <div className="prose text-[15px]">
                {inquiryFormUrl && <p>{tr('発表募集に関するお問い合わせは、', 'For inquiries about the call for contributions, please use the ')}<a className="font-semibold underline decoration-line underline-offset-4 hover:decoration-current" href={inquiryFormUrl} target="_blank" rel="noreferrer">{tr('問い合わせフォーム', 'inquiry form')}</a>{tr('からお願いします。', '.')}</p>}
                <p>{tr('CPC Conf 2027へのお問い合わせは、メールでお願いします。', 'Please send inquiries about CPC Conf 2027 by email.')}</p>
                {contact
                  ? <p><a className="font-semibold underline decoration-line underline-offset-4 hover:decoration-current" href={`mailto:${contact}`}>{contact}</a></p>
                  : <p><button type="button" className="inline-flex min-h-11 items-center rounded-sm border border-line bg-white px-4 font-semibold hover:border-ink" onClick={() => setContact(contactAddress())}>{tr('メールアドレスを表示', 'Show email address')}</button></p>}
              </div>
            </Disclosure>
          </div>
        </section>
    </main>

    <footer className="relative overflow-hidden border-t border-line bg-[#f6f7f8]">
      <FooterArt />
      <div className="wrap relative grid gap-10 pt-14 pb-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <a href="#top" className="inline-flex" aria-label={tr('CPC Conf 2027 トップへ', 'CPC Conf 2027, home')}><img src={logo} alt="CPC Conf 2027" width="704" height="240" className="w-44" /></a>
          <p className="mt-4 max-w-[22rem] text-sm leading-relaxed">{pick(subtitle)}</p>
          <p className="mt-4 text-sm font-semibold">{date}</p>
          <p className="text-sm text-muted">{pick(venueShort)}</p>
        </div>
        <nav aria-label={tr('フッターナビゲーション', 'Footer navigation')}>
          <p className="mb-3 text-xs font-semibold tracking-wider text-muted">{tr('サイト内', 'On this page')}</p>
          <ul className="grid gap-1 text-sm">{groups.map(([ja, en, ids]) => <li key={en}><a className="inline-flex min-h-8 items-center hover:text-rust" href={`#${ids[0]}`}>{tr(ja, en)}</a></li>)}<li><a className="inline-flex min-h-8 items-center hover:text-rust" href="#about">{tr('CPCとは', 'About CPC')}</a></li><li><a className="inline-flex min-h-8 items-center hover:text-rust" href="#privacy">{tr('プライバシーポリシー', 'Privacy Policy')}</a></li><li><a className="inline-flex min-h-8 items-center hover:text-rust" href="#copyright">{tr('著作権', 'Copyright')}</a></li><li><a className="inline-flex min-h-8 items-center hover:text-rust" href="#contact">{tr('お問い合わせ', 'Contact')}</a></li></ul>
        </nav>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-wider text-muted">{tr('最新情報', 'Updates')}</p>
          <a className="group inline-flex items-center gap-3 text-sm" href="https://twitter.com/sym_eme_outrea" rel="me">
            <span className="grid size-11 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-[#1d9bf0]">
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="currentColor"><path d="M23.953 4.57a10 10 0 0 1-2.825.775 4.958 4.958 0 0 0 2.163-2.723 10.016 10.016 0 0 1-3.127 1.184 4.92 4.92 0 0 0-8.384 4.482A13.98 13.98 0 0 1 1.64 3.162a4.822 4.822 0 0 0-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 0 1-2.228-.616v.06c0 2.385 1.693 4.374 3.946 4.827a4.996 4.996 0 0 1-2.212.085 4.936 4.936 0 0 0 4.604 3.417 9.867 9.867 0 0 1-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 0 0 7.557 2.209c9.054 0 14-7.496 14-13.986 0-.21 0-.42-.016-.63A9.935 9.935 0 0 0 24 4.59z" /></svg>
            </span>
            <span><span className="block font-semibold group-hover:underline">@sym_eme_outrea</span><span className="text-muted">{tr('記号創発アウトリーチ', 'Symbol Emergence Outreach')}</span></span>
          </a>
        </div>
      </div>
      <div className="wrap relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-5 text-xs text-muted">
        <p>© CPC Conf 2027 {tr('実行委員会', 'Organizing Committee')}</p>
        <a href="#top" className="inline-flex min-h-8 items-center gap-1.5 hover:text-ink">{tr('ページの先頭へ', 'Back to top')} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>

  </>
}

createRoot(document.getElementById('root')!).render(<App />)
