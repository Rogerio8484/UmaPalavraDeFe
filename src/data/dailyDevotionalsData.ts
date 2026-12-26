import type { DailyDevotional, DailyDevotionalTheme } from '../types';
import { selectDailyDevotional } from '../utils/devotionalUtils';

export const DAILY_DEVOTIONAL_THEMES: Array<{ id: DailyDevotionalTheme; label: string }> = [
  { id: 'dia', label: 'Devocional do dia' },
  { id: 'paz', label: 'Paz Interior' },
  { id: 'confianca', label: 'Confiança' },
  { id: 'gratidao', label: 'Gratidão' },
  { id: 'forca', label: 'Força' },
  { id: 'familia', label: 'Família' },
  { id: 'perseveranca', label: 'Perseverança' },
];

/**
 * 18 original Portuguese-Brasil daily devotionals paired with Public Domain (Almeida) Scripture.
 * Zero copyrighted texts. Deterministic daily rotation + theme filtering.
 */
export const DAILY_DEVOTIONALS_DATA: DailyDevotional[] = [
  {
    id: 'quietude-na-presenca',
    title: 'A quietude que nasce da presença de Deus',
    subtitle: 'Quando o coração descansa na certeza de que não caminha sozinho',
    theme: 'paz',
    themeLabel: 'Paz Interior',
    readingTimeLabel: '3 min de leitura',
    book: 'Salmos',
    chapter: 46,
    verse: 10,
    reference: 'Salmos 46:10',
    verseText: 'Aquietai-vos, e sabei que eu sou Deus; serei exaltado entre as nações; serei exaltado sobre a terra.',
    translation: 'Almeida',
    paragraphs: [
      'Vivemos cercados por notificações, urgências e conversas que parecem exigir respostas imediatas. Sem perceber, o barulho externo se transforma em agitação interior, fazendo-nos esquecer de que nem tudo depende do nosso controle.',
      'O convite do salmista não é um pedido de omissão, mas um gesto de sabedoria espiritual: aquietar-se é soltar as rédeas da ansiedade para reconhecer quem sustenta verdadeiramente a nossa história. Quando paramos alguns minutos diante de Deus, os problemas não desaparecem magicamente, mas voltam ao seu tamanho real.',
      'Hoje, permita que o silêncio seja um espaço de restauração. Antes de tentar resolver cada detalhe do seu dia com pressa, respire fundo e lembre-se de que o Senhor já está à frente de tudo aquilo que preocupa o seu coração.',
    ],
    reflectionQuestions: [
      'Qual preocupação tem roubado a sua serenidade nesta semana e precisa ser entregue a Deus hoje?',
      'Em qual momento do seu dia você pode reservar cinco minutos reais de silêncio e escuta?',
    ],
    practicalStep:
      'Escolha uma pausa de cinco minutos hoje, longe do celular, apenas para ler Salmos 46:10 devagar e entregar a Deus o que mais lhe inquieta.',
    closingPrayer:
      'Senhor, acalma os meus pensamentos acelerados e ensina-me a descansar na tua presença. Dá-me a serenidade de fazer o que me cabe e a paz de confiar a ti aquilo que não posso controlar. Amém.',
  },
  {
    id: 'passos-firmes-na-confianca',
    title: 'Confiar mesmo quando o caminho ainda não está claro',
    subtitle: 'A fé que caminha um passo de cada vez sob a direção do Senhor',
    theme: 'confianca',
    themeLabel: 'Confiança',
    readingTimeLabel: '3 min de leitura',
    book: 'Provérbios',
    chapter: 3,
    verse: 5,
    reference: 'Provérbios 3:5',
    verseText: 'Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento.',
    translation: 'Almeida',
    paragraphs: [
      'Quase sempre desejamos enxergar o mapa inteiro antes de dar o primeiro passo. Queremos garantias de que nenhuma dificuldade aparecerá e de que todas as escolhas trarão resultados imediatos.',
      'A sabedoria bíblica, porém, convida-nos a uma confiança mais madura. Apoiar-se somente no próprio entendimento limita nossa visão ao que já conhecemos; confiar no Senhor de todo o coração abre espaço para a providência agir em caminhos que jamais teríamos imaginado.',
      'Confiar não significa deixar de pensar ou planejar, mas reconhecer com humildade que o olhar de Deus alcança mais longe do que o nosso. Mesmo quando a estrada parece encoberta pela neblina, a fidelidade divina continua firme sob os nossos pés.',
    ],
    reflectionQuestions: [
      'Existe alguma decisão em que você tem insistido em confiar apenas no medo ou no controle próprio?',
      'De que maneiras concretas você já percebeu o cuidado de Deus em etapas passadas da sua vida?',
    ],
    practicalStep:
      'Antes de iniciar a tarefa mais desafiadora de hoje, faça uma breve oração entregando o resultado nas mãos de Deus.',
    closingPrayer:
      'Pai fiel, renova minha confiança em ti. Guia as minhas escolhas, guarda o meu coração da dúvida paralisante e mostra-me o próximo passo com clareza e humildade. Amém.',
  },
  {
    id: 'olhar-agradecido',
    title: 'O milagre discreto das pequenas bênçãos',
    subtitle: 'Cultivar um coração grato transforma a maneira como enxergamos o cotidiano',
    theme: 'gratidao',
    themeLabel: 'Gratidão',
    readingTimeLabel: '3 min de leitura',
    book: '1 Tessalonicenses',
    chapter: 5,
    verse: 18,
    reference: '1 Tessalonicenses 5:18',
    verseText: 'Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.',
    translation: 'Almeida',
    paragraphs: [
      'É fácil agradecer quando recebemos uma grande notícia ou vencemos uma batalha visível. O desafio espiritual está em manter os olhos abertos para a graça escondida nos dias comuns: o ar da manhã, o pão partilhado, uma palavra amiga, a saúde que nos sustenta.',
      'Quando o apóstolo Paulo escreve "em tudo dai graças", ele não nos pede para fingir que a dor não existe, mas para descobrir que, em meio a qualquer circunstância, o amor de Deus nunca se ausenta. A gratidão não nega a realidade; ela ilumina a realidade com esperança.',
      'Um coração agradecido torna-se menos vulnerável à comparação e à amargura. Ao agradecer pelo que já temos, preparamos a alma para acolher com alegria tudo o que o Senhor ainda deseja construir em nós.',
    ],
    reflectionQuestions: [
      'Quais são três bênçãos simples da sua rotina pelas quais você ainda não agradeceu hoje?',
      'Como um gesto de gratidão seu pode alegrar o dia de alguém próximo?',
    ],
    practicalStep:
      'Envie uma mensagem sincera de agradecimento a uma pessoa que fez diferença na sua caminhada, reconhecendo o bem que ela semeou.',
    closingPrayer:
      'Obrigado, Senhor, pela vida, pelo teu cuidado diário e pelas pessoas que colocaste ao meu lado. Abre os meus olhos para que eu nunca deixe passar despercebidos os sinais da tua bondade. Amém.',
  },
  {
    id: 'forca-renovada-na-fraqueza',
    title: 'Quando a graça nos sustenta no cansaço',
    subtitle: 'Deus não despreza nossas limitações; Ele as transforma em lugar de encontro',
    theme: 'forca',
    themeLabel: 'Força',
    readingTimeLabel: '3 min de leitura',
    book: 'Isaías',
    chapter: 40,
    verse: 31,
    reference: 'Isaías 40:31',
    verseText: 'Mas os que esperam no Senhor renovarão as suas forças, subirão com asas como águias; correrão, e não se cansarão; caminharão, e não se fatigarão.',
    translation: 'Almeida',
    paragraphs: [
      'Há dias em que o cansaço não é apenas físico, mas também emocional e espiritual. Sentimos o peso das responsabilidades acumuladas e a tentação de pensar que precisamos dar conta de tudo sem demonstrar fragilidade.',
      'A promessa de Isaías foi escrita justamente para um povo exausto, que acreditava ter sido esquecido. Deus responde lembrando que a verdadeira força não brota da nossa autossuficiência, mas da comunhão com quem nunca se fatiga.',
      'Esperar no Senhor é uma postura ativa de esperança: é continuar caminhando com fidelidade, sabendo que, quando nossas forças chegam ao limite, a graça divina entra em cena para nos levantar com novo ânimo.',
    ],
    reflectionQuestions: [
      'Onde você tem tentado carregar sozinho um fardo que deveria partilhar com Deus em oração?',
      'O que precisa ser simplificado hoje para que você recupere o fôlego e a paz?',
    ],
    practicalStep:
      'Faça hoje um gesto de cuidado saudável consigo mesmo e entregue em oração qualquer sensação de esgotamento.',
    closingPrayer:
      'Senhor, tu conheces o meu cansaço e as minhas forças limitadas. Renova hoje o meu vigor, fortalece a minha mente e ajuda-me a caminhar no teu ritmo, sem desespero e sem desistir. Amém.',
  },
  {
    id: 'lar-edificado-no-amor',
    title: 'Um lar guardado pela paciência e pela ternura',
    subtitle: 'A fé se torna visível primeiro no modo como tratamos quem vive perto de nós',
    theme: 'familia',
    themeLabel: 'Família',
    readingTimeLabel: '3 min de leitura',
    book: 'Colossenses',
    chapter: 3,
    verse: 14,
    reference: 'Colossenses 3:14',
    verseText: 'E, sobre tudo isto, revesti-vos de amor, que é o vínculo da perfeição.',
    translation: 'Almeida',
    paragraphs: [
      'Dentro de casa, onde as máscaras caem e o cansaço aparece sem filtros, a prática do Evangelho revela sua autenticidade. É fácil ser gentil em encontros breves; o verdadeiro exercício do amor acontece na convivência diária, feita de pequenos ajustes e perdões constantes.',
      'Paulo compara o amor a uma veste que colocamos sobre todas as demais virtudes. Sem amor paciente, até as boas intenções podem soar duras; com amor, até uma correção necessária é recebida como cuidado.',
      'Rezar pela própria família e escolher palavras que edificam são sementes poderosas. Mesmo quando há diferenças de temperamento ou feridas antigas, a graça de Deus é capaz de reconstruir pontes onde antes havia silêncio e distância.',
    ],
    reflectionQuestions: [
      'Como o tom das suas palavras hoje pode trazer mais acolhimento e menos tensão para o seu lar?',
      'Por qual familiar ou ente querido você deseja interceder de modo especial neste dia?',
    ],
    practicalStep:
      'Pratique um gesto concreto de carinho ou serviço silencioso com alguém da sua família hoje, sem esperar reconhecimento.',
    closingPrayer:
      'Senhor, abençoa o meu lar e cada pessoa da minha família. Enche nossa casa de paciência, diálogo verdadeiro, perdão pronto e proteção constante sob o teu amor. Amém.',
  },
  {
    id: 'fidelidade-nas-pequenas-coisas',
    title: 'Perseverar com serenidade na semeadura diária',
    subtitle: 'Nenhum gesto feito com amor diante de Deus se perde no tempo',
    theme: 'perseveranca',
    themeLabel: 'Perseverança',
    readingTimeLabel: '3 min de leitura',
    book: 'Gálatas',
    chapter: 6,
    verse: 9,
    reference: 'Gálatas 6:9',
    verseText: 'E não nos cansemos de fazer o bem, porque a seu tempo ceifaremos, se não houvermos desfalecido.',
    translation: 'Almeida',
    paragraphs: [
      'Muitas vezes desanimamos não porque o caminho esteja errado, mas porque a colheita demora mais do que gostaríamos. Semeamos respeito, oração, honestidade e trabalho fiel, e quase imediatamente olhamos para o chão esperando ver frutos maduros.',
      'Na natureza e na vida espiritual, o tempo entre plantar e colher é o tempo em que as raízes se aprofundam no invisível. Deus observa cada esforço honesto, cada renúncia silenciosa e cada ato de bondade que ninguém aplaudiu.',
      'Não abandone o bem por causa da demora. A perseverança cristã não é teimosia rígida, mas constância alimentada pela certeza de que o Senhor é fiel para cumprir suas promessas no tempo oportuno.',
    ],
    reflectionQuestions: [
      'Em qual área boa da sua vida você tem sentido vontade de desanimar por ainda não ver todos os frutos?',
      'Qual pequeno passo fiel você pode manter hoje sem olhar apenas para o resultado imediato?',
    ],
    practicalStep:
      'Retome hoje, com serenidade, uma boa prática ou compromisso que você vinha adiando por cansaço ou desânimo.',
    closingPrayer:
      'Deus de fidelidade, dá-me firmeza para não desistir de fazer o bem. Sustenta a minha esperança enquanto espero o teu tempo e ensina-me a perseverar com alegria. Amém.',
  },
  {
    id: 'paz-que-excede-entendimento',
    title: 'Trocar a ansiedade pela oração confiante',
    subtitle: 'A paz de Cristo guarda o coração mesmo quando as circunstâncias ainda mudam',
    theme: 'paz',
    themeLabel: 'Paz Interior',
    readingTimeLabel: '3 min de leitura',
    book: 'Filipenses',
    chapter: 4,
    verse: 7,
    reference: 'Filipenses 4:7',
    verseText: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.',
    translation: 'Almeida',
    paragraphs: [
      'A ansiedade costuma antecipar dores que ainda não aconteceram e roubar a alegria do presente que temos nas mãos. Quando tentamos resolver o amanhã com a força de hoje, acabamos sobrecarregados e sem clareza.',
      'A Escritura descreve a paz de Deus como uma sentinela que guarda o coração e a mente. Ela "excede todo o entendimento" porque não depende de uma agenda perfeita nem da ausência total de desafios; ela nasce de saber que nossa vida está segura em Cristo.',
      'Cada vez que um pensamento ansioso bater à porta hoje, transforme-o imediatamente em uma súplica curta e confiante. Onde entra a oração sincera, o medo perde o domínio.',
    ],
    reflectionQuestions: [
      'Qual pensamento sobre o futuro tem ocupado mais espaço na sua mente do que a gratidão pelo hoje?',
      'Como você pode transformar essa preocupação em uma oração objetiva agora mesmo?',
    ],
    practicalStep:
      'Sempre que notar a mente acelerando hoje, repita pausadamente: "Senhor, coloco este momento em tuas mãos e recebo a tua paz."',
    closingPrayer:
      'Jesus, Príncipe da Paz, guarda o meu coração e os meus pensamentos. Afasta toda inquietação desnecessária e faz-me viver este dia com serenidade e confiança em ti. Amém.',
  },
  {
    id: 'bom-pastor-que-conduz',
    title: 'Sob o cuidado atento do Bom Pastor',
    subtitle: 'Quem caminha conduzido por Deus nunca fica desamparado nos vales da vida',
    theme: 'confianca',
    themeLabel: 'Confiança',
    readingTimeLabel: '3 min de leitura',
    book: 'Salmos',
    chapter: 23,
    verse: 1,
    reference: 'Salmos 23:1',
    verseText: 'O Senhor é o meu pastor, nada me faltará.',
    translation: 'Almeida',
    paragraphs: [
      'Ao declarar que o Senhor é o seu pastor, Davi não afirma que nunca atravessou vales sombrios ou momentos de escassez. Pelo contrário, ele conhecia bem o deserto, as perseguições e a solidão, mas sabia também quem caminhava ao seu lado.',
      'A frase "nada me faltará" aponta para o essencial: direção quando estamos perdidos, consolo quando choramos, correção amorosa quando nos desviamos e provisão fiel para continuar a jornada.',
      'Você não precisa enfrentar as demandas desta semana como quem vaga sem abrigo. O Bom Pastor conhece o seu nome, escuta o seu pedido mais discreto e conduz você passo a passo às águas tranquilas.',
    ],
    reflectionQuestions: [
      'Em qual situação atual você precisa lembrar com mais firmeza de que o Senhor cuida de você pessoalmente?',
      'Você tem deixado Deus guiar suas decisões ou tem tentado correr à frente dele?',
    ],
    practicalStep:
      'Leia o Salmo 23 por inteiro em voz baixa hoje, detendo-se na frase que mais tocar o seu coração.',
    closingPrayer:
      'Senhor, meu Bom Pastor, obrigado por me conduzires com amor e misericórdia. Ensina-me a ouvir a tua voz e a descansar na certeza de que o teu cuidado nunca me faltará. Amém.',
  },
  {
    id: 'misericordias-cada-manha',
    title: 'Cada amanhecer traz um recomeço da graça',
    subtitle: 'Os erros de ontem não têm a última palavra sobre a sua história em Deus',
    theme: 'gratidao',
    themeLabel: 'Gratidão',
    readingTimeLabel: '3 min de leitura',
    book: 'Lamentações',
    chapter: 3,
    verse: 23,
    reference: 'Lamentações 3:23',
    verseText: 'Novas são cada manhã; grande é a tua fidelidade.',
    translation: 'Almeida',
    paragraphs: [
      'É surpreendente lembrar que estas palavras de esperança foram escritas em meio a um dos períodos mais difíceis da história de Jerusalém. Mesmo cercado por ruínas, o profeta escolhe trazer à memória aquilo que lhe devolve esperança: as misericórdias do Senhor não têm fim.',
      'Cada novo dia é uma página limpa oferecida pela bondade divina. Não precisamos carregar a culpa antiga como uma corrente, nem presumir que hoje será apenas a repetição dos tropeços de ontem.',
      'Acolha esta manhã com gratidão e coragem. A fidelidade de Deus não diminui com o passar dos anos; ela se renova silenciosamente a cada nascer do sol para sustentar quem busca viver na luz.',
    ],
    reflectionQuestions: [
      'Qual peso de ontem você precisa deixar para trás para viver o recomeço que Deus oferece hoje?',
      'Por qual prova de fidelidade divina você deseja dizer "obrigado" nesta manhã?',
    ],
    practicalStep:
      'Comece ou retome seu dia escrevendo ou dizendo em voz alta três motivos de esperança que o Senhor renovou em sua vida.',
    closingPrayer:
      'Deus de misericórdia, obrigado por este novo dia. Perdoa as minhas falhas, renova o meu coração e faz-me testemunha da tua fidelidade em tudo o que eu fizer hoje. Amém.',
  },
  {
    id: 'coragem-diante-do-medo',
    title: 'Coragem que nasce da promessa divina',
    subtitle: 'A bravura cristã não é ausência de medo, mas certeza da companhia de Deus',
    theme: 'forca',
    themeLabel: 'Força',
    readingTimeLabel: '3 min de leitura',
    book: 'Josué',
    chapter: 1,
    verse: 9,
    reference: 'Josué 1:9',
    verseText: 'Não to mandei eu? Esforça-te, e tem bom ânimo; não temas, nem te espantes; porque o Senhor teu Deus é contigo, por onde quer que andares.',
    translation: 'Almeida',
    paragraphs: [
      'Quando Josué assumiu a missão de conduzir o povo após a morte de Moisés, o desafio parecia maior do que qualquer capacidade humana. Por isso, Deus repete várias vezes o chamado à coragem — não baseado na força muscular de Josué, mas na promessa: "Eu sou contigo".',
      'Todos nós enfrentamos fases que parecem exigir mais do que julgamos possuir: uma mudança profissional, um tratamento de saúde, uma conversa difícil ou um recomeço familiar. Nessas horas, o medo sussurra que não conseguiremos atravessar.',
      'A Palavra responde com firmeza amorosa: tenha bom ânimo. Você não entra em nenhum ambiente, decisão ou batalha desacompanhado. A presença do Senhor é o fundamento real da sua coragem.',
    ],
    reflectionQuestions: [
      'Qual desafio você tem evitado por receio de não dar conta sozinho?',
      'Como muda a sua postura ao lembrar que Deus caminha com você exatamente onde você está?',
    ],
    practicalStep:
      'Enfrente hoje, com calma e oração, uma tarefa ou conversa importante que o medo vinha fazendo você adiar.',
    closingPrayer:
      'Senhor Deus, reveste-me de bom ânimo e coragem serena. Afasta o espírito de medo do meu coração e lembra-me a cada hora de que tu estás comigo por onde quer que eu andar. Amém.',
  },
  {
    id: 'palavra-branda-que-cura',
    title: 'O poder das palavras que constroem paz',
    subtitle: 'Escolher a mansidão nas conversas protege os vínculos mais preciosos',
    theme: 'familia',
    themeLabel: 'Família',
    readingTimeLabel: '3 min de leitura',
    book: 'Provérbios',
    chapter: 15,
    verse: 1,
    reference: 'Provérbios 15:1',
    verseText: 'A resposta branda desvia o furor, mas a palavra dura suscita a ira.',
    translation: 'Almeida',
    paragraphs: [
      'Basta um segundo de impaciência para dizer algo que leva meses para cicatrizar. Por outro lado, uma resposta calma em meio a uma conversa tensa pode desarmar conflitos inteiros e abrir espaço para a reconciliação.',
      'A mansidão bíblica nunca foi sinônimo de fraqueza; ao contrário, exige domínio próprio profundo. Responder com brandura quando somos provocados demonstra que nossa alma está governada pelo Espírito, e não pelo impulso do momento.',
      'Hoje, considere suas palavras como sementes. Antes de responder em casa, no trabalho ou nas mensagens do celular, pergunte-se: esta frase vai acender uma briga ou construir um caminho de paz?',
    ],
    reflectionQuestions: [
      'Em quais momentos do dia você percebe maior facilidade para responder com pressa ou aspereza?',
      'Para quem você pode oferecer hoje uma palavra de encorajamento e respeito?',
    ],
    practicalStep:
      'Diante de qualquer contrariedade hoje, respire por três segundos antes de responder e escolha o tom mais manso e claro.',
    closingPrayer:
      'Senhor, coloca guarda na minha boca e mansidão no meu coração. Que as minhas palavras levem alívio, verdade e paz para a minha família e para todos com quem eu conversar hoje. Amém.',
  },
  {
    id: 'luz-que-vence-as-sombras',
    title: 'Permanecer firme na esperança que não decepciona',
    subtitle: 'Mesmo em dias nublados, a luz de Cristo continua guiando quem confia nele',
    theme: 'perseveranca',
    themeLabel: 'Perseverança',
    readingTimeLabel: '3 min de leitura',
    book: 'Romanos',
    chapter: 12,
    verse: 12,
    reference: 'Romanos 12:12',
    verseText: 'Alegrai-vos na esperança, sede pacientes na tribulação, perseverai na oração.',
    translation: 'Almeida',
    paragraphs: [
      'Em uma única frase curta, o apóstolo Paulo reúne três pilares capazes de sustentar qualquer cristão em tempos instáveis: alegria na esperança, paciência na provação e constância na oração.',
      'Essas três atitudes alimentam umas às outras. Quando perseveramos na oração, nossa paciência se fortalece; quando exercitamos a paciência nas dificuldades, descobrimos que a esperança em Deus não é uma ilusão frágil, mas uma âncora firme.',
      'Se hoje o cenário ainda não estiver como você sonha, não perca o ânimo interior. Continue orando com simplicidade, confiando que Deus trabalha mesmo quando tudo parece silencioso ao nosso redor.',
    ],
    reflectionQuestions: [
      'Qual desses três pilares — esperança, paciência ou oração — precisa de mais atenção na sua vida hoje?',
      'O que ajuda você a manter a oração viva mesmo nos dias mais corridos?',
    ],
    practicalStep:
      'Escolha uma intenção específica e faça três breves orações por ela ao longo do dia: de manhã, à tarde e à noite.',
    closingPrayer:
      'Pai amado, fortalece a minha esperança, ensina-me a ter paciência nas provações e desperta em mim o desejo sincero de perseverar em oração todos os dias. Amém.',
  },
  {
    id: 'descanso-para-alma-cansada',
    title: 'O convite de Jesus para descansar a alma',
    subtitle: 'Na escola de Cristo aprendemos a viver sem o peso da culpa e da pressa',
    theme: 'paz',
    themeLabel: 'Paz Interior',
    readingTimeLabel: '3 min de leitura',
    book: 'Mateus',
    chapter: 11,
    verse: 28,
    reference: 'Mateus 11:28',
    verseText: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.',
    translation: 'Almeida',
    paragraphs: [
      'Muitas vezes imaginamos que precisamos estar fortes, organizados e impecáveis para nos aproximar de Deus. Jesus inverte completamente essa lógica: Ele estende o convite exatamente aos cansados e sobrecarregados.',
      'O alívio que Cristo oferece não é uma fuga da vida, mas uma nova maneira de carregá-la. Quando caminhamos unidos a Ele, deixamos de carregar fardos de perfeccionismo, comparações e ressentimentos que nunca foram nossos para levar.',
      'Aproxime-se de Jesus hoje exatamente como você está. Não esconda o seu cansaço nem as suas dúvidas; entregue-os a quem tem coração manso e humilde e sabe restaurar a alma por dentro.',
    ],
    reflectionQuestions: [
      'Que fardo invisível você tem carregado nos ombros e pode depositar hoje aos pés de Jesus?',
      'O que significa, na prática, aceitar o ritmo mais manso que Cristo propõe?',
    ],
    practicalStep:
      'Tire um momento hoje para nomear em oração aquilo que tem pesado no seu peito, entregando cada item conscientemente a Jesus.',
    closingPrayer:
      'Senhor Jesus, eu venho a ti com o meu cansaço e as minhas preocupações. Alivia o meu coração, ensina-me a tua mansidão e dá verdadeiro descanso à minha alma. Amém.',
  },
  {
    id: 'deus-nosso-refugio',
    title: 'Abrigo seguro em meio às mudanças da vida',
    subtitle: 'Quando tudo parece instável ao redor, o amor de Deus permanece inabalável',
    theme: 'confianca',
    themeLabel: 'Confiança',
    readingTimeLabel: '3 min de leitura',
    book: 'Salmos',
    chapter: 46,
    verse: 1,
    reference: 'Salmos 46:1',
    verseText: 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.',
    translation: 'Almeida',
    paragraphs: [
      'Existem momentos em que planos antigos mudam de repente e nos sentimos sem chão. Nessas horas, descobrimos onde realmente estava apoiada a nossa segurança.',
      'O Salmo 46 chama Deus de "socorro bem presente" — alguém que não está distante observando de longe, mas perto o suficiente para nos acolher no instante exato em que a angústia aperta.',
      'Ter Deus como refúgio não impede que o vento sopre lá fora, mas garante que nossa casa interior não desabe. Hoje, construa sua tranquilidade não sobre a estabilidade das circunstâncias, mas sobre a rocha firme da presença divina.',
    ],
    reflectionQuestions: [
      'Onde você costuma buscar alívio primeiro quando surge uma notícia inesperada?',
      'Como lembrar que Deus é um socorro presente muda a forma como você enfrenta o dia de hoje?',
    ],
    practicalStep:
      'Memorize Salmos 46:1 hoje e repita-o sempre que sentir qualquer sobressalto ou insegurança.',
    closingPrayer:
      'Ó Deus, meu refúgio e minha fortaleza, abrigo a minha vida e a minha casa sob a tua proteção. Que a tua presença firme afaste toda angústia e renove a minha segurança em ti. Amém.',
  },
  {
    id: 'coracao-alegre-e-grato',
    title: 'Celebrar a bondade de Deus no hoje',
    subtitle: 'A alegria profunda nasce de reconhecer que este dia é um presente divino',
    theme: 'gratidao',
    themeLabel: 'Gratidão',
    readingTimeLabel: '3 min de leitura',
    book: 'Salmos',
    chapter: 118,
    verse: 24,
    reference: 'Salmos 118:24',
    verseText: 'Este é o dia que fez o Senhor; regozijemo-nos, e alegremo-nos nele.',
    translation: 'Almeida',
    paragraphs: [
      'Quantas vezes adiamos a alegria para um futuro distante — "quando tudo se resolver", "quando chegar o fim de semana", "quando eu conquistar tal objetivo"? Enquanto esperamos condições perfeitas, deixamos escapar o valor irrepetível do dia de hoje.',
      'O salmista nos desperta com uma verdade luminosa: este dia, exatamente como ele se apresenta, foi feito pelo Senhor. Há nele oportunidades de amar, aprender, servir e experimentar a providência divina.',
      'Alegre-se hoje não porque tudo esteja isento de esforço, mas porque a vida que pulsa em você é dádiva de um Deus bom. Que o seu semblante e suas atitudes reflitam essa gratidão sincera.',
    ],
    reflectionQuestions: [
      'Que motivo real de alegria está bem diante de você hoje e merece ser celebrado?',
      'Como você pode levar um pouco dessa alegria serena para o ambiente onde vive ou trabalha?',
    ],
    practicalStep:
      'Faça hoje um gesto simples de celebração da vida — um sorriso atento, um elogio sincero ou uma oração de louvor antes de dormir.',
    closingPrayer:
      'Senhor, obrigado por este dia que tu criaste. Ajuda-me a vivê-lo com presença plena, coração alegre e olhos atentos para o bem que posso receber e oferecer. Amém.',
  },
  {
    id: 'graca-que-basta',
    title: 'Tudo posso naquele que me fortalece',
    subtitle: 'A verdadeira resiliência nasce da união diária com Cristo',
    theme: 'forca',
    themeLabel: 'Força',
    readingTimeLabel: '3 min de leitura',
    book: 'Filipenses',
    chapter: 4,
    verse: 13,
    reference: 'Filipenses 4:13',
    verseText: 'Posso todas as coisas em Cristo que me fortalece.',
    translation: 'Almeida',
    paragraphs: [
      'Esta é uma das frases mais lembradas da Bíblia, mas ganha ainda mais profundidade quando olhamos para o contexto em que foi escrita: Paulo estava preso e falava sobre aprender a viver tanto na abundância quanto na escassez.',
      'O segredo que ele descobriu não era um poder mágico para realizar caprichos, mas uma força interior capaz de atravessar qualquer estação da vida sem perder a fé, a dignidade nem a paz.',
      'Em Cristo, você tem sustento para enfrentar tanto os dias de vitória com humildade quanto os dias de luta com firmeza. A força que vem de Deus adapta-se exatamente à medida da necessidade de hoje.',
    ],
    reflectionQuestions: [
      'Em qual situação atual você precisa lembrar que a força de Cristo age em você?',
      'Como manter a humildade nos dias bons e a firmeza nos dias difíceis?',
    ],
    practicalStep:
      'Diante do maior desafio do seu dia, dê o primeiro passo concreto em oração, confiando na força que vem de Cristo.',
    closingPrayer:
      'Cristo Jesus, fortalece o meu espírito hoje. Dá-me equilíbrio na alegria, firmeza na dificuldade e a certeza constante de que contigo posso atravessar qualquer caminho. Amém.',
  },
  {
    id: 'perdao-que-liberta',
    title: 'O perdão como caminho de cura e liberdade',
    subtitle: 'Soltar a mágoa devolve ao coração a leveza que Deus deseja para nós',
    theme: 'familia',
    themeLabel: 'Família',
    readingTimeLabel: '3 min de leitura',
    book: 'Efésios',
    chapter: 4,
    verse: 32,
    reference: 'Efésios 4:32',
    verseText: 'Antes sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo.',
    translation: 'Almeida',
    paragraphs: [
      'Guardar ressentimento consome silenciosamente a nossa paz. Muitas vezes acreditamos que não perdoar nos protege de novas feridas, quando na verdade apenas mantém aberta a dor do passado dentro de nós.',
      'Perdoar não significa fingir que algo não doeu nem ignorar limites saudáveis; significa entregar a justiça nas mãos de Deus e escolher não deixar a amargura definir quem somos. E só conseguimos perdoar verdadeiramente quando recordamos o quanto nós mesmos já fomos perdoados pela misericórdia divina.',
      'Peça hoje a Deus um coração benigno e livre. Cada gesto de perdão — mesmo que comece apenas com a decisão de rezar pelo bem de quem nos feriu — abre espaço para a cura profunda da alma.',
    ],
    reflectionQuestions: [
      'Existe alguma mágoa pequena ou antiga que você pode começar a entregar a Deus hoje?',
      'Como a lembrança da misericórdia de Deus com você ajuda a olhar o outro com mais compaixão?',
    ],
    practicalStep:
      'Reze hoje uma breve oração pedindo bênçãos e paz para alguém com quem você teve algum desentendimento.',
    closingPrayer:
      'Pai de misericórdia, cura as feridas do meu coração e liberta-me de toda mágoa. Ensina-me a ser benigno e misericordioso, assim como tu tens sido paciente e generoso comigo. Amém.',
  },
  {
    id: 'semente-de-fe',
    title: 'Caminhar pela fé, um dia de cada vez',
    subtitle: 'A constância silenciosa na Palavra constrói uma vida sólida e frutífera',
    theme: 'perseveranca',
    themeLabel: 'Perseverança',
    readingTimeLabel: '3 min de leitura',
    book: 'Salmos',
    chapter: 119,
    verse: 105,
    reference: 'Salmos 119:105',
    verseText: 'Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.',
    translation: 'Almeida',
    paragraphs: [
      'Na antiguidade, uma pequena lâmpada de azeite não iluminava a estrada inteira até o horizonte; ela clareava apenas os próximos passos à frente dos pés. Era o suficiente para avançar com segurança na noite.',
      'Assim também age a Palavra de Deus na nossa caminhada devocional. Quando lemos e meditamos diariamente, mesmo por poucos minutos, recebemos a clareza necessária para as escolhas de hoje, protegendo-nos de tropeços desnecessários.',
      'A fé cresce como uma árvore bem cuidada: não por um grande impulso isolado, mas pelo alimento fiel de todos os dias. Continue reservando este encontro diário com Deus; ele iluminará toda a sua jornada.',
    ],
    reflectionQuestions: [
      'Que ensinamento bíblico recente tem servido de luz prática para suas escolhas nesta semana?',
      'Qual horário funciona melhor para tornar o devocional um hábito tranquilo na sua rotina?',
    ],
    practicalStep:
      'Escolha um horário fixo do dia (ao acordar, no almoço ou antes de dormir) para manter este momento de leitura e oração.',
    closingPrayer:
      'Senhor, obrigado pela tua Palavra que ilumina os meus passos. Guarda o meu coração fiel a este encontro diário contigo e guia-me sempre no caminho da verdade e da paz. Amém.',
  },
];

export function getDailyDevotionalForDate(
  date: Date,
  theme: DailyDevotionalTheme = 'dia',
): DailyDevotional {
  return selectDailyDevotional(DAILY_DEVOTIONALS_DATA, date, theme);
}
