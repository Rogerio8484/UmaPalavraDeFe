import type { ClassicPrayer, ClassicPrayerCategory } from '../types';

export const CLASSIC_PRAYER_CATEGORIES: Array<{ id: ClassicPrayerCategory; label: string }> = [
  { id: 'todas', label: 'Todas (12)' },
  { id: 'biblicas', label: 'Bíblicas' },
  { id: 'marianas', label: 'Marianas' },
  { id: 'protecao', label: 'Proteção' },
  { id: 'tradicao', label: 'Tradição e Santos' },
];

export const CLASSIC_CATHOLIC_PRAYERS: ClassicPrayer[] = [
  {
    id: 'pai-nosso',
    title: 'Pai Nosso',
    latinTitle: 'Pater Noster',
    category: 'biblicas',
    categoryLabel: 'Bíblica',
    century: 'Século I',
    shortSubtitle: 'A oração ensinada pelo próprio Jesus Cristo',
    text: [
      'Pai nosso que estais nos céus, santificado seja o vosso nome;',
      'venha a nós o vosso reino, seja feita a vossa vontade assim na terra como no céu.',
      'O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas assim como nós perdoamos a quem nos tem ofendido;',
      'e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
    ],
    originTitle: 'Ensinada por Jesus nos Evangelhos (Mt 6:9-13 e Lc 11:2-4)',
    originSummary:
      'É a oração por excelência dos cristãos, transmitida diretamente por Jesus quando seus discípulos lhe pediram: "Senhor, ensina-nos a rezar". Desde a Igreja primitiva (como registra a Didaqué, por volta do final do século I), era rezada diariamente pelos fiéis.',
    historicalNote:
      'Tertuliano, no século III, chamou o Pai Nosso de "o resumo de todo o Evangelho", por reunir a confiança filial em Deus Pai, o pedido pelo sustento diário e o compromisso com o perdão.',
    iconKind: 'book',
  },
  {
    id: 'ave-maria',
    title: 'Ave Maria',
    latinTitle: 'Ave Maria',
    category: 'marianas',
    categoryLabel: 'Mariana',
    century: 'Séculos I – XVI',
    shortSubtitle: 'Saudação angélica e súplica à Mãe de Jesus',
    text: [
      'Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus.',
      'Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.',
    ],
    originTitle: 'Evangelho de Lucas, Concílio de Éfeso (431) e Século XVI',
    originSummary:
      'A primeira parte une duas passagens bíblicas do Evangelho de São Lucas: a saudação do Arcanjo Gabriel na Anunciação (Lc 1:28) e as palavras de Santa Isabel na Visitação (Lc 1:42). A segunda parte ("Santa Maria, Mãe de Deus...") amadureceu após o Concílio de Éfeso (431), que proclamou Maria Mãe de Deus (Theotókos).',
    historicalNote:
      'A forma completa atual foi oficializada no Breviário Romano pelo Papa São Pio V em 1568, tornando-se o coração da oração do Santo Terço.',
    iconKind: 'rose',
  },
  {
    id: 'gloria-ao-pai',
    title: 'Glória ao Pai',
    latinTitle: 'Gloria Patri',
    category: 'biblicas',
    categoryLabel: 'Bíblica',
    century: 'Século IV',
    shortSubtitle: 'Doxologia de louvor à Santíssima Trindade',
    text: [
      'Glória ao Pai, ao Filho e ao Espírito Santo.',
      'Como era no princípio, agora e sempre. Amém.',
    ],
    originTitle: 'Liturgia da Igreja Antiga e Século IV',
    originSummary:
      'Inspirada na fórmula batismal de Mateus 28:19 e nos louvores das cartas apostólicas, a "doxologia menor" consolidou-se no século IV para proclamar a igualdade divina do Pai, do Filho e do Espírito Santo diante das controvérsias arianas.',
    historicalNote:
      'Desde a antiguidade cristã, passou a encerrar cada salmo na Liturgia das Horas e cada dezena do Santo Terço.',
    iconKind: 'flame',
  },
  {
    id: 'credo-apostolico',
    title: 'Credo (Símbolo dos Apóstolos)',
    latinTitle: 'Symbolum Apostolorum',
    category: 'tradicao',
    categoryLabel: 'Tradição',
    century: 'Séculos II – IV',
    shortSubtitle: 'Profissão de fé batismal da Igreja antiga',
    text: [
      'Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor;',
      'que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado;',
      'desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.',
      'Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.',
    ],
    originTitle: 'Antigo Símbolo Batismal de Roma (Séculos II a IV)',
    originSummary:
      'O Credo Apostólico desenvolveu-se a partir das perguntas feitas aos catecúmenos no momento do Batismo na Igreja de Roma. Seu nome recorda que ele sintetiza fielmente a pregação transmitida pelos Doze Apóstolos.',
    historicalNote:
      'A palavra grega "symbolon" significava sinal de reconhecimento: recitar o Credo era o sinal que unia os cristãos numa mesma fé em todo o mundo antigo.',
    iconKind: 'cross',
  },
  {
    id: 'salve-rainha',
    title: 'Salve Rainha',
    latinTitle: 'Salve Regina',
    category: 'marianas',
    categoryLabel: 'Mariana',
    century: 'Século XI (c. 1050)',
    shortSubtitle: 'Antífona medieval de confiança filial a Maria',
    text: [
      'Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas.',
      'Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria.',
      'V. Rogai por nós, Santa Mãe de Deus. R. Para que sejamos dignos das promessas de Cristo. Amém.',
    ],
    originTitle: 'Mosteiro de Reichenau — Atribuída a Hermano, o Aleijado (c. 1050)',
    originSummary:
      'Tradicionalmente atribuída ao monge beneditino Hermano de Reichenau (1013–1054), na Alemanha, a Salve Rainha tornou-se uma das mais célebres antífonas marianas da cristandade, difundida pelos mosteiros de Cluny e Cister.',
    historicalNote:
      'No século XII, São Bernardo de Claraval teria acrescentado as exclamações finais ("ó clemente, ó piedosa, ó doce sempre Virgem Maria"). Hoje encerra o Santo Terço em todo o Brasil.',
    iconKind: 'rose',
  },
  {
    id: 'oracao-sao-francisco',
    title: 'Oração de São Francisco (Instrumento de Paz)',
    latinTitle: 'Oração pela Paz',
    category: 'tradicao',
    categoryLabel: 'Espiritualidade Franciscana',
    century: 'Século XX (1912)',
    shortSubtitle: 'Súplica universal pela paz, perdão e reconciliação',
    text: [
      'Senhor, fazei-me instrumento de vossa paz. Onde houver ódio, que eu leve o amor; onde houver ofensa, que eu leve o perdão; onde houver discórdia, que eu leve a união; onde houver dúvida, que eu leve a fé.',
      'Onde houver erro, que eu leve a verdade; onde houver desespero, que eu leve a esperança; onde houver tristeza, que eu leve a alegria; onde houver trevas, que eu leve a luz.',
      'Ó Mestre, fazei que eu procure mais consolar que ser consolado; compreender que ser compreendido; amar que ser amado. Pois é dando que se recebe, é perdoando que se é perdoado, e é morrendo que se vive para a vida eterna. Amém.',
    ],
    originTitle: 'Publicada em 1912 na França e inspirada na espiritualidade de São Francisco',
    originSummary:
      'Embora popularmente conhecida como Oração de São Francisco, o registro impresso mais antigo conhecido apareceu anonimamente em dezembro de 1912 na pequena revista francesa "La Clochette", durante os anos que antecederam a Primeira Guerra Mundial.',
    historicalNote:
      'Por traduzir com tamanha fidelidade o espírito de paz e humildade de São Francisco de Assis (1181–1226), foi impressa no verso de estampas do santo a partir de 1920 e adotada pelo mundo inteiro.',
    iconKind: 'olive',
  },
  {
    id: 'vinde-espirito-santo',
    title: 'Vinde, Espírito Santo',
    latinTitle: 'Veni, Sancte Spiritus',
    category: 'biblicas',
    categoryLabel: 'Bíblica e Litúrgica',
    century: 'Séculos XI – XIII',
    shortSubtitle: 'Invocação da luz, sabedoria e consolo do Espírito',
    text: [
      'Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.',
      'Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra.',
      'Oremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, Senhor nosso. Amém.',
    ],
    originTitle: 'Antífona de Pentecostes (Século XI) e Salmo 104:30',
    originSummary:
      'Esta invocação une a antífona litúrgica de Pentecostes surgida no século XI com o versículo bíblico do Salmo 104:30 ("Enviai o vosso Espírito e tudo será criado") e a coleta tradicional da Missa do Espírito Santo.',
    historicalNote:
      'É rezada pelos católicos antes de decisões importantes, estudos, reuniões e leituras das Sagradas Escrituras para pedir discernimento.',
    iconKind: 'dove',
  },
  {
    id: 'santo-anjo',
    title: 'Oração ao Santo Anjo da Guarda',
    latinTitle: 'Angele Dei',
    category: 'protecao',
    categoryLabel: 'Proteção',
    century: 'Século XI',
    shortSubtitle: 'Oração tradicional de proteção para crianças e famílias',
    text: [
      'Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina,',
      'sempre me rege, me guarda, me governa e me ilumina. Amém.',
    ],
    originTitle: 'Tradição Monástica Medieval (Século XI)',
    originSummary:
      'O texto latino original ("Angele Dei, qui custos es mei...") remonta ao século XI e aparece em escritos ligados ao monge beneditino Reginaldo de Cantuária, discípulo de Santo Anselmo, fundamentado em passagens bíblicas como Êxodo 23:20 e Salmos 91:11.',
    historicalNote:
      'No Brasil, tornou-se uma das primeiras orações ensinadas pelos pais e avós às crianças na hora de dormir.',
    iconKind: 'shield',
  },
  {
    id: 'sao-miguel-arcanjo',
    title: 'Oração a São Miguel Arcanjo',
    latinTitle: 'Sancte Michael Archangele',
    category: 'protecao',
    categoryLabel: 'Proteção',
    century: 'Século XIX (1886)',
    shortSubtitle: 'Súplica de defesa espiritual composta pelo Papa Leão XIII',
    text: [
      'São Miguel Arcanjo, defendei-nos no combate, sede o nosso refúgio contra as maldades e ciladas do demônio.',
      'Ordene-lhe Deus, instantemente o pedimos, e vós, príncipe da milícia celeste, pela virtude divina, precipitai no inferno a satanás e aos outros espíritos malignos que andam pelo mundo para perder as almas. Amém.',
    ],
    originTitle: 'Composta pelo Papa Leão XIII em 1886',
    originSummary:
      'O Papa Leão XIII redigiu esta oração em 1886 e determinou que fosse rezada ao final das Missas rezadas em toda a Igreja (as chamadas "Orações Leoninas"), pedindo a proteção divina sobre a Igreja e as famílias em tempos de provação.',
    historicalNote:
      'O nome Miguel (em hebraico, Mi-ka-El) significa "Quem como Deus?", recordando o arcanjo mencionado no livro de Daniel e no Apocalipse.',
    iconKind: 'shield',
  },
  {
    id: 'alma-de-cristo',
    title: 'Alma de Cristo',
    latinTitle: 'Anima Christi',
    category: 'tradicao',
    categoryLabel: 'Eucarística',
    century: 'Século XIV',
    shortSubtitle: 'Oração clássica de ação de graças após a Comunhão',
    text: [
      'Alma de Cristo, santificai-me. Corpo de Cristo, salvai-me. Sangue de Cristo, inebriai-me. Água do lado de Cristo, lavai-me. Paixão de Cristo, confortai-me.',
      'Ó bom Jesus, ouvi-me. Dentro de vossas chagas, escondei-me. Não permitais que me separe de vós. Do espírito maligno, defendei-me.',
      'Na hora da minha morte, chamai-me e mandai-me ir para vós, para que com os vossos santos vos louve por todos os séculos dos séculos. Amém.',
    ],
    originTitle: 'Século XIV — Popularizada por Santo Inácio de Loyola',
    originSummary:
      'De autor desconhecido no início do século XIV (encontrada em manuscritos da época do Papa João XXII, por volta de 1330), a Anima Christi ganhou fama mundial quando Santo Inácio de Loyola a colocou na abertura de seus "Exercícios Espirituais" no século XVI.',
    historicalNote:
      'Até hoje é uma das orações mais queridas para a ação de graças depois da Santa Comunhão.',
    iconKind: 'chalice',
  },
  {
    id: 'ato-de-contricao',
    title: 'Ato de Contrição',
    latinTitle: 'Actus Contritionis',
    category: 'tradicao',
    categoryLabel: 'Penitencial',
    century: 'Século XVI',
    shortSubtitle: 'Pedido sincero de perdão e propósito de conversão',
    text: [
      'Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável.',
      'Prometo, com a vossa graça, esforçar-me para ser bom e nunca mais pecar. Meu Jesus, misericórdia! Amém.',
    ],
    originTitle: 'Tradição Penitencial e Catecismos Pós-Concílio de Trento (Século XVI)',
    originSummary:
      'Inspirada no Salmo 51 ("Coração contrito e humilhado não desprezarás, ó Deus"), a fórmula breve do Ato de Contrição foi consolidada nos catecismos católicos após o Concílio de Trento (1545–1563) para ajudar os fiéis no exame de consciência diário e na Confissão.',
    historicalNote:
      'Muitas famílias católicas rezam o Ato de Contrição à noite, entregando o dia à misericórdia de Deus antes de dormir.',
    iconKind: 'cross',
  },
  {
    id: 'lembrai-vos',
    title: 'Lembrai-vos (Memorare)',
    latinTitle: 'Memorare',
    category: 'marianas',
    categoryLabel: 'Mariana',
    century: 'Século XV',
    shortSubtitle: 'Oração de entrega confiante nas horas difíceis',
    text: [
      'Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado.',
      'Animado eu, pois, com igual confiança, a vós, Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro aos vossos pés.',
      'Não desprezeis as minhas súplicas, ó Mãe do Filho de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.',
    ],
    originTitle: 'Século XV na França — Popularizada no Século XVII',
    originSummary:
      'O texto faz parte de uma oração mariana mais longa do século XV ("Ad sanctitatis tuae pedes") e foi amplamente divulgada no século XVII pelo sacerdote francês Claude Bernard, que experimentou profunda cura e a distribuía em folhetos aos pobres e doentes.',
    historicalNote:
      'Embora frequentemente associada a São Bernardo de Claraval, sua forma atual tornou-se patrimônio querido da piedade popular nos últimos quatro séculos.',
    iconKind: 'rose',
  },
];
