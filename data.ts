export const worldData: Record<string, {
  nome: string;
  regioes: { nome: string; capital: string; regiao: string; cultura: string; }[];
}> = {
  'Brasil': {
    nome: 'Brasil',
    regioes: [
      { nome: 'Acre', capital: 'Rio Branco', regiao: 'Norte', cultura: 'Forte influência indígena e nordestina, com destaque para o Festival do Açaí e lendas amazônicas.' },
      { nome: 'Alagoas', capital: 'Maceió', regiao: 'Nordeste', cultura: 'Rica em folclore, como o Guerreiro e o Pastoril, e artesanato de filé.' },
      { nome: 'Amapá', capital: 'Macapá', regiao: 'Norte', cultura: 'Destaque para o Marabaixo, manifestação cultural de origem africana e festas religiosas.' },
      { nome: 'Amazonas', capital: 'Manaus', regiao: 'Norte', cultura: 'Festival de Parintins (Boi-Bumbá) e rica culinária baseada em peixes e mandioca.' },
      { nome: 'Bahia', capital: 'Salvador', regiao: 'Nordeste', cultura: 'Berço do samba de roda, capoeira, acarajé e forte herança afro-brasileira.' },
      { nome: 'Ceará', capital: 'Fortaleza', regiao: 'Nordeste', cultura: 'Literatura de cordel, humoristas, forró e artesanato em renda e barro.' },
      { nome: 'Distrito Federal', capital: 'Brasília', regiao: 'Centro-Oeste', cultura: 'Mistura de culturas de todo o Brasil, arquitetura modernista e o tradicional rock de Brasília.' },
      { nome: 'Espírito Santo', capital: 'Vitória', regiao: 'Sudeste', cultura: 'Congo capixaba, moqueca (com panela de barro) e influência italiana e alemã.' },
      { nome: 'Goiás', capital: 'Goiânia', regiao: 'Centro-Oeste', cultura: 'Música sertaneja, Festa do Divino, empadão goiano e pratos com pequi.' },
      { nome: 'Maranhão', capital: 'São Luís', regiao: 'Nordeste', cultura: 'Bumba meu boi, reggae (Jamaica brasileira), tambor de crioula e azulejaria colonial.' },
      { nome: 'Mato Grosso', capital: 'Cuiabá', regiao: 'Centro-Oeste', cultura: 'Siriri, cururu, viola de cocho e forte influência pantaneira e indígena.' },
      { nome: 'Mato Grosso do Sul', capital: 'Campo Grande', regiao: 'Centro-Oeste', cultura: 'Sopa paraguaya, consumo de tereré e mistura de influências indígenas e fronteiriças.' },
      { nome: 'Minas Gerais', capital: 'Belo Horizonte', regiao: 'Sudeste', cultura: 'Culinária farta (pão de queijo, feijão tropeiro), cidades históricas e o tradicional congado.' },
      { nome: 'Pará', capital: 'Belém', regiao: 'Norte', cultura: 'Carimbó, Círio de Nazaré, culinária marcante como tacacá e açaí com peixe frito.' },
      { nome: 'Paraíba', capital: 'João Pessoa', regiao: 'Nordeste', cultura: 'Festas juninas tradicionais (Maior São João do Mundo), muito forró e literatura de cordel.' },
      { nome: 'Paraná', capital: 'Curitiba', regiao: 'Sul', cultura: 'Forte imigração europeia (eslava, italiana), pratos como o barreado e o fandango caiçara.' },
      { nome: 'Pernambuco', capital: 'Recife', regiao: 'Nordeste', cultura: 'Frevo, maracatu, bolo de rolo e o gigante São João de Caruaru e Galo da Madrugada.' },
      { nome: 'Piauí', capital: 'Teresina', regiao: 'Nordeste', cultura: 'Sítios arqueológicos na Serra da Capivara, artesanato de opala e folclore rico.' },
      { nome: 'Rio de Janeiro', capital: 'Rio de Janeiro', regiao: 'Sudeste', cultura: 'Berço do samba e bossa nova, carnaval icônico, feijoada e cultura de praia.' },
      { nome: 'Rio Grande do Norte', capital: 'Natal', regiao: 'Nordeste', cultura: 'Forró, carne de sol, festa de Santana e o belo artesanato de areia colorida.' },
      { nome: 'Rio Grande do Sul', capital: 'Porto Alegre', regiao: 'Sul', cultura: 'Tradição gaúcha, chimarrão, churrasco, CTGs e danças folclóricas de influência europeia.' },
      { nome: 'Rondônia', capital: 'Porto Velho', regiao: 'Norte', cultura: 'Mistura de culturas de migrantes do sul e nordeste, festas agropecuárias e indígenas.' },
      { nome: 'Roraima', capital: 'Boa Vista', regiao: 'Norte', cultura: 'Forte presença indígena, pratos típicos como paçoca de carne de sol e damurida.' },
      { nome: 'Santa Catarina', capital: 'Florianópolis', regiao: 'Sul', cultura: 'Oktoberfest, forte herança alemã e italiana, além da herança açoriana no litoral.' },
      { nome: 'São Paulo', capital: 'São Paulo', regiao: 'Sudeste', cultura: 'Mistura cosmopolita, cultura da pizza e pastel, virada cultural e imigração do mundo todo.' },
      { nome: 'Sergipe', capital: 'Aracaju', regiao: 'Nordeste', cultura: 'Forró caju, barco de fogo de Estância, caranguejada e rica literatura de cordel.' },
      { nome: 'Tocantins', capital: 'Palmas', regiao: 'Norte', cultura: 'Artesanato em capim-dourado, festas religiosas e culinária com influência goiana e nordestina.' }
    ]
  },
  'Portugal': {
    nome: 'Portugal',
    regioes: [
      { nome: 'Lisboa', capital: 'Lisboa', regiao: 'Centro', cultura: 'Berço do fado, rica em monumentos históricos como a Torre de Belém e pastéis de nata.' },
      { nome: 'Porto', capital: 'Porto', regiao: 'Norte', cultura: 'Famosa pelo Vinho do Porto, a Ribeira e a culinária tradicional como a Francesinha.' },
      { nome: 'Faro (Algarve)', capital: 'Faro', regiao: 'Sul', cultura: 'Praias deslumbrantes, herança mourisca e rica gastronomia baseada em frutos do mar e cataplanas.' },
      { nome: 'Braga', capital: 'Braga', regiao: 'Norte', cultura: 'Uma das cidades mais antigas, famosa pela sua forte religiosidade e o Santuário do Bom Jesus.' },
      { nome: 'Coimbra', capital: 'Coimbra', regiao: 'Centro', cultura: 'Cidade dos estudantes, com uma das universidades mais antigas da Europa e o tradicional Fado de Coimbra.' },
      { nome: 'Ilha da Madeira', capital: 'Funchal', regiao: 'Ilhas', cultura: 'Vinho Madeira, paisagens vulcânicas exuberantes, bordados e as famosas levadas.' },
      { nome: 'Açores', capital: 'Ponta Delgada', regiao: 'Ilhas', cultura: 'Arquipélago vulcânico com beleza natural intocada, queijos famosos e cozido das Furnas.' }
    ]
  },
  'Estados Unidos': {
    nome: 'Estados Unidos',
    regioes: [
      { nome: 'Nova York', capital: 'Albany', regiao: 'Nordeste', cultura: 'Centro cosmopolita, Broadway, museus icônicos e a famosa pizza estilo NY.' },
      { nome: 'Califórnia', capital: 'Sacramento', regiao: 'Oeste', cultura: 'Hollywood, cultura do surf, vale do silício e uma rica diversidade gastronômica e artística.' },
      { nome: 'Texas', capital: 'Austin', regiao: 'Sul', cultura: 'Rodeios, churrasco texano (BBQ), forte influência mexicana (Tex-Mex) e música country.' },
      { nome: 'Flórida', capital: 'Tallahassee', regiao: 'Sul', cultura: 'Praias, parques temáticos de Orlando, influência caribenha e latina em Miami e clima ensolarado.' },
      { nome: 'Illinois (Chicago)', capital: 'Springfield', regiao: 'Meio-Oeste', cultura: 'Berço do blues moderno, arquitetura inovadora e a icônica deep-dish pizza.' },
      { nome: 'Washington', capital: 'Olympia', regiao: 'Noroeste', cultura: 'Cultura do café (berço da Starbucks), música grunge, natureza exuberante e tecnologia.' }
    ]
  },
  'Espanha': {
    nome: 'Espanha',
    regioes: [
      { nome: 'Madri', capital: 'Madri', regiao: 'Centro', cultura: 'Capital vibrante, museus renomados como o Prado, cultura de tapas e vida noturna agitada.' },
      { nome: 'Catalunha (Barcelona)', capital: 'Barcelona', regiao: 'Nordeste', cultura: 'Arquitetura única de Gaudí, praias no Mediterrâneo, idioma catalão e rica tradição culinária.' },
      { nome: 'Andaluzia (Sevilha)', capital: 'Sevilha', regiao: 'Sul', cultura: 'Berço do Flamenco, arquitetura mourisca deslumbrante (Alhambra), festivais e tapas.' },
      { nome: 'País Basco (Bilbau)', capital: 'Bilbau', regiao: 'Norte', cultura: 'Museu Guggenheim, gastronomia de classe mundial com pintxos e identidade cultural única.' },
      { nome: 'Valência', capital: 'Valência', regiao: 'Leste', cultura: 'Berço da autêntica Paella, Cidade das Artes e das Ciências e festival das Fallas.' },
      { nome: 'Galícia', capital: 'Santiago de Compostela', regiao: 'Noroeste', cultura: 'Caminho de Santiago, frutos do mar frescos, música de gaita-de-fole e herança celta.' }
    ]
  }
};

export const getEstados = (country: string) => {
  return worldData[country]?.regioes || worldData['Brasil'].regioes;
}
