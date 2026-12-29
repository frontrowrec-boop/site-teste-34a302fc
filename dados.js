// Conteúdo que muda com o tempo. Na segunda etapa isto vem do Gestão e do Hub.
// movimento ligado ou parado; muda na hora pelo botão, sem recarregar
export const mov = { calmo: document.documentElement.classList.contains('calmo') };

export const ZAP = '5511914114932';

export const LANCAMENTOS = [
  { nome: 'G.N.G', artista: 'GVILAS', tipo: 'Single', capa: 'c/gng.jpg', cor: '#4a1a0c', link: 'https://open.spotify.com/track/28aZNGV1T8WLeeVNP4bswR', trecho: 'gng' },
  { nome: 'Catedral', artista: 'Torres', tipo: 'Single', capa: 'c/catedral.jpg', cor: '#1c4a63', link: 'https://hypeddit.com/ahw898', trecho: 'catedral' },
  { nome: 'Cacos de Vidro', artista: 'PrinceTheRich', tipo: 'Álbum', capa: 'c/cacos.jpg', cor: '#6d1313', link: 'https://open.spotify.com/album/4en7n2OsuTpTIOw0pNet3R', trecho: 'cacos', faixa: 'Feio Igual Ronaldo' },
  { nome: 'Olha pra Cara do Tralha', artista: 'MC Visolli', tipo: 'Single', capa: 'c/tralha.jpg', cor: '#40288c', link: 'https://hypeddit.com/q1hg27', trecho: 'tralha' },
  { nome: 'Ninguém Morre Me Devendo', artista: 'PrinceTheRich', tipo: 'Single', capa: 'c/nmmd.jpg', cor: '#7c1a10', link: 'https://hypeddit.com/52x8lk', trecho: 'nmmd' },
  { nome: 'Parte do Processo', artista: 'ENIOCARLOZ', tipo: 'Single', capa: 'c/processo.jpg', cor: '#8d5a20', link: 'https://open.spotify.com/track/5zwtCRFoT5t0LQi2fif35M', trecho: 'processo' },
  { nome: 'Parcela de Culpa', artista: 'ENIOCARLOZ', tipo: 'Single', capa: 'c/culpa.jpg', cor: '#5c5753', link: 'https://open.spotify.com/track/2EEVoOF9qfTDPmVnDHfcnE' },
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

// a história, em datas: [data, título, texto, foto]
export const HISTORIA = [
  ['28.11.25', 'Nasce a FrontRow', 'Em Pirituba, zona Oeste de São Paulo. Uma casa, um estúdio e a vontade de dar estrutura pra quem já tinha talento.', 'q/placa.jpg'],
  ['06.12.25', 'H.D. Musical Camp', 'Uma semana depois, já tinha camp: um fim de semana com artistas e produtores no mesmo lugar, criando e trocando ideia.', 'q/hd.jpg'],
  ['13.06.26', 'Parcela de Culpa', 'ENIOCARLOZ, artista da casa, coloca a música na rua.', 'c/culpa.jpg'],
  ['02.09.26', 'Dia de ensaio', 'O estúdio também é lugar de preparar o show. Câmera ligada e som no talo.', 'q/ensaio.jpg'],
  ['30.09.26', 'Parte do Processo', 'ENIOCARLOZ volta, agora com DANTASS.', 'c/processo.jpg'],
  ['31.10.26', 'Ninguém Morre Me Devendo', 'PrinceTheRich e m0sca abrem o caminho do álbum.', 'c/nmmd.jpg'],
  ['06.11.26', 'Olha pra Cara do Tralha', 'MC Visolli solta o single.', 'c/tralha.jpg'],
  ['13.11.26', 'Cacos de Vidro', 'Sai o álbum do PrinceTheRich.', 'c/cacos.jpg'],
  ['27.11.26', 'Catedral', 'Torres estreia o single produzido pelo m0sca.', 'c/catedral.jpg'],
  ['28.11.26', 'Um ano de casa', 'O aniversário virou Front Camp: quatro artistas e um dia inteiro de estúdio.', 'q/camp.jpg'],
  ['20.12.26', 'G.N.G', 'GVILAS fecha o ano com música nova.', 'c/gng.jpg'],
];

// [foto, nome, o que faz]; sem foto, entra o monograma
export const EQUIPE = [
  ['q/nill.jpg?v=10', 'Nill', 'Direção e operação'],
  ['q/ponce.jpg', 'Ponce', 'Direção e financeiro'],
  ['q/enzo.jpg', 'Enzo', 'Direção criativa'],
  ['q/gi.jpg', 'Gi', 'Direção de fotografia'],
  ['f/mosca.jpg', 'm0sca', 'Produção musical'],
];
