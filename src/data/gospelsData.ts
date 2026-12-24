import type { DailyGospel } from '../types';
import { getDeterministicDateIndex, getLiturgicalSeasonLabel } from '../utils/devotionalUtils';

interface GospelBlueprint {
  id: string;
  exactMonthDay?: string; // MM-DD for major liturgical dates
  title: string;
  reference: string;
  book: string;
  chapter: number;
  startVerse: number;
  endVerse: number;
  acclamation: string;
  verses: Array<{ number: number; text: string }>;
  keyVerseText: string;
  reflection: string;
  practicalStep: string;
  imageUrl: string;
  imageCredit: string;
}

const GOSPEL_BLUEPRINTS: GospelBlueprint[] = [
  {
    id: 'lc-1-39-45',
    exactMonthDay: '12-21',
    title: 'A Visitação de Maria a Isabel',
    reference: 'Lucas 1:39-45',
    book: 'Lucas',
    chapter: 1,
    startVerse: 39,
    endVerse: 45,
    acclamation: 'Aleluia, aleluia, aleluia! Bem-aventurada a que creu, pois se cumprirão as palavras que lhe foram ditas da parte do Senhor.',
    verses: [
      { number: 39, text: 'E naqueles dias, levantando-se Maria, foi apressada às montanhas, a uma cidade de Judá.' },
      { number: 40, text: 'E entrou em casa de Zacarias, e saudou a Isabel.' },
      { number: 41, text: 'E aconteceu que, ao ouvir Isabel a saudação de Maria, a criancinha saltou no seu ventre; e Isabel foi cheia do Espírito Santo.' },
      { number: 42, text: 'E exclamou com grande voz, e disse: Bendita és tu entre as mulheres, e bendito o fruto do teu ventre.' },
      { number: 43, text: 'E de onde me provém isto a mim, que venha visitar-me a mãe do meu Senhor?' },
      { number: 44, text: 'Pois eis que, ao chegar aos meus ouvidos a voz da tua saudação, a criancinha saltou de alegria no meu ventre.' },
      { number: 45, text: 'Bem-aventurada a que creu, pois hão de cumprir-se as coisas que da parte do Senhor lhe foram ditas.' },
    ],
    keyVerseText: 'Bem-aventurada a que creu, pois hão de cumprir-se as coisas que da parte do Senhor lhe foram ditas.',
    reflection:
      'Quem acolhe a presença de Deus não fica fechado em si mesmo: coloca-se a caminho para servir. Maria leva Jesus no silêncio do coração e sua simples saudação desperta alegria onde chega.',
    practicalStep: 'Envie hoje uma mensagem ou faça uma visita afetuosa a alguém que precisa sentir cuidado e esperança.',
    imageUrl: '/assets/rosary/gozoso-2-visitacao.jpg',
    imageCredit: 'Pinturicchio · Arte Sacra em Domínio Público',
  },
  {
    id: 'lc-1-46-55',
    exactMonthDay: '12-22',
    title: 'O Cântico de Maria (Magnificat)',
    reference: 'Lucas 1:46-55',
    book: 'Lucas',
    chapter: 1,
    startVerse: 46,
    endVerse: 55,
    acclamation: 'Aleluia, aleluia, aleluia! A minha alma engrandece ao Senhor, e o meu espírito se alegra em Deus meu Salvador.',
    verses: [
      { number: 46, text: 'Disse então Maria: A minha alma engrandece ao Senhor,' },
      { number: 47, text: 'e o meu espírito se alegra em Deus meu Salvador;' },
      { number: 48, text: 'porque atentou na baixeza de sua serva; pois eis que desde agora todas as gerações me chamarão bem-aventurada,' },
      { number: 49, text: 'porque me fez grandes coisas o Poderoso; e santo é seu nome.' },
      { number: 50, text: 'E a sua misericórdia é de geração em geração sobre os que o temem.' },
      { number: 51, text: 'Com o seu braço agiu valorosamente; dissipou os soberbos no pensamento de seus corações.' },
      { number: 52, text: 'Depôs dos tronos os poderosos, e elevou os humildes.' },
      { number: 53, text: 'Encheu de bens os famintos, e despediu vazios os ricos.' },
      { number: 54, text: 'Auxiliou a Israel seu servo, recordando-se da sua misericórdia;' },
      { number: 55, text: 'como falou a nossos pais, para com Abraão e a sua posteridade, para sempre.' },
    ],
    keyVerseText: 'A minha alma engrandece ao Senhor, e o meu espírito se alegra em Deus meu Salvador.',
    reflection:
      'O Magnificat revela o olhar de Deus sobre os humildes e pequeninos. Quando agradecemos pelas pequenas graças de cada dia, reconhecemos que a misericórdia do Senhor sustenta a nossa história.',
    practicalStep: 'Reserve dois minutos hoje para listar três graças concretas pelas quais você deseja agradecer a Deus.',
    imageUrl: '/assets/rosary/gozoso-1-anunciacao.jpg',
    imageCredit: 'Sandro Botticelli · Arte Sacra em Domínio Público',
  },
  {
    id: 'lc-1-57-66',
    exactMonthDay: '12-23',
    title: 'O Nascimento de São João Batista',
    reference: 'Lucas 1:57-66',
    book: 'Lucas',
    chapter: 1,
    startVerse: 57,
    endVerse: 66,
    acclamation: 'Aleluia, aleluia, aleluia! Vem, Senhor, visitar o teu povo na paz, pois o teu nome é misericórdia!',
    verses: [
      { number: 57, text: 'E completou-se para Isabel o tempo de dar à luz, e teve um filho.' },
      { number: 58, text: 'E ouviram os seus vizinhos e parentes que o Senhor usara para com ela de grande misericórdia, e se alegraram com ela.' },
      { number: 59, text: 'E aconteceu que, ao oitavo dia, vieram circuncidar o menino, e lhe chamavam Zacarias, o nome de seu pai.' },
      { number: 60, text: 'E, respondendo sua mãe, disse: Não, porém será chamado João.' },
      { number: 61, text: 'E disseram-lhe: Ninguém há na tua parentela que se chame por este nome.' },
      { number: 62, text: 'E perguntaram por acenos ao pai como queria que lhe chamassem.' },
      { number: 63, text: 'E, pedindo ele uma tabuinha de escrever, escreveu, dizendo: O seu nome é João. E todos se maravilharam.' },
      { number: 64, text: 'E logo a boca se lhe abriu, e a língua se lhe soltou; e falava, louvando a Deus.' },
      { number: 65, text: 'E veio temor sobre todos os seus vizinhos, e em todas as montanhas da Judeia foram divulgadas todas estas coisas.' },
      { number: 66, text: 'E todos os que as ouviam as conservavam em seus corações, dizendo: Quem será, pois, este menino? E a mão do Senhor estava com ele.' },
    ],
    keyVerseText: 'E logo a boca se lhe abriu, e a língua se lhe soltou; e falava, louvando a Deus.',
    reflection:
      'O nome "João" significa "Deus é gracioso". Quando Zacarias confia na palavra do Senhor e obedece, o seu silêncio se transforma em louvor. A fidelidade a Deus sempre abre caminhos novos de alegria na família e na comunidade.',
    practicalStep: 'Transforme hoje uma queixa ou preocupação em uma breve oração de louvor e confiança em Deus.',
    imageUrl: '/assets/rosary/gozoso-4-apresentacao.jpg',
    imageCredit: 'Arte Sacra Clássica · Domínio Público (CC0)',
  },
  {
    id: 'lc-1-67-79',
    exactMonthDay: '12-24',
    title: 'O Cântico de Zacarias (Benedictus)',
    reference: 'Lucas 1:67-79',
    book: 'Lucas',
    chapter: 1,
    startVerse: 67,
    endVerse: 79,
    acclamation: 'Aleluia, aleluia, aleluia! O Sol nascente do alto nos visitará para guiar nossos passos no caminho da paz.',
    verses: [
      { number: 67, text: 'E Zacarias, seu pai, foi cheio do Espírito Santo, e profetizou, dizendo:' },
      { number: 68, text: 'Bendito o Senhor Deus de Israel, porque visitou e remiu o seu povo,' },
      { number: 69, text: 'e nos levantou uma salvação poderosa na casa de Davi seu servo;' },
      { number: 74, text: 'que, libertados da mão de nossos inimigos, o serviríamos sem temor,' },
      { number: 75, text: 'em santidade e justiça perante ele, todos os dias da nossa vida.' },
      { number: 78, text: 'Pelas entranhas da misericórdia do nosso Deus, com que o oriente do alto nos visitou;' },
      { number: 79, text: 'para alumiar aos que estão assentados em trevas e sombra de morte; a fim de dirigir os nossos pés pelo caminho da paz.' },
    ],
    keyVerseText: 'Pelas entranhas da misericórdia do nosso Deus, com que o oriente do alto nos visitou, a fim de dirigir os nossos pés pelo caminho da paz.',
    reflection:
      'Às portas do Natal, o Benedictus anuncia a ternura de Deus que vem como luz do amanhecer. Não caminhamos no escuro: o Senhor guia pessoalmente os nossos passos na direção da paz.',
    practicalStep: 'Peça hoje ao Senhor que ilumine uma decisão importante e leve paz ao coração de sua casa.',
    imageUrl: '/assets/rosary/gozoso-3-nascimento.jpg',
    imageCredit: 'Bernardo Daddi · Arte Sacra em Domínio Público',
  },
  {
    id: 'jo-1-1-14',
    exactMonthDay: '12-25',
    title: 'O Verbo se Fez Carne e Habitou Entre Nós',
    reference: 'João 1:1-14',
    book: 'João',
    chapter: 1,
    startVerse: 1,
    endVerse: 14,
    acclamation: 'Aleluia, aleluia, aleluia! Um dia santo brilhou para nós: hoje desceu uma grande luz sobre a terra!',
    verses: [
      { number: 1, text: 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.' },
      { number: 4, text: 'Nele estava a vida, e a vida era a luz dos homens.' },
      { number: 5, text: 'E a luz resplandece nas trevas, e as trevas não a compreenderam.' },
      { number: 9, text: 'Ali estava a luz verdadeira, que ilumina a todo o homem que vem ao mundo.' },
      { number: 12, text: 'Mas, a todos quantos o receberam, deu-lhes o poder de serem feitos filhos de Deus, aos que creem no seu nome.' },
      { number: 14, text: 'E o Verbo se fez carne, e habitou entre nós, e vimos a sua glória, como a glória do unigênito do Pai, cheio de graça e de verdade.' },
    ],
    keyVerseText: 'E o Verbo se fez carne, e habitou entre nós, cheio de graça e de verdade.',
    reflection:
      'Deus não permaneceu distante: fez morada no meio da nossa humanidade. A luz de Cristo vence toda sombra e nos recorda que somos amados como filhos e filhas do Pai.',
    practicalStep: 'Acolha Jesus em sua família hoje com um gesto de perdão, fraternidade e gratidão sincera.',
    imageUrl: '/assets/rosary/gozoso-3-nascimento.jpg',
    imageCredit: 'Bernardo Daddi · Arte Sacra em Domínio Público',
  },
  {
    id: 'mt-5-1-12',
    title: 'As Bem-Aventuranças no Sermão da Montanha',
    reference: 'Mateus 5:1-12',
    book: 'Mateus',
    chapter: 5,
    startVerse: 1,
    endVerse: 12,
    acclamation: 'Aleluia, aleluia, aleluia! Alegrai-vos e exultai, porque é grande a vossa recompensa nos céus!',
    verses: [
      { number: 1, text: 'E Jesus, vendo a multidão, subiu a um monte, e, assentando-se, aproximaram-se dele os seus discípulos;' },
      { number: 2, text: 'e, abrindo a sua boca, os ensinava, dizendo:' },
      { number: 3, text: 'Bem-aventurados os pobres de espírito, porque deles é o reino dos céus;' },
      { number: 4, text: 'bem-aventurados os que choram, porque eles serão consolados;' },
      { number: 5, text: 'bem-aventurados os mansos, porque eles herdarão a terra;' },
      { number: 6, text: 'bem-aventurados os que têm fome e sede de justiça, porque eles serão fartos;' },
      { number: 7, text: 'bem-aventurados os misericordiosos, porque eles alcançarão misericórdia;' },
      { number: 8, text: 'bem-aventurados os limpos de coração, porque eles verão a Deus;' },
      { number: 9, text: 'bem-aventurados os pacificadores, porque eles serão chamados filhos de Deus.' },
    ],
    keyVerseText: 'Bem-aventurados os pacificadores, porque eles serão chamados filhos de Deus.',
    reflection:
      'Jesus revela o caminho da verdadeira felicidade: um coração humilde, misericordioso e construtor de paz. O Reino de Deus começa agora dentro de quem escolhe amar como Cristo.',
    practicalStep: 'Escolha hoje uma Bem-Aventurança — como a mansidão ou a misericórdia — e pratique-a conscientemente.',
    imageUrl: '/assets/rosary/luminoso-3-anuncio-reino.jpg',
    imageCredit: 'Carl Bloch · Arte Sacra em Domínio Público',
  },
  {
    id: 'mt-11-28-30',
    title: 'Vinde a Mim Todos os Que Estais Cansados',
    reference: 'Mateus 11:28-30',
    book: 'Mateus',
    chapter: 11,
    startVerse: 28,
    endVerse: 30,
    acclamation: 'Aleluia, aleluia, aleluia! Bendito sejas, Pai, Senhor do céu e da terra, pois revelaste aos pequeninos os mistérios do Reino!',
    verses: [
      { number: 28, text: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.' },
      { number: 29, text: 'Tomai sobre vós o meu jugo, e aprendei de mim, que sou manso e humilde de coração; e encontrareis descanso para as vossas almas.' },
      { number: 30, text: 'Porque o meu jugo é suave e o meu fardo é leve.' },
    ],
    keyVerseText: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.',
    reflection:
      'Nos dias pesados, Jesus não exige perfeição antes de nos acolher: Ele convida ao descanso em seu Coração manso e humilde. Caminhar unido a Ele torna leve até o que parecia pesado demais.',
    practicalStep: 'Entregue hoje em silêncio ao Coração de Jesus a preocupação que mais tem tirado seu sossego.',
    imageUrl: '/assets/rosary/luminoso-4-transfiguracao.jpg',
    imageCredit: 'Giovanni Bellini · Arte Sacra em Domínio Público',
  },
  {
    id: 'jo-10-11-16',
    title: 'Jesus, o Bom Pastor',
    reference: 'João 10:11-16',
    book: 'João',
    chapter: 10,
    startVerse: 11,
    endVerse: 16,
    acclamation: 'Aleluia, aleluia, aleluia! Eu sou o bom Pastor; conheço as minhas ovelhas e elas me conhecem.',
    verses: [
      { number: 11, text: 'Eu sou o bom Pastor; o bom Pastor dá a sua vida pelas ovelhas.' },
      { number: 14, text: 'Eu sou o bom Pastor, e conheço as minhas ovelhas, e das minhas sou conhecido.' },
      { number: 15, text: 'Assim como o Pai me conhece a mim, também eu conheço o Pai, e dou a minha vida pelas ovelhas.' },
      { number: 16, text: 'Ainda tenho outras ovelhas que não são deste aprisco; também me convém agregar estas, e elas ouvirão a minha voz, e haverá um rebanho e um Pastor.' },
    ],
    keyVerseText: 'Eu sou o bom Pastor, e conheço as minhas ovelhas, e das minhas sou conhecido.',
    reflection:
      'Cristo não conduz multidões anônimas: Ele conhece o seu nome, a sua história e o som da sua oração. Escutar a voz do Bom Pastor traz direção segura no meio do ruído cotidiano.',
    practicalStep: 'Antes de responder às pressas hoje, faça uma pausa breve e pergunte no coração: "Senhor, o que o amor pede aqui?"',
    imageUrl: '/assets/rosary/glorioso-1-ressurreicao.jpg',
    imageCredit: 'Pietro Perugino · Arte Sacra em Domínio Público',
  },
  {
    id: 'jo-15-9-17',
    title: 'Permanecei no Meu Amor',
    reference: 'João 15:9-17',
    book: 'João',
    chapter: 15,
    startVerse: 9,
    endVerse: 17,
    acclamation: 'Aleluia, aleluia, aleluia! Já não vos chamo servos, mas amigos, porque tudo o que ouvi de meu Pai vos dei a conhecer.',
    verses: [
      { number: 9, text: 'Como o Pai me amou, também eu vos amei a vós; permanecei no meu amor.' },
      { number: 11, text: 'Tenho-vos dito isto, para que o meu gozo permaneça em vós, e o vosso gozo seja completo.' },
      { number: 12, text: 'O meu mandamento é este: Que vos ameis uns aos outros, assim como eu vos amei.' },
      { number: 13, text: 'Ninguém tem maior amor do que este, de dar alguém a sua vida pelos seus amigos.' },
      { number: 16, text: 'Não me escolhestes vós a mim, mas eu vos escolhi a vós, e vos nomeei, para que vades e deis fruto, e o vosso fruto permaneça.' },
    ],
    keyVerseText: 'O meu mandamento é este: Que vos ameis uns aos outros, assim como eu vos amei.',
    reflection:
      'A alegria cristã nasce da amizade viva com Jesus. Quando permanecemos no seu amor, nossa vida dá frutos concretos de ternura, paciência e serviço que atravessam o tempo.',
    practicalStep: 'Pratique hoje um gesto silencioso de generosidade sem esperar reconhecimento.',
    imageUrl: '/assets/rosary/luminoso-5-eucaristia.jpg',
    imageCredit: 'Leonardo da Vinci · Arte Sacra em Domínio Público',
  },
  {
    id: 'mc-4-35-41',
    title: 'Jesus Acalma a Tempestade',
    reference: 'Marcos 4:35-41',
    book: 'Marcos',
    chapter: 4,
    startVerse: 35,
    endVerse: 41,
    acclamation: 'Aleluia, aleluia, aleluia! Quem é este a quem até o vento e o mar obedecem?',
    verses: [
      { number: 37, text: 'E levantou-se grande temporal de vento, e subiam as ondas por cima do barco, de maneira que já se enchia.' },
      { number: 38, text: 'E ele estava na popa, dormindo sobre uma almofada, e despertaram-no, dizendo-lhe: Mestre, não se te dá que pereçamos?' },
      { number: 39, text: 'E ele, despertando, repreendeu o vento, e disse ao mar: Cala-te, aquieta-te. E o vento se aquietou, e houve grande bonança.' },
      { number: 40, text: 'E disse-lhes: Por que sois tão tímidos? Ainda não tendes fé?' },
      { number: 41, text: 'E sentiram um grande temor, e diziam uns aos outros: Mas quem é este, que até o vento e o mar lhe obedecem?' },
    ],
    keyVerseText: 'E ele, despertando, repreendeu o vento, e disse ao mar: Cala-te, aquieta-te. E houve grande bonança.',
    reflection:
      'Mesmo quando a tempestade parece balançar o nosso barco, Jesus está dentro dele conosco. A fé não elimina os ventos, mas nos lembra quem governa o mar.',
    practicalStep: 'Diante de qualquer agitação hoje, respire fundo e repita com confiança: "Jesus, acalmai o meu coração."',
    imageUrl: '/assets/rosary/luminoso-1-batismo.jpg',
    imageCredit: 'Pietro Perugino · Arte Sacra em Domínio Público',
  },
  {
    id: 'jo-14-1-6',
    title: 'Eu Sou o Caminho, a Verdade e a Vida',
    reference: 'João 14:1-6',
    book: 'João',
    chapter: 14,
    startVerse: 1,
    endVerse: 6,
    acclamation: 'Aleluia, aleluia, aleluia! Eu sou o caminho, a verdade e a vida; ninguém vem ao Pai senão por mim.',
    verses: [
      { number: 1, text: 'Não se turbe o vosso coração; credes em Deus, crede também em mim.' },
      { number: 2, text: 'Na casa de meu Pai há muitas moradas; se não fosse assim, eu vo-lo teria dito. Vou preparar-vos lugar.' },
      { number: 3, text: 'E quando eu for, e vos preparar lugar, virei outra vez, e vos levarei para mim mesmo, para que onde eu estiver estejais vós também.' },
      { number: 6, text: 'Disse-lhe Jesus: Eu sou o caminho, e a verdade e a vida; ninguém vem ao Pai, senão por mim.' },
    ],
    keyVerseText: 'Não se turbe o vosso coração; credes em Deus, crede também em mim.',
    reflection:
      'Nas encruzilhadas da vida, Cristo não entrega apenas um mapa: Ele mesmo é o Caminho. Confiar n’Ele acalma o coração inquieto e devolve sentido a cada passo.',
    practicalStep: 'Reze hoje por alguém que esteja atravessando luto, dúvida ou desânimo.',
    imageUrl: '/assets/rosary/glorioso-2-ascensao.jpg',
    imageCredit: 'John Singleton Copley · Arte Sacra em Domínio Público',
  },
  {
    id: 'mt-6-25-34',
    title: 'Confiança na Providência do Pai',
    reference: 'Mateus 6:25-34',
    book: 'Mateus',
    chapter: 6,
    startVerse: 25,
    endVerse: 34,
    acclamation: 'Aleluia, aleluia, aleluia! Buscai primeiro o Reino de Deus e a sua justiça, e todas as coisas vos serão acrescentadas.',
    verses: [
      { number: 25, text: 'Por isso vos digo: Não andeis cuidadosos quanto à vossa vida, pelo que haveis de comer ou pelo que haveis de beber; nem quanto ao vosso corpo, pelo que haveis de vestir.' },
      { number: 26, text: 'Olhai para as aves do céu, que nem semeiam, nem segam, nem ajuntam em celeiros; e vosso Pai celestial as alimenta. Não tendes vós muito mais valor do que elas?' },
      { number: 33, text: 'Mas, buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas.' },
      { number: 34, text: 'Não vos inquieteis, pois, pelo dia de amanhã, porque o dia de amanhã cuidará de si mesmo. Basta a cada dia o seu mal.' },
    ],
    keyVerseText: 'Buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas.',
    reflection:
      'A ansiedade nos rouba a beleza do hoje tentando controlar o amanhã. Jesus nos convida a viver cada dia sob o cuidado amoroso do Pai, fazendo a nossa parte com paz interior.',
    practicalStep: 'Foque hoje naquilo que depende de você com serenidade e entregue o resto nas mãos de Deus.',
    imageUrl: '/assets/rosary/luminoso-2-cana.jpg',
    imageCredit: 'Arte Sacra Clássica · Domínio Público',
  },
];

export function getGospelForDate(date: Date): DailyGospel {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const monthDay = `${mm}-${dd}`;
  const dateLabel = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const exact = GOSPEL_BLUEPRINTS.find((g) => g.exactMonthDay === monthDay);
  const rotatingPool = GOSPEL_BLUEPRINTS.filter((g) => !g.exactMonthDay);
  const chosen = exact ?? rotatingPool[getDeterministicDateIndex(date, rotatingPool.length)];

  return {
    id: `${chosen.id}-${monthDay}`,
    feastMonthDay: monthDay,
    dateLabel,
    liturgicalSeason: getLiturgicalSeasonLabel(date),
    title: chosen.title,
    reference: chosen.reference,
    book: chosen.book,
    chapter: chosen.chapter,
    startVerse: chosen.startVerse,
    endVerse: chosen.endVerse,
    acclamation: chosen.acclamation,
    verses: chosen.verses,
    keyVerseText: chosen.keyVerseText,
    reflection: chosen.reflection,
    practicalStep: chosen.practicalStep,
    translation: 'Almeida (Domínio Público)',
    imageUrl: chosen.imageUrl,
    imageCredit: chosen.imageCredit,
  };
}
