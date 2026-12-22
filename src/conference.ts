export type Language = 'ja' | 'en'
export type Pair = readonly [string, string]

export const readings = [
  { lang: 'ja', label: ['入門・総説', 'Introduction and review'], cite: '谷口忠大（2024） · 認知科学', title: '集合的予測符号化に基づく言語と認知のダイナミクス：記号創発ロボティクスの新展開に向けて', url: 'https://www.jstage.jst.go.jp/article/jcss/31/1/31_2023.064/_article/-char/ja' },
  { lang: 'ja', label: ['分野を横断する論集 · 書籍紹介（全文ではありません）', 'Interdisciplinary collection · book listing, not full text'], cite: '谷口忠大 編（2024）', title: '記号創発システム論：来るべきAI共生社会の「意味」理解にむけて', url: 'https://www.jri.co.jp/company/book/2024/detail/202409_miyashita/' },
  { lang: 'en', label: ['CPC仮説の原論文', 'Original paper on the CPC hypothesis'], cite: 'T. Taniguchi (2024) · Frontiers in Robotics and AI', title: 'Collective predictive coding hypothesis: symbol emergence as decentralized Bayesian inference', url: 'https://doi.org/10.3389/frobt.2024.1353870' },
  { lang: 'en', label: ['複数の主体が名前を共有する実験', 'An experiment on how agents share names'], cite: 'J. Inukai et al. (2023) · Frontiers in Artificial Intelligence', title: 'Recursive Metropolis-Hastings naming game: symbol emergence in a multi-agent system based on probabilistic generative models', url: 'https://doi.org/10.3389/frai.2023.1229127' },
  { lang: 'en', label: ['科学活動への展開 · プレプリント', 'Application to scientific activities · preprint'], cite: 'T. Taniguchi et al. (2024) · arXiv preprint', title: 'Collective Predictive Coding as Model of Science: Formalizing Scientific Activities Towards Generative Science', url: 'https://arxiv.org/abs/2409.00102' },
] as const
