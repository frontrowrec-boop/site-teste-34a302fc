// Conteúdo que muda com o tempo. Na segunda etapa isto vem do Gestão e do Hub.
// movimento ligado ou parado; muda na hora pelo botão, sem recarregar
export const mov = { calmo: document.documentElement.classList.contains('calmo') };

export const ZAP = '5511996526693';

export const LANCAMENTOS = [
  { nome: 'G.N.G', artista: 'GVILAS', tipo: 'Single', capa: 'c/gng.jpg', cor: '#4a1a0c', link: 'https://open.spotify.com/track/28aZNGV1T8WLeeVNP4bswR', trecho: 'gng' },
  { nome: 'Catedral', artista: 'Torres', tipo: 'Single', capa: 'c/catedral.jpg', cor: '#1c4a63', link: 'https://hypeddit.com/ahw898', trecho: 'catedral' },
  { nome: 'Cacos de Vidro', artista: 'PrinceTheRich', tipo: 'Álbum', capa: 'c/cacos.jpg', cor: '#6d1313', link: 'https://open.spotify.com/album/4en7n2OsuTpTIOw0pNet3R', trecho: 'cacos', faixa: 'Feio Igual Ronaldo' },
  { nome: 'Olha pra Cara do Tralha', artista: 'MC Visolli', tipo: 'Single', capa: 'c/tralha.jpg', cor: '#40288c', link: 'https://hypeddit.com/q1hg27', trecho: 'tralha' },
  { nome: 'Ninguém Morre Me Devendo', artista: 'PrinceTheRich', tipo: 'Single', capa: 'c/nmmd.jpg', cor: '#7c1a10', link: 'https://hypeddit.com/52x8lk', trecho: 'nmmd' },
  { nome: 'Parte do Processo', artista: 'ENIOCARLOZ', tipo: 'Single', capa: 'c/processo.jpg', cor: '#8d5a20', link: 'https://open.spotify.com/track/5zwtCRFoT5t0LQi2fif35M', trecho: 'processo' },
  { nome: 'Parcela de Culpa', artista: 'ENIOCARLOZ', tipo: 'Single', capa: 'c/culpa.jpg', cor: '#5c5753', link: 'https://open.spotify.com/track/2EEVoOF9qfTDPmVnDHfcnE', trecho: 'culpa' },
];

// [id, nome, papel, inclinação]
export const ARTISTAS = [
  ['enio', 'ENIOCARLOZ', 'Artista da casa', -3],
  ['torres', 'Torres', 'Catedral', 2],
  ['prince', 'PrinceTheRich', 'Cacos de Vidro', -2],
  ['lipeh', 'MC Lipeh', 'Front Camp #1', 3],
  ['lazzaro', 'Lazzaro', 'Front Camp #1', -3],
  ['mosca', 'm0sca', 'Produtor da casa', 2],
];

// vídeos da casa: v/<id>.mp4 abre com som, v/<id>_p.mp4 é a prévia muda
export const VIDEOS = [
  ['kweller', 'Papo com Kweller', 'Entrevista', 0],
  ['ensaio', 'Ensaio no estúdio', 'Processo', 1],
  ['mix', 'Mixagem x master', 'Aprende aqui', 0],
  ['beat', 'Beat do zero', 'Processo', 0],
  ['capas', 'A capa da música', 'Aprende aqui', 0],
  ['fone', 'O fone', 'Esquete', 1],
  ['distrib', 'Distribuição musical', 'Aprende aqui', 0],
  ['carte', 'Papo com Carte', 'Entrevista', 0],
  ['obra', 'Obra x fonograma', 'Aprende aqui', 0],
  ['noite', 'Câmera ligada', 'Esquete', 1],
  ['disseca', 'Dissecando o beat', 'Processo', 0],
  ['pitch', 'O pitch do Spotify', 'Aprende aqui', 0],
  ['registro', 'Registro x cadastro', 'Aprende aqui', 0],
];
export const TIPOS = [['', 'Tudo'], ['Aprende aqui', 'Aprende aqui'], ['Processo', 'Processo'], ['Entrevista', 'Entrevistas'], ['Esquete', 'Esquetes']];

// a história, em datas. Cada data tem um mural: linhas de peças [arquivo, proporção]; nada é cortado.
// .mp4 usa o .jpg de mesmo nome como capa; { capa } vira a capa do lançamento com o vinil girando
export const HISTORIA = [
  { data: '28.11.25', nome: 'Nasce a FrontRow', texto: 'Em Pirituba, zona Oeste de São Paulo. Uma casa, um estúdio e a vontade de dar estrutura pra quem já tinha talento.', fundo: 'placa', mural: [[['h/ini3.mp4', .9005], ['h/ini2.mp4', .5625]]] },
  { data: '06.12.25', nome: 'H.D. Musical Camp', texto: 'Uma semana depois, já tinha camp: dias 6 e 7 de dezembro, com artistas e produtores no mesmo lugar, criando e trocando ideia.', fundo: 'hd', mural: [[['h/hd2.mp4', .5625], ['h/hd3.mp4', .5625], ['h/hd1.mp4', .5625]]] },
  { data: '13.06.26', nome: 'Parcela de Culpa', texto: 'ENIOCARLOZ, artista da casa, coloca a música na rua.', fundo: 'culpa', capa: 'c/culpa.jpg' },
  { data: '30.09.26', nome: 'Parte do Processo', texto: 'ENIOCARLOZ volta, agora com DANTASS.', fundo: 'processo', capa: 'c/processo.jpg' },
  { data: '09.10.26', nome: 'MC Lipeh na Mahau', texto: 'Noite de show. O Lipeh levou a vibe pra Mahau e a nossa equipe foi junto, do camarim ao palco.', credito: 'Fotos: @cauelatufphotos', fundo: 'mahau', mural: [[['h/mahau14.jpg', 1.5]], [['h/mahau15.jpg', 1.5], ['h/mahau3.jpg', 1.5]]] },
  { data: '31.10.26', nome: 'Ninguém Morre Me Devendo', texto: 'PrinceTheRich e m0sca abrem o caminho do álbum.', fundo: 'nmmd', capa: 'c/nmmd.jpg' },
  { data: '06.11.26', nome: 'Olha pra Cara do Tralha', texto: 'MC Visolli solta o single.', fundo: 'tralha', capa: 'c/tralha.jpg' },
  { data: '13.11.26', nome: 'Cacos de Vidro', texto: 'Sai o álbum do PrinceTheRich.', fundo: 'cacos', capa: 'c/cacos.jpg' },
  { data: '27.11.26', nome: 'Catedral', texto: 'Torres estreia o single produzido pelo m0sca.', fundo: 'catedral', capa: 'c/catedral.jpg' },
  { data: '28.11.26', nome: 'Um ano de casa', texto: 'O aniversário virou Front Camp: quatro artistas e um dia inteiro de estúdio.', fundo: 'fc', mural: [[['h/fc2.mp4', .5625], ['h/fc1.mp4', .5625], ['h/fc4.mp4', 1.0714]]] },
  { data: '20.12.26', nome: 'G.N.G', texto: 'GVILAS fecha o ano com música nova.', fundo: 'gng', capa: 'c/gng.jpg' },
];

// credenciais da equipe: [id, nome, o que faz, instagram, foto recortada (credencial/luz.py), tamanho do nome]
export const EQUIPE = [
  ['nill', 'Nill', 'Direção e operação', 'frr.nill', 'q/p_nill.webp?v=18', 37],
  ['ponce', 'Ponce', 'Direção e financeiro', '_pponce', 'q/p_ponce.webp?v=18', 36],
  ['enzo', 'Zocks', 'Direção criativa', 'enzocksg', 'q/p_enzo.webp?v=18', 36.6],
  ['gi', 'Higi', 'Direção de fotografia', 'gi.catarino', 'q/p_gi.webp?v=18', 37],
  ['mosca', 'm0sca', 'Produção musical', 'prod.m0sca', 'q/p_mosca.webp?v=18', 32],
];

// eventos no telão do palco: filmes em v/led_<id>.mp4 (feitos por palco/led.sh); cor = luz dos refletores
export const EVENTOS = [
  { id: 'fc', nome: 'Front Camp', quando: '28.11.26', tam: .092, letreiro: ['Front', 'Camp'], cor: [255, 120, 62], texto: 'Um dia inteiro no nosso estúdio, com Torres, PrinceTheRich, MC Lipeh e Lazzaro.', botao: 'Quero participar', zap: 'Oi! Quero participar do próximo Front Camp.' },
  { id: 'hd', nome: 'H.D. Musical Camp', quando: '06 e 07.12.25', tam: .068, letreiro: ['H.D.', 'Musical Camp'], cor: [255, 190, 116], texto: 'O camp da FRR. De dia, conversa e troca olho no olho. De noite, som tocando.', botao: 'Quero ir no próximo', zap: 'Oi! Quero saber do próximo H.D. Musical Camp.' },
];
