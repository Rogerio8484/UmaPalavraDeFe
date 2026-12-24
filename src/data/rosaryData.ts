import type { RosaryMysterySet } from '../types';

export const ROSARY_CORE_PRAYERS = {
  sinalDaCruz:
    'Pelo sinal da Santa Cruz, livrai-nos, Deus, Nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.',
  oferecimento:
    'Divino Jesus, nós vos oferecemos este Terço que vamos rezar, meditando nos mistérios da nossa Redenção. Concedei-nos, por intercessão da Virgem Maria, Mãe de Deus e nossa Mãe, as virtudes necessárias para bem rezá-lo e a graça de alcançarmos as intenções que trazemos no coração. Amém.',
  creio:
    'Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.',
  paiNosso:
    'Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
  aveMaria:
    'Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.',
  gloria:
    'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',
  oMeuJesus:
    'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno; levai as almas todas para o céu e socorrei principalmente as que mais precisarem da vossa misericórdia.',
  agradecimento:
    'Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo; e para mais vos obrigar, vos saudamos com uma Salve Rainha:',
  salveRainha:
    'Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.',
};

export const ROSARY_OPENING_ARTWORK = {
  imageUrl: '/assets/rosary/rosario-abertura.jpg',
  artistCredit: 'Simone Cantarini · Nossa Senhora do Rosário (Domínio Público)',
};

export const ROSARY_MYSTERY_SETS: RosaryMysterySet[] = [
  {
    id: 'gozosos',
    name: 'Mistérios Gozosos',
    shortName: 'Gozosos',
    daysLabel: 'Segundas e Sábados',
    dayNumbers: [1, 6],
    accentSubtitle: 'A alegria da Encarnação e da infância de Jesus em Nazaré',
    mysteries: [
      {
        number: 1,
        title: 'A Anunciação do Anjo a Maria',
        reference: 'Lucas 1:26-38',
        scriptureQuote: 'Eis aqui a serva do Senhor; cumpra-se em mim segundo a tua palavra.',
        meditation:
          'Contemplamos a humildade de Maria ao acolher com fé o plano de Deus em Nazaré. Peçamos a graça de dizer "sim" à vontade do Senhor em cada dia.',
        spiritualFruit: 'Humildade e disponibilidade a Deus',
        imageUrl: '/assets/rosary/gozoso-1-anunciacao.jpg',
        artistCredit: 'Sandro Botticelli · Domínio Público',
      },
      {
        number: 2,
        title: 'A Visitação de Maria a Santa Isabel',
        reference: 'Lucas 1:39-45',
        scriptureQuote: 'Bendita és tu entre as mulheres, e bendito é o fruto do teu ventre.',
        meditation:
          'Maria se coloca prontamente a caminho para servir sua prima Isabel. Peçamos um coração atento às necessidades dos irmãos.',
        spiritualFruit: 'Caridade fraterna e serviço alegre',
        imageUrl: '/assets/rosary/gozoso-2-visitacao.jpg',
        artistCredit: 'Pinturicchio · Domínio Público',
      },
      {
        number: 3,
        title: 'O Nascimento de Jesus em Belém',
        reference: 'Lucas 2:1-14',
        scriptureQuote: 'Hoje, na cidade de Davi, vos nasceu o Salvador, que é Cristo, o Senhor.',
        meditation:
          'O Filho de Deus nasce na simplicidade de uma manjedoura, trazendo luz ao mundo. Peçamos desprendimento e paz no nosso lar.',
        spiritualFruit: 'Simplicidade de coração e espírito de pobreza',
        imageUrl: '/assets/rosary/gozoso-3-nascimento.jpg',
        artistCredit: 'Bernardo Daddi · Domínio Público',
      },
      {
        number: 4,
        title: 'A Apresentação do Menino Jesus no Templo',
        reference: 'Lucas 2:22-35',
        scriptureQuote: 'Os meus olhos já viram a tua salvação, luz para alumiar as nações.',
        meditation:
          'Maria e José oferecem o Menino ao Pai no Templo, onde o idoso Simeão o reconhece como Luz dos povos. Consagremos nossa vida ao Senhor.',
        spiritualFruit: 'Obediência e pureza de intenção',
        imageUrl: '/assets/rosary/gozoso-4-apresentacao.jpg',
        artistCredit: 'Arte Sacra Clássica · Domínio Público (CC0)',
      },
      {
        number: 5,
        title: 'O Encontro de Jesus no Templo',
        reference: 'Lucas 2:41-52',
        scriptureQuote: 'Não sabíeis que convém que eu esteja na casa de meu Pai?',
        meditation:
          'Após três dias de busca aflita, Maria e José reencontram Jesus no Templo. Peçamos perseverança para buscar Cristo acima de todas as coisas.',
        spiritualFruit: 'Alegria em reencontrar Jesus na oração',
        imageUrl: '/assets/rosary/gozoso-5-encontro-templo.jpg',
        artistCredit: 'Paolo Veronese · Domínio Público',
      },
    ],
  },
  {
    id: 'luminosos',
    name: 'Mistérios Luminosos',
    shortName: 'Luminosos',
    daysLabel: 'Quintas-feiras',
    dayNumbers: [4],
    accentSubtitle: 'A luz da vida pública de Jesus, o Evangelho e a Eucaristia',
    mysteries: [
      {
        number: 1,
        title: 'O Batismo de Jesus no Rio Jordão',
        reference: 'Mateus 3:13-17',
        scriptureQuote: 'Este é o meu Filho amado, em quem me comprazo.',
        meditation:
          'Jesus entra nas águas do Jordão e o Espírito Santo desce sobre Ele. Renovemos a graça do nosso Batismo e a consciência de sermos filhos amados do Pai.',
        spiritualFruit: 'Fidelidade às promessas do Batismo',
        imageUrl: '/assets/rosary/luminoso-1-batismo.jpg',
        artistCredit: 'Pietro Perugino · Domínio Público',
      },
      {
        number: 2,
        title: 'A Autorrevelação de Jesus nas Bodas de Caná',
        reference: 'João 2:1-11',
        scriptureQuote: 'Fazei tudo quanto ele vos disser.',
        meditation:
          'Atento à súplica materna de Maria, Jesus transforma a água em vinho novo. Confiemos a Ele as faltas e alegrias das nossas famílias.',
        spiritualFruit: 'Confiança na intercessão de Maria',
        imageUrl: '/assets/rosary/luminoso-2-cana.jpg',
        artistCredit: 'Arte Sacra Clássica · Domínio Público',
      },
      {
        number: 3,
        title: 'O Anúncio do Reino de Deus e o Convite à Conversão',
        reference: 'Marcos 1:14-15',
        scriptureQuote: 'O tempo está cumprido, e o reino de Deus está próximo. Arrependei-vos, e crede no evangelho.',
        meditation:
          'Jesus percorre vilas e montanhas anunciando as Bem-Aventuranças e curando os aflitos. Peçamos um coração aberto à conversão diária.',
        spiritualFruit: 'Conversão sincera e amor ao Evangelho',
        imageUrl: '/assets/rosary/luminoso-3-anuncio-reino.jpg',
        artistCredit: 'Carl Bloch · Domínio Público',
      },
      {
        number: 4,
        title: 'A Transfiguração de Jesus no Monte Tabor',
        reference: 'Mateus 17:1-8',
        scriptureQuote: 'Este é o meu Filho amado; a ele ouvi.',
        meditation:
          'Diante de Pedro, Tiago e João, o rosto de Jesus resplandece como o sol. Peçamos luz para atravessar as provações com esperança.',
        spiritualFruit: 'Desejo de santidade e escuta da Palavra',
        imageUrl: '/assets/rosary/luminoso-4-transfiguracao.jpg',
        artistCredit: 'Giovanni Bellini · Domínio Público',
      },
      {
        number: 5,
        title: 'A Instituição da Eucaristia',
        reference: 'Lucas 22:14-20',
        scriptureQuote: 'Isto é o meu corpo, que por vós é dado; fazei isto em memória de mim.',
        meditation:
          'Na Última Ceia, Jesus faz-se alimento de vida eterna e lava os pés dos discípulos. Cresçamos no amor à Eucaristia e ao serviço humilde.',
        spiritualFruit: 'Devoção eucarística e entrega generosa',
        imageUrl: '/assets/rosary/luminoso-5-eucaristia.jpg',
        artistCredit: 'Leonardo da Vinci · Domínio Público',
      },
    ],
  },
  {
    id: 'dolorosos',
    name: 'Mistérios Dolorosos',
    shortName: 'Dolorosos',
    daysLabel: 'Terças e Sextas',
    dayNumbers: [2, 5],
    accentSubtitle: 'O amor extremo de Cristo em sua Paixão e Cruz por nossa salvação',
    mysteries: [
      {
        number: 1,
        title: 'A Agonia de Jesus no Horto das Oliveiras',
        reference: 'Lucas 22:39-46',
        scriptureQuote: 'Todavia não se faça a minha vontade, mas a tua.',
        meditation:
          'Em profunda angústia no Getsêmani, Jesus reza com confiança ao Pai. Peçamos fortaleza na oração quando a noite parecer escura.',
        spiritualFruit: 'Perseverança na oração e entrega ao Pai',
        imageUrl: '/assets/rosary/doloroso-1-horto.jpg',
        artistCredit: 'Andrea Mantegna · Domínio Público',
      },
      {
        number: 2,
        title: 'A Flagelação de Nosso Senhor Jesus Cristo',
        reference: 'João 19:1',
        scriptureQuote: 'Pelas suas pisaduras fomos sarados.',
        meditation:
          'Jesus sofre em silêncio a violência para curar as feridas da humanidade. Peçamos pureza de coração e respeito pela dignidade de cada pessoa.',
        spiritualFruit: 'Domínio próprio e compaixão pelos que sofrem',
        imageUrl: '/assets/rosary/doloroso-2-flagelacao.jpg',
        artistCredit: 'Caravaggio · Domínio Público',
      },
      {
        number: 3,
        title: 'A Coroação de Espinhos',
        reference: 'Mateus 27:27-31',
        scriptureQuote: 'O meu reino não é deste mundo.',
        meditation:
          'Rei manso e humilde, Cristo aceita a zombaria sem responder com ódio. Peçamos cura do orgulho e coragem para testemunhar a fé.',
        spiritualFruit: 'Humildade diante das incompreensões',
        imageUrl: '/assets/rosary/doloroso-3-coroacao-espinhos.jpg',
        artistCredit: 'El Greco · Domínio Público',
      },
      {
        number: 4,
        title: 'Jesus Carrega a Cruz ao Calvário',
        reference: 'Lucas 23:26-32',
        scriptureQuote: 'Se alguém quiser vir após mim, tome cada dia a sua cruz e siga-me.',
        meditation:
          'Unido às nossas cruzes diárias, Jesus caminha até o Calvário e acolhe a ajuda de Simão Cirineu. Peçamos paciência nas dificuldades.',
        spiritualFruit: 'Paciência e solidariedade nas provações',
        imageUrl: '/assets/rosary/doloroso-4-caminho-calvario.jpg',
        artistCredit: 'Ticiano (Titian) · Domínio Público',
      },
      {
        number: 5,
        title: 'A Crucificação e Morte de Jesus',
        reference: 'João 19:25-30',
        scriptureQuote: 'Pai, perdoa-lhes, porque não sabem o que fazem.',
        meditation:
          'Do alto da Cruz, Jesus nos entrega Maria como Mãe e oferece sua vida por amor. Peçamos a graça de perdoar e amar até o fim.',
        spiritualFruit: 'Perdão generoso e amor fiel à Cruz',
        imageUrl: '/assets/rosary/doloroso-5-crucificacao.jpg',
        artistCredit: 'Anthony van Dyck · Domínio Público',
      },
    ],
  },
  {
    id: 'gloriosos',
    name: 'Mistérios Gloriosos',
    shortName: 'Gloriosos',
    daysLabel: 'Quartas e Domingos',
    dayNumbers: [0, 3],
    accentSubtitle: 'A vitória da Ressurreição, Pentecostes e a glória eterna',
    mysteries: [
      {
        number: 1,
        title: 'A Ressurreição de Nosso Senhor Jesus Cristo',
        reference: 'Mateus 28:1-10',
        scriptureQuote: 'Não está aqui, porque já ressuscitou, como havia dito.',
        meditation:
          'A morte não tem a última palavra: Cristo vive e caminha conosco! Peçamos fé vibrante e renovação interior.',
        spiritualFruit: 'Fé firme e alegria pascal',
        imageUrl: '/assets/rosary/glorioso-1-ressurreicao.jpg',
        artistCredit: 'Pietro Perugino · Domínio Público',
      },
      {
        number: 2,
        title: 'A Ascensão de Jesus ao Céu',
        reference: 'Atos 1:6-11',
        scriptureQuote: 'Eis que eu estou convosco todos os dias, até a consumação dos séculos.',
        meditation:
          'Jesus sobe ao Pai para preparar-nos morada e envia os discípulos em missão. Peçamos esperança nas coisas do alto.',
        spiritualFruit: 'Esperança cristã e ardor missionário',
        imageUrl: '/assets/rosary/glorioso-2-ascensao.jpg',
        artistCredit: 'John Singleton Copley · Domínio Público',
      },
      {
        number: 3,
        title: 'A Vinda do Espírito Santo em Pentecostes',
        reference: 'Atos 2:1-11',
        scriptureQuote: 'Todos foram cheios do Espírito Santo e começaram a anunciar as maravilhas de Deus.',
        meditation:
          'Reunidos em oração com Maria no Cenáculo, os discípulos recebem o Espírito Santo. Peçamos os dons da sabedoria, fortaleza e paz.',
        spiritualFruit: 'Abertura aos dons do Espírito Santo',
        imageUrl: '/assets/rosary/glorioso-3-pentecostes.jpg',
        artistCredit: 'Johann Michael Rottmayr · Domínio Público',
      },
      {
        number: 4,
        title: 'A Assunção de Nossa Senhora ao Céu',
        reference: 'Lucas 1:48-49',
        scriptureQuote: 'Grandes coisas me fez o Poderoso; e santo é o seu nome.',
        meditation:
          'Maria é elevada em corpo e alma à glória celeste, sinal de consolação e esperança segura para toda a Igreja peregrina.',
        spiritualFruit: 'Confiança na vida eterna e devoção filial',
        imageUrl: '/assets/rosary/glorioso-4-assuncao.jpg',
        artistCredit: 'Peter Paul Rubens · Domínio Público',
      },
      {
        number: 5,
        title: 'A Coroação de Maria como Rainha do Céu e da Terra',
        reference: 'Apocalipse 12:1',
        scriptureQuote: 'Apareceu no céu um grande sinal: uma mulher vestida do sol, com uma coroa de doze estrelas.',
        meditation:
          'Contemplamos Maria junto a Cristo, intercedendo continuamente por seus filhos. Confiemos nossa vida e nossa pátria à sua proteção materna.',
        spiritualFruit: 'Perseverança final e amor à Igreja',
        imageUrl: '/assets/rosary/glorioso-5-coroacao-maria.jpg',
        artistCredit: 'Jacopo di Mino del Pellicciaio · Domínio Público',
      },
    ],
  },
];
