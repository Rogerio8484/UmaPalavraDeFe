import type { DailyPrayer, DailyPrayerMoment } from '../types';
import { getDeterministicDateIndex } from '../utils/devotionalUtils';

export const DAILY_PRAYER_MOMENTS: Array<{ id: DailyPrayerMoment; label: string }> = [
  { id: 'dia', label: 'Oração do Dia' },
  { id: 'manha', label: 'Manhã' },
  { id: 'meio-dia', label: 'Meio-dia' },
  { id: 'noite', label: 'Noite' },
  { id: 'familia', label: 'Família' },
  { id: 'cura', label: 'Cura e Paz' },
  { id: 'gratidao', label: 'Gratidão' },
];

export const ROTATING_DAILY_PRAYERS: DailyPrayer[] = [
  {
    id: 'dia-confianca',
    title: 'Oração de Confiança e Paz para Hoje',
    moment: 'dia',
    momentLabel: 'Oração do Dia',
    openingVerse: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.',
    openingReference: 'Salmos 37:5',
    body: [
      'Senhor meu Deus, coloco este novo dia diante do vosso altar com o coração aberto e confiante. Obrigado pelo dom da vida, pelo fôlego que me sustenta e pela certeza de que o vosso olhar jamais se afasta de mim.',
      'Iluminai os meus pensamentos, guardai as minhas palavras e dai-me sabedoria em cada decisão. Onde houver pressa, concedei-me serenidade; onde houver medo, derramai a vossa coragem; onde houver cansaço, renovai as minhas forças.',
      'Abençoai a minha família, o meu trabalho e todas as pessoas que cruzarem o meu caminho hoje, para que eu seja sinal da vossa bondade e da vossa paz. Amém.',
    ],
    invocation: 'Jesus, eu confio em vós!',
    intention: 'Pela serenidade no coração e sabedoria nas escolhas deste dia.',
  },
  {
    id: 'dia-luz-esperanca',
    title: 'Oração para Renovar a Esperança',
    moment: 'dia',
    momentLabel: 'Oração do Dia',
    openingVerse: 'O Senhor é a minha luz e a minha salvação; a quem temerei?',
    openingReference: 'Salmos 27:1',
    body: [
      'Pai de misericórdia, na quietude deste momento venho buscar a vossa luz para os meus passos. Vós conheceis cada esperança que trago no peito e cada batalha silenciosa que atravesso.',
      'Afastai do meu coração toda inquietação e desânimo. Ensinai-me a enxergar a vossa Providência mesmo nas pequenas coisas e a caminhar com fé firme, sabendo que nada é impossível para o vosso amor.',
      'Ficai comigo, Senhor, da manhã até o anoitecer, protegendo o meu lar e cobrindo de bênçãos todos aqueles que eu amo. Amém.',
    ],
    invocation: 'Sagrado Coração de Jesus, eu confio e espero em vós!',
    intention: 'Pelo fortalecimento da esperança nos desafios cotidianos.',
  },
  {
    id: 'dia-providencia',
    title: 'Oração pela Proteção e Direção Divina',
    moment: 'dia',
    momentLabel: 'Oração do Dia',
    openingVerse: 'Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.',
    openingReference: 'Salmos 119:105',
    body: [
      'Senhor Jesus Cristo, guia fiel da minha vida, peço-vos hoje um coração atento à vossa voz. Não permitais que eu me perca nas distrações nem que a impaciência endureça o meu olhar.',
      'Guardai a entrada e a saída da minha casa, abençoai o pão sobre a nossa mesa e enviai os vossos anjos para nos proteger de todo mal visível e invisível.',
      'Que tudo o que eu fizer neste dia seja oferecido com amor, retidão e gratidão ao Pai. Amém.',
    ],
    invocation: 'Senhor, permanecei conosco!',
    intention: 'Pela proteção da casa, do trabalho e da caminhada diária.',
  },
  {
    id: 'dia-misericordia',
    title: 'Oração de Entrega e Misericórdia',
    moment: 'dia',
    momentLabel: 'Oração do Dia',
    openingVerse: 'As misericórdias do Senhor são a causa de não sermos consumidos; renovam-se cada manhã.',
    openingReference: 'Lamentações 3:22-23',
    body: [
      'Deus eterno e compassivo, acolhei as minhas fragilidades e transformai-as em ocasiões da vossa graça. Quando me faltar paciência, dai-me o vosso perdão; quando me faltar clareza, enviai o vosso Espírito Santo.',
      'Curai as feridas antigas, reconciliai os corações distantes e tornai a minha casa um lugar de respeito, oração e alegria simples.',
      'A vós entrego o passado na vossa misericórdia, o presente no vosso amor e o futuro na vossa Providência. Amém.',
    ],
    invocation: 'Espírito Santo, fonte de luz, guiai-me hoje!',
    intention: 'Pela reconciliação, mansidão e cura interior.',
  },
];

export const MOMENT_PRAYERS: Record<Exclude<DailyPrayerMoment, 'dia'>, DailyPrayer> = {
  manha: {
    id: 'momento-manha',
    title: 'Oração da Manhã — Oferecimento do Dia',
    moment: 'manha',
    momentLabel: 'Oração da Manhã',
    openingVerse: 'Pela manhã ouvirás a minha voz, ó Senhor; pela manhã apresentarei a ti a minha oração.',
    openingReference: 'Salmos 5:3',
    body: [
      'Senhor, ao despertar para este novo amanhecer, ofereço-vos o meu coração, os meus pensamentos, as minhas palavras e o trabalho das minhas mãos.',
      'Acompanhai-me em cada tarefa, livrai-me das armadilhas da pressa e dai-me olhos atentos para servir com alegria a quem precisar de mim.',
      'Que a vossa bênção repouse sobre este dia desde a primeira até a última hora. Amém.',
    ],
    invocation: 'Tudo por Jesus, nada sem Maria!',
    intention: 'Consagrar o início do dia e o trabalho nas mãos de Deus.',
  },
  'meio-dia': {
    id: 'momento-meio-dia',
    title: 'Oração do Meio-Dia — Pausa na Presença de Deus',
    moment: 'meio-dia',
    momentLabel: 'Oração do Meio-Dia',
    openingVerse: 'Aquietai-vos, e sabei que eu sou Deus.',
    openingReference: 'Salmos 46:10',
    body: [
      'Senhor, no meio da agitação das tarefas, faço esta breve pausa para voltar o olhar para vós. Obrigado por tudo o que já realizei até aqui e pelas pessoas com quem convivo.',
      'Renovai o meu ânimo para a segunda metade do dia, acalmai o ritmo acelerado do meu coração e conservai-me fiel na justiça, na paciência e na bondade.',
      'Dai-nos o pão de cada dia e lembrai-vos dos que têm fome de alimento e de esperança. Amém.',
    ],
    invocation: 'Senhor, renovai as minhas forças!',
    intention: 'Recolher o coração no meio da jornada e renovar a paz.',
  },
  noite: {
    id: 'momento-noite',
    title: 'Oração da Noite — Descanso sob a Guarda de Deus',
    moment: 'noite',
    momentLabel: 'Oração da Noite',
    openingVerse: 'Em paz também me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.',
    openingReference: 'Salmos 4:8',
    body: [
      'Pai amado, ao encerrar este dia, agradeço por todas as graças recebidas, pelas pequenas alegrias e pelos livramentos que nem cheguei a perceber.',
      'Peço-vos perdão pelas faltas cometidas por pensamentos, palavras ou omissões. Entrego nas vossas mãos as pendências que ficam para amanhã e confio o meu descanso ao vosso cuidado.',
      'Guardai o nosso sono, velai sobre a nossa família e concedei-nos despertar amanhã com saúde e coração grato. Amém.',
    ],
    invocation: 'Em vossas mãos, Senhor, entrego o meu espírito!',
    intention: 'Agradecer o dia vivido e descansar em paz.',
  },
  familia: {
    id: 'momento-familia',
    title: 'Oração pela Família e pelo Lar',
    moment: 'familia',
    momentLabel: 'Pela Família',
    openingVerse: 'Eu e a minha casa serviremos ao Senhor.',
    openingReference: 'Josué 24:15',
    body: [
      'Senhor Deus, que na Sagrada Família de Nazaré nos destes um modelo de amor e fidelidade, derramai a vossa bênção sobre o nosso lar.',
      'Guardai os nossos pais, filhos, esposos e parentes; fortalecei o diálogo, curai qualquer desentendimento e fazei crescer entre nós o perdão, o respeito e a ternura.',
      'Que nunca falte nesta casa o pão na mesa, a saúde no corpo e a vossa presença viva no meio de nós. Amém.',
    ],
    invocation: 'Jesus, Maria e José, nossa família vossa é!',
    intention: 'Pela união, proteção e saúde de todos os familiares.',
  },
  cura: {
    id: 'momento-cura',
    title: 'Oração por Cura, Alívio e Serenidade',
    moment: 'cura',
    momentLabel: 'Cura e Paz',
    openingVerse: 'Sara-me, Senhor, e sararei; salva-me, e serei salvo.',
    openingReference: 'Jeremias 17:14',
    body: [
      'Senhor Jesus, Médico das almas e dos corpos, aproximai-vos com ternura de toda dor física, emocional ou espiritual que pesa sobre nós e sobre os nossos enfermos.',
      'Derramai o bálsamo da vossa paz sobre a ansiedade, fortalecei os médicos e cuidadores e concedei a graça da restauração segundo a vossa santa vontade.',
      'Que o vosso consolo abrace cada coração aflito e reacenda a chama da confiança. Amém.',
    ],
    invocation: 'Senhor, tende piedade de nós e curai-nos!',
    intention: 'Pelos enfermos, pelos aflitos e pelo alívio da ansiedade.',
  },
  gratidao: {
    id: 'momento-gratidao',
    title: 'Oração de Ação de Graças',
    moment: 'gratidao',
    momentLabel: 'Gratidão',
    openingVerse: 'Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.',
    openingReference: '1 Tessalonicenses 5:18',
    body: [
      'Meu Deus e meu Senhor, hoje não venho apenas pedir, mas sobretudo agradecer. Obrigado pela vida, pela fé, pelos amigos sinceros e por cada novo recomeço que a vossa graça me oferece.',
      'Obrigado até pelas provações que me ensinaram a confiar mais em vós e a valorizar o que realmente importa.',
      'Conservai em mim um coração grato, generoso e sempre disposto a repartir as bênçãos recebidas. Amém.',
    ],
    invocation: 'Demos graças ao Senhor, nosso Deus!',
    intention: 'Reconhecer e louvar a fidelidade de Deus em tudo.',
  },
};

export function getDailyPrayerForDate(date: Date, moment: DailyPrayerMoment): DailyPrayer {
  if (moment !== 'dia') {
    return MOMENT_PRAYERS[moment];
  }
  const idx = getDeterministicDateIndex(date, ROTATING_DAILY_PRAYERS.length);
  return ROTATING_DAILY_PRAYERS[idx];
}
