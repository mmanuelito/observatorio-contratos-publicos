// server/app.ts
import express from "express";

// server/entitySearch.ts
import fs from "node:fs";
import path from "node:path";

// server/ptMunicipalitiesData.ts
var PT_MUNICIPALITIES = [{ "name": "Abrantes", "district": "Santar\xE9m", "slug": "abrantes" }, { "name": "\xC1gueda", "district": "Aveiro", "slug": "agueda" }, { "name": "Aguiar da Beira", "district": "Guarda", "slug": "aguiar-da-beira" }, { "name": "Alandroal", "district": "\xC9vora", "slug": "alandroal" }, { "name": "Albergaria-a-velha", "district": "Aveiro", "slug": "albergaria-a-velha" }, { "name": "Albufeira", "district": "Faro", "slug": "albufeira" }, { "name": "Alc\xE1cer do Sal", "district": "Set\xFAbal", "slug": "alcacer-do-sal" }, { "name": "Alcanena", "district": "Santar\xE9m", "slug": "alcanena" }, { "name": "Alcoba\xE7a", "district": "Leiria", "slug": "alcobaca" }, { "name": "Alcochete", "district": "Set\xFAbal", "slug": "alcochete" }, { "name": "Alcoutim", "district": "Faro", "slug": "alcoutim" }, { "name": "Alenquer", "district": "Lisboa", "slug": "alenquer" }, { "name": "Alf\xE2ndega da f\xE9", "district": "Bragan\xE7a", "slug": "alfandega-da-fe" }, { "name": "Alij\xF3", "district": "Vila Real", "slug": "alijo" }, { "name": "Aljezur", "district": "Faro", "slug": "aljezur" }, { "name": "Aljustrel", "district": "Beja", "slug": "aljustrel" }, { "name": "Almada", "district": "Set\xFAbal", "slug": "almada" }, { "name": "Almeida", "district": "Guarda", "slug": "almeida" }, { "name": "Almeirim", "district": "Santar\xE9m", "slug": "almeirim" }, { "name": "Almod\xF4var", "district": "Beja", "slug": "almodovar" }, { "name": "Alpiar\xE7a", "district": "Santar\xE9m", "slug": "alpiarca" }, { "name": "Alter do Ch\xE3o", "district": "Portalegre", "slug": "alter-do-chao" }, { "name": "Alvai\xE1zere", "district": "Leiria", "slug": "alvaiazere" }, { "name": "Alvito", "district": "Beja", "slug": "alvito" }, { "name": "Amadora", "district": "Lisboa", "slug": "amadora" }, { "name": "Amarante", "district": "Porto", "slug": "amarante" }, { "name": "Amares", "district": "Braga", "slug": "amares" }, { "name": "Anadia", "district": "Aveiro", "slug": "anadia" }, { "name": "Angra do Hero\xEDsmo", "district": "", "slug": "angra-do-heroismo" }, { "name": "Ansi\xE3o", "district": "Leiria", "slug": "ansiao" }, { "name": "Arcos de Valdevez", "district": "Viana do Castelo", "slug": "arcos-de-valdevez" }, { "name": "Arganil", "district": "Coimbra", "slug": "arganil" }, { "name": "Armamar", "district": "Viseu", "slug": "armamar" }, { "name": "Arouca", "district": "Aveiro", "slug": "arouca" }, { "name": "Arraiolos", "district": "\xC9vora", "slug": "arraiolos" }, { "name": "Arronches", "district": "Portalegre", "slug": "arronches" }, { "name": "Arruda Dos Vinhos", "district": "Lisboa", "slug": "arruda-dos-vinhos" }, { "name": "Aveiro", "district": "Aveiro", "slug": "aveiro" }, { "name": "Avis", "district": "Portalegre", "slug": "avis" }, { "name": "Azambuja", "district": "Lisboa", "slug": "azambuja" }, { "name": "Bai\xE3o", "district": "Porto", "slug": "baiao" }, { "name": "Barcelos", "district": "Braga", "slug": "barcelos" }, { "name": "Barrancos", "district": "Beja", "slug": "barrancos" }, { "name": "Barreiro", "district": "Set\xFAbal", "slug": "barreiro" }, { "name": "Batalha", "district": "Leiria", "slug": "batalha" }, { "name": "Beja", "district": "Beja", "slug": "beja" }, { "name": "Belmonte", "district": "Castelo Branco", "slug": "belmonte" }, { "name": "Benavente", "district": "Santar\xE9m", "slug": "benavente" }, { "name": "Bombarral", "district": "Leiria", "slug": "bombarral" }, { "name": "Borba", "district": "\xC9vora", "slug": "borba" }, { "name": "Boticas", "district": "Vila Real", "slug": "boticas" }, { "name": "Braga", "district": "Braga", "slug": "braga" }, { "name": "Bragan\xE7a", "district": "Bragan\xE7a", "slug": "braganca" }, { "name": "Cabeceiras de Basto", "district": "Braga", "slug": "cabeceiras-de-basto" }, { "name": "Cadaval", "district": "Lisboa", "slug": "cadaval" }, { "name": "Caldas da Rainha", "district": "Leiria", "slug": "caldas-da-rainha" }, { "name": "Calheta", "district": "", "slug": "calheta" }, { "name": "Calheta de S\xE3o Jorge", "district": "", "slug": "calheta-de-sao-jorge" }, { "name": "C\xE2mara de Lobos", "district": "", "slug": "camara-de-lobos" }, { "name": "Caminha", "district": "Viana do Castelo", "slug": "caminha" }, { "name": "Campo Maior", "district": "Portalegre", "slug": "campo-maior" }, { "name": "Cantanhede", "district": "Coimbra", "slug": "cantanhede" }, { "name": "Carrazeda de Ansi\xE3es", "district": "Bragan\xE7a", "slug": "carrazeda-de-ansiaes" }, { "name": "Carregal do Sal", "district": "Viseu", "slug": "carregal-do-sal" }, { "name": "Cartaxo", "district": "Santar\xE9m", "slug": "cartaxo" }, { "name": "Cascais", "district": "Lisboa", "slug": "cascais" }, { "name": "Castanheira de P\xEAra", "district": "Leiria", "slug": "castanheira-de-pera" }, { "name": "Castelo Branco", "district": "Castelo Branco", "slug": "castelo-branco" }, { "name": "Castelo de Paiva", "district": "Aveiro", "slug": "castelo-de-paiva" }, { "name": "Castelo de Vide", "district": "Portalegre", "slug": "castelo-de-vide" }, { "name": "Castro Daire", "district": "Viseu", "slug": "castro-daire" }, { "name": "Castro Marim", "district": "Faro", "slug": "castro-marim" }, { "name": "Castro Verde", "district": "Beja", "slug": "castro-verde" }, { "name": "Celorico da Beira", "district": "Guarda", "slug": "celorico-da-beira" }, { "name": "Celorico de Basto", "district": "Braga", "slug": "celorico-de-basto" }, { "name": "Chamusca", "district": "Santar\xE9m", "slug": "chamusca" }, { "name": "Chaves", "district": "Vila Real", "slug": "chaves" }, { "name": "Cinf\xE3es", "district": "Viseu", "slug": "cinfaes" }, { "name": "Coimbra", "district": "Coimbra", "slug": "coimbra" }, { "name": "Condeixa-a-nova", "district": "Coimbra", "slug": "condeixa-a-nova" }, { "name": "Const\xE2ncia", "district": "Santar\xE9m", "slug": "constancia" }, { "name": "Coruche", "district": "Santar\xE9m", "slug": "coruche" }, { "name": "Corvo", "district": "", "slug": "corvo" }, { "name": "Covilh\xE3", "district": "Castelo Branco", "slug": "covilha" }, { "name": "Crato", "district": "Portalegre", "slug": "crato" }, { "name": "Cuba", "district": "Beja", "slug": "cuba" }, { "name": "Elvas", "district": "Portalegre", "slug": "elvas" }, { "name": "Entroncamento", "district": "Santar\xE9m", "slug": "entroncamento" }, { "name": "Espinho", "district": "Aveiro", "slug": "espinho" }, { "name": "Esposende", "district": "Braga", "slug": "esposende" }, { "name": "Estarreja", "district": "Aveiro", "slug": "estarreja" }, { "name": "Estremoz", "district": "\xC9vora", "slug": "estremoz" }, { "name": "\xC9vora", "district": "\xC9vora", "slug": "evora" }, { "name": "Fafe", "district": "Braga", "slug": "fafe" }, { "name": "Faro", "district": "Faro", "slug": "faro" }, { "name": "Felgueiras", "district": "Porto", "slug": "felgueiras" }, { "name": "Ferreira do Alentejo", "district": "Beja", "slug": "ferreira-do-alentejo" }, { "name": "Ferreira do Z\xEAzere", "district": "Santar\xE9m", "slug": "ferreira-do-zezere" }, { "name": "Figueira da Foz", "district": "Coimbra", "slug": "figueira-da-foz" }, { "name": "Figueira de Castelo Rodrigo", "district": "Guarda", "slug": "figueira-de-castelo-rodrigo" }, { "name": "Figueir\xF3 Dos Vinhos", "district": "Leiria", "slug": "figueiro-dos-vinhos" }, { "name": "Fornos de Algodres", "district": "Guarda", "slug": "fornos-de-algodres" }, { "name": "Freixo de Espada \xE0 Cinta", "district": "Bragan\xE7a", "slug": "freixo-de-espada-a-cinta" }, { "name": "Fronteira", "district": "Portalegre", "slug": "fronteira" }, { "name": "Funchal", "district": "", "slug": "funchal" }, { "name": "Fund\xE3o", "district": "Castelo Branco", "slug": "fundao" }, { "name": "Gavi\xE3o", "district": "Portalegre", "slug": "gaviao" }, { "name": "G\xF3is", "district": "Coimbra", "slug": "gois" }, { "name": "Goleg\xE3", "district": "Santar\xE9m", "slug": "golega" }, { "name": "Gondomar", "district": "Porto", "slug": "gondomar" }, { "name": "Gouveia", "district": "Guarda", "slug": "gouveia" }, { "name": "Gr\xE2ndola", "district": "Set\xFAbal", "slug": "grandola" }, { "name": "Guarda", "district": "Guarda", "slug": "guarda" }, { "name": "Guimar\xE3es", "district": "Braga", "slug": "guimaraes" }, { "name": "Horta", "district": "", "slug": "horta" }, { "name": "Idanha-a-nova", "district": "Castelo Branco", "slug": "idanha-a-nova" }, { "name": "\xCDlhavo", "district": "Aveiro", "slug": "ilhavo" }, { "name": "Lagoa", "district": "Faro", "slug": "lagoa" }, { "name": "Lagoa (a\xE7ores)", "district": "", "slug": "lagoa-acores" }, { "name": "Lagos", "district": "Faro", "slug": "lagos" }, { "name": "Lajes Das Flores", "district": "", "slug": "lajes-das-flores" }, { "name": "Lajes do Pico", "district": "", "slug": "lajes-do-pico" }, { "name": "Lamego", "district": "Viseu", "slug": "lamego" }, { "name": "Leiria", "district": "Leiria", "slug": "leiria" }, { "name": "Lisboa", "district": "Lisboa", "slug": "lisboa" }, { "name": "Loul\xE9", "district": "Faro", "slug": "loule" }, { "name": "Loures", "district": "Lisboa", "slug": "loures" }, { "name": "Lourinh\xE3", "district": "Lisboa", "slug": "lourinha" }, { "name": "Lous\xE3", "district": "Coimbra", "slug": "lousa" }, { "name": "Lousada", "district": "Porto", "slug": "lousada" }, { "name": "Ma\xE7\xE3o", "district": "Santar\xE9m", "slug": "macao" }, { "name": "Macedo de Cavaleiros", "district": "Bragan\xE7a", "slug": "macedo-de-cavaleiros" }, { "name": "Machico", "district": "", "slug": "machico" }, { "name": "Madalena", "district": "", "slug": "madalena" }, { "name": "Mafra", "district": "Lisboa", "slug": "mafra" }, { "name": "Maia", "district": "Porto", "slug": "maia" }, { "name": "Mangualde", "district": "Viseu", "slug": "mangualde" }, { "name": "Manteigas", "district": "Guarda", "slug": "manteigas" }, { "name": "Marco de Canaveses", "district": "Porto", "slug": "marco-de-canaveses" }, { "name": "Marinha Grande", "district": "Leiria", "slug": "marinha-grande" }, { "name": "Marv\xE3o", "district": "Portalegre", "slug": "marvao" }, { "name": "Matosinhos", "district": "Porto", "slug": "matosinhos" }, { "name": "Mealhada", "district": "Aveiro", "slug": "mealhada" }, { "name": "M\xEAda", "district": "Guarda", "slug": "meda" }, { "name": "Melga\xE7o", "district": "Viana do Castelo", "slug": "melgaco" }, { "name": "M\xE9rtola", "district": "Beja", "slug": "mertola" }, { "name": "Mes\xE3o Frio", "district": "Vila Real", "slug": "mesao-frio" }, { "name": "Mira", "district": "Coimbra", "slug": "mira" }, { "name": "Miranda do Corvo", "district": "Coimbra", "slug": "miranda-do-corvo" }, { "name": "Miranda do Douro", "district": "Bragan\xE7a", "slug": "miranda-do-douro" }, { "name": "Mirandela", "district": "Bragan\xE7a", "slug": "mirandela" }, { "name": "Mogadouro", "district": "Bragan\xE7a", "slug": "mogadouro" }, { "name": "Moimenta da Beira", "district": "Viseu", "slug": "moimenta-da-beira" }, { "name": "Moita", "district": "Set\xFAbal", "slug": "moita" }, { "name": "Mon\xE7\xE3o", "district": "Viana do Castelo", "slug": "moncao" }, { "name": "Monchique", "district": "Faro", "slug": "monchique" }, { "name": "Mondim de Basto", "district": "Vila Real", "slug": "mondim-de-basto" }, { "name": "Monforte", "district": "Portalegre", "slug": "monforte" }, { "name": "Montalegre", "district": "Vila Real", "slug": "montalegre" }, { "name": "Montemor-o-novo", "district": "\xC9vora", "slug": "montemor-o-novo" }, { "name": "Montemor-o-velho", "district": "Coimbra", "slug": "montemor-o-velho" }, { "name": "Montijo", "district": "Set\xFAbal", "slug": "montijo" }, { "name": "Mora", "district": "\xC9vora", "slug": "mora" }, { "name": "Mort\xE1gua", "district": "Viseu", "slug": "mortagua" }, { "name": "Moura", "district": "Beja", "slug": "moura" }, { "name": "Mour\xE3o", "district": "\xC9vora", "slug": "mourao" }, { "name": "Mur\xE7a", "district": "Vila Real", "slug": "murca" }, { "name": "Murtosa", "district": "Aveiro", "slug": "murtosa" }, { "name": "Nazar\xE9", "district": "Leiria", "slug": "nazare" }, { "name": "Nelas", "district": "Viseu", "slug": "nelas" }, { "name": "Nisa", "district": "Portalegre", "slug": "nisa" }, { "name": "Nordeste", "district": "", "slug": "nordeste" }, { "name": "\xD3bidos", "district": "Leiria", "slug": "obidos" }, { "name": "Odemira", "district": "Beja", "slug": "odemira" }, { "name": "Odivelas", "district": "Lisboa", "slug": "odivelas" }, { "name": "Oeiras", "district": "Lisboa", "slug": "oeiras" }, { "name": "Oleiros", "district": "Castelo Branco", "slug": "oleiros" }, { "name": "Olh\xE3o", "district": "Faro", "slug": "olhao" }, { "name": "Oliveira de Azem\xE9is", "district": "Aveiro", "slug": "oliveira-de-azemeis" }, { "name": "Oliveira de Frades", "district": "Viseu", "slug": "oliveira-de-frades" }, { "name": "Oliveira do Bairro", "district": "Aveiro", "slug": "oliveira-do-bairro" }, { "name": "Oliveira do Hospital", "district": "Coimbra", "slug": "oliveira-do-hospital" }, { "name": "Our\xE9m", "district": "Santar\xE9m", "slug": "ourem" }, { "name": "Ourique", "district": "Beja", "slug": "ourique" }, { "name": "Ovar", "district": "Aveiro", "slug": "ovar" }, { "name": "Pa\xE7os de Ferreira", "district": "Porto", "slug": "pacos-de-ferreira" }, { "name": "Palmela", "district": "Set\xFAbal", "slug": "palmela" }, { "name": "Pampilhosa da Serra", "district": "Coimbra", "slug": "pampilhosa-da-serra" }, { "name": "Paredes", "district": "Porto", "slug": "paredes" }, { "name": "Paredes de Coura", "district": "Viana do Castelo", "slug": "paredes-de-coura" }, { "name": "Pedr\xF3g\xE3o Grande", "district": "Leiria", "slug": "pedrogao-grande" }, { "name": "Penacova", "district": "Coimbra", "slug": "penacova" }, { "name": "Penafiel", "district": "Porto", "slug": "penafiel" }, { "name": "Penalva do Castelo", "district": "Viseu", "slug": "penalva-do-castelo" }, { "name": "Penamacor", "district": "Castelo Branco", "slug": "penamacor" }, { "name": "Penedono", "district": "Viseu", "slug": "penedono" }, { "name": "Penela", "district": "Coimbra", "slug": "penela" }, { "name": "Peniche", "district": "Leiria", "slug": "peniche" }, { "name": "Peso da R\xE9gua", "district": "Vila Real", "slug": "peso-da-regua" }, { "name": "Pinhel", "district": "Guarda", "slug": "pinhel" }, { "name": "Pombal", "district": "Leiria", "slug": "pombal" }, { "name": "Ponta Delgada", "district": "", "slug": "ponta-delgada" }, { "name": "Ponta do Sol", "district": "", "slug": "ponta-do-sol" }, { "name": "Ponte da Barca", "district": "Viana do Castelo", "slug": "ponte-da-barca" }, { "name": "Ponte de Lima", "district": "Viana do Castelo", "slug": "ponte-de-lima" }, { "name": "Ponte de Sor", "district": "Portalegre", "slug": "ponte-de-sor" }, { "name": "Portalegre", "district": "Portalegre", "slug": "portalegre" }, { "name": "Portel", "district": "\xC9vora", "slug": "portel" }, { "name": "Portim\xE3o", "district": "Faro", "slug": "portimao" }, { "name": "Porto", "district": "Porto", "slug": "porto" }, { "name": "Porto de M\xF3s", "district": "Leiria", "slug": "porto-de-mos" }, { "name": "Porto Moniz", "district": "", "slug": "porto-moniz" }, { "name": "Porto Santo", "district": "", "slug": "porto-santo" }, { "name": "P\xF3voa de Lanhoso", "district": "Braga", "slug": "povoa-de-lanhoso" }, { "name": "P\xF3voa de Varzim", "district": "Porto", "slug": "povoa-de-varzim" }, { "name": "Povoa\xE7\xE3o", "district": "", "slug": "povoacao" }, { "name": "Praia da Vit\xF3ria", "district": "", "slug": "praia-da-vitoria" }, { "name": "Proen\xE7a-a-nova", "district": "Castelo Branco", "slug": "proenca-a-nova" }, { "name": "Redondo", "district": "\xC9vora", "slug": "redondo" }, { "name": "Reguengos de Monsaraz", "district": "\xC9vora", "slug": "reguengos-de-monsaraz" }, { "name": "Resende", "district": "Viseu", "slug": "resende" }, { "name": "Ribeira Brava", "district": "", "slug": "ribeira-brava" }, { "name": "Ribeira de Pena", "district": "Vila Real", "slug": "ribeira-de-pena" }, { "name": "Ribeira Grande", "district": "", "slug": "ribeira-grande" }, { "name": "Rio Maior", "district": "Santar\xE9m", "slug": "rio-maior" }, { "name": "Sabrosa", "district": "Vila Real", "slug": "sabrosa" }, { "name": "Sabugal", "district": "Guarda", "slug": "sabugal" }, { "name": "Salvaterra de Magos", "district": "Santar\xE9m", "slug": "salvaterra-de-magos" }, { "name": "Santa Comba D\xE3o", "district": "Viseu", "slug": "santa-comba-dao" }, { "name": "Santa Cruz", "district": "", "slug": "santa-cruz" }, { "name": "Santa Cruz da Graciosa", "district": "", "slug": "santa-cruz-da-graciosa" }, { "name": "Santa Cruz Das Flores", "district": "", "slug": "santa-cruz-das-flores" }, { "name": "Santa Maria da Feira", "district": "Aveiro", "slug": "santa-maria-da-feira" }, { "name": "Santa Marta de Penagui\xE3o", "district": "Vila Real", "slug": "santa-marta-de-penaguiao" }, { "name": "Santana", "district": "", "slug": "santana" }, { "name": "Santar\xE9m", "district": "Santar\xE9m", "slug": "santarem" }, { "name": "Santiago do Cac\xE9m", "district": "Set\xFAbal", "slug": "santiago-do-cacem" }, { "name": "Santo Tirso", "district": "Porto", "slug": "santo-tirso" }, { "name": "S\xE3o Br\xE1s de Alportel", "district": "Faro", "slug": "sao-bras-de-alportel" }, { "name": "S\xE3o Jo\xE3o da Madeira", "district": "Aveiro", "slug": "sao-joao-da-madeira" }, { "name": "S\xE3o Jo\xE3o da Pesqueira", "district": "Viseu", "slug": "sao-joao-da-pesqueira" }, { "name": "S\xE3o Pedro do Sul", "district": "Viseu", "slug": "sao-pedro-do-sul" }, { "name": "S\xE3o Roque do Pico", "district": "", "slug": "sao-roque-do-pico" }, { "name": "S\xE3o Vicente", "district": "", "slug": "sao-vicente" }, { "name": "Sardoal", "district": "Santar\xE9m", "slug": "sardoal" }, { "name": "S\xE1t\xE3o", "district": "Viseu", "slug": "satao" }, { "name": "Seia", "district": "Guarda", "slug": "seia" }, { "name": "Seixal", "district": "Set\xFAbal", "slug": "seixal" }, { "name": "Sernancelhe", "district": "Viseu", "slug": "sernancelhe" }, { "name": "Serpa", "district": "Beja", "slug": "serpa" }, { "name": "Sert\xE3", "district": "Castelo Branco", "slug": "serta" }, { "name": "Sesimbra", "district": "Set\xFAbal", "slug": "sesimbra" }, { "name": "Set\xFAbal", "district": "Set\xFAbal", "slug": "setubal" }, { "name": "Sever do Vouga", "district": "Aveiro", "slug": "sever-do-vouga" }, { "name": "Silves", "district": "Faro", "slug": "silves" }, { "name": "Sines", "district": "Set\xFAbal", "slug": "sines" }, { "name": "Sintra", "district": "Lisboa", "slug": "sintra" }, { "name": "Sobral de Monte Agra\xE7o", "district": "Lisboa", "slug": "sobral-de-monte-agraco" }, { "name": "Soure", "district": "Coimbra", "slug": "soure" }, { "name": "Sousel", "district": "Portalegre", "slug": "sousel" }, { "name": "T\xE1bua", "district": "Coimbra", "slug": "tabua" }, { "name": "Tabua\xE7o", "district": "Viseu", "slug": "tabuaco" }, { "name": "Tarouca", "district": "Viseu", "slug": "tarouca" }, { "name": "Tavira", "district": "Faro", "slug": "tavira" }, { "name": "Terras de Bouro", "district": "Braga", "slug": "terras-de-bouro" }, { "name": "Tomar", "district": "Santar\xE9m", "slug": "tomar" }, { "name": "Tondela", "district": "Viseu", "slug": "tondela" }, { "name": "Torre de Moncorvo", "district": "Bragan\xE7a", "slug": "torre-de-moncorvo" }, { "name": "Torres Novas", "district": "Santar\xE9m", "slug": "torres-novas" }, { "name": "Torres Vedras", "district": "Lisboa", "slug": "torres-vedras" }, { "name": "Trancoso", "district": "Guarda", "slug": "trancoso" }, { "name": "Trofa", "district": "Porto", "slug": "trofa" }, { "name": "Vagos", "district": "Aveiro", "slug": "vagos" }, { "name": "Vale de Cambra", "district": "Aveiro", "slug": "vale-de-cambra" }, { "name": "Valen\xE7a", "district": "Viana do Castelo", "slug": "valenca" }, { "name": "Valongo", "district": "Porto", "slug": "valongo" }, { "name": "Valpa\xE7os", "district": "Vila Real", "slug": "valpacos" }, { "name": "Velas", "district": "", "slug": "velas" }, { "name": "Vendas Novas", "district": "\xC9vora", "slug": "vendas-novas" }, { "name": "Viana do Alentejo", "district": "\xC9vora", "slug": "viana-do-alentejo" }, { "name": "Viana do Castelo", "district": "Viana do Castelo", "slug": "viana-do-castelo" }, { "name": "Vidigueira", "district": "Beja", "slug": "vidigueira" }, { "name": "Vieira do Minho", "district": "Braga", "slug": "vieira-do-minho" }, { "name": "Vila de Rei", "district": "Castelo Branco", "slug": "vila-de-rei" }, { "name": "Vila do Bispo", "district": "Faro", "slug": "vila-do-bispo" }, { "name": "Vila do Conde", "district": "Porto", "slug": "vila-do-conde" }, { "name": "Vila do Porto", "district": "", "slug": "vila-do-porto" }, { "name": "Vila Flor", "district": "Bragan\xE7a", "slug": "vila-flor" }, { "name": "Vila Franca de Xira", "district": "Lisboa", "slug": "vila-franca-de-xira" }, { "name": "Vila Franca do Campo", "district": "", "slug": "vila-franca-do-campo" }, { "name": "Vila Nova da Barquinha", "district": "Santar\xE9m", "slug": "vila-nova-da-barquinha" }, { "name": "Vila Nova de Cerveira", "district": "Viana do Castelo", "slug": "vila-nova-de-cerveira" }, { "name": "Vila Nova de Famalic\xE3o", "district": "Braga", "slug": "vila-nova-de-famalicao" }, { "name": "Vila Nova de Foz C\xF4a", "district": "Guarda", "slug": "vila-nova-de-foz-coa" }, { "name": "Vila Nova de Gaia", "district": "Porto", "slug": "vila-nova-de-gaia" }, { "name": "Vila Nova de Paiva", "district": "Viseu", "slug": "vila-nova-de-paiva" }, { "name": "Vila Nova de Poiares", "district": "Coimbra", "slug": "vila-nova-de-poiares" }, { "name": "Vila Pouca de Aguiar", "district": "Vila Real", "slug": "vila-pouca-de-aguiar" }, { "name": "Vila Real", "district": "Vila Real", "slug": "vila-real" }, { "name": "Vila Real de Santo Ant\xF3nio", "district": "Faro", "slug": "vila-real-de-santo-antonio" }, { "name": "Vila Velha de R\xF3d\xE3o", "district": "Castelo Branco", "slug": "vila-velha-de-rodao" }, { "name": "Vila Verde", "district": "Braga", "slug": "vila-verde" }, { "name": "Vila Vi\xE7osa", "district": "\xC9vora", "slug": "vila-vicosa" }, { "name": "Vimioso", "district": "Bragan\xE7a", "slug": "vimioso" }, { "name": "Vinhais", "district": "Bragan\xE7a", "slug": "vinhais" }, { "name": "Viseu", "district": "Viseu", "slug": "viseu" }, { "name": "Vizela", "district": "Braga", "slug": "vizela" }, { "name": "Vouzela", "district": "Viseu", "slug": "vouzela" }];

// server/entitySearch.ts
var MUNICIPALITIES = PT_MUNICIPALITIES;
var SEED_ENTITIES = [
  { nif: "501155996", name: "Munic\xEDpio de Arronches", district: "Portalegre" },
  { nif: "500051070", name: "Munic\xEDpio de Lisboa", district: "Lisboa" },
  { nif: "504828576", name: "Munic\xEDpio de \xC9vora", district: "\xC9vora" },
  { nif: "506901173", name: "Munic\xEDpio de Braga", district: "Braga" },
  { nif: "506415082", name: "Munic\xEDpio de Coimbra", district: "Coimbra" },
  { nif: "501143718", name: "Munic\xEDpio de Portalegre", district: "Portalegre" },
  { nif: "501272968", name: "Munic\xEDpio de Elvas", district: "Portalegre" },
  { nif: "501175229", name: "Munic\xEDpio de Campo Maior", district: "Portalegre" },
  { nif: "501294104", name: "Munic\xEDpio de Set\xFAbal", district: "Set\xFAbal" },
  { nif: "505586401", name: "Munic\xEDpio de Porto de M\xF3s", district: "Leiria" },
  { nif: "501157280", name: "Munic\xEDpio de Santa Maria da Feira", district: "Aveiro" },
  { nif: "501258027", name: "Munic\xEDpio de Arraiolos", district: "\xC9vora" },
  { nif: "506809560", name: "Munic\xEDpio de Sousel", district: "Portalegre" },
  { nif: "508481287", name: "Unidade Local de Sa\xFAde de Santa Maria, EPE", district: "Lisboa" },
  { nif: "510103448", name: "Unidade Local de Sa\xFAde de Coimbra, EPE", district: "Coimbra" },
  { nif: "517392259", name: "Unidade Local de Sa\xFAde de Santo Ant\xF3nio, EPE", district: "Porto" },
  { nif: "508142156", name: "Unidade Local de Sa\xFAde de Gaia/Espinho, EPE", district: "Porto" },
  { nif: "501617582", name: "Universidade de Coimbra", district: "Coimbra" },
  { nif: "501201920", name: "Universidade de \xC9vora", district: "\xC9vora" },
  { nif: "600028348", name: "Universidade Polit\xE9cnica de Portalegre", district: "Portalegre" },
  { nif: "503933813", name: "Infraestruturas de Portugal, SA" },
  { nif: "508195446", name: "Instituto da Mobilidade e dos Transportes, IP" },
  { nif: "510857043", name: "Freguesia de Santa Maria Maior (Lisboa)", district: "Lisboa" },
  { nif: "510836674", name: "Uni\xE3o das Freguesias de \xC9vora (S\xE3o Mamede, S\xE9, S\xE3o Pedro e Santo Ant\xE3o)", district: "\xC9vora" },
  { nif: "518013588", name: "Associa\xE7\xE3o \xC9vora 2027", district: "\xC9vora" }
];
function normText(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
var STOPWORDS = /* @__PURE__ */ new Set([
  "de",
  "do",
  "da",
  "dos",
  "das",
  "e",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "o",
  "a",
  "os",
  "as",
  "por",
  "para",
  "com",
  "sa",
  "lda",
  "epe",
  "ip",
  "em"
]);
function tokenize(s, dropStopwords = true) {
  const parts = normText(s).split(" ").filter(Boolean);
  if (!dropStopwords) return parts;
  const filtered = parts.filter((p) => p.length > 1 && !STOPWORDS.has(p));
  return filtered.length > 0 ? filtered : parts;
}
function damerauLevenshtein(a, b) {
  const la = a.length;
  const lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;
  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[la][lb];
}
function stringSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  return 1 - damerauLevenshtein(a, b) / maxLen;
}
function bigramDice(a, b) {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const bg = (s) => {
    const map = /* @__PURE__ */ new Map();
    for (let i = 0; i < s.length - 1; i++) {
      const pair = s.slice(i, i + 2);
      map.set(pair, (map.get(pair) || 0) + 1);
    }
    return map;
  };
  const m1 = bg(a);
  const m2 = bg(b);
  let overlap = 0;
  for (const [pair, c1] of m1.entries()) {
    const c2 = m2.get(pair) || 0;
    overlap += Math.min(c1, c2);
  }
  return 2 * overlap / (a.length - 1 + (b.length - 1));
}
function inferEntityCategory(name) {
  const n = normText(name);
  if (/\bmunicipio\b|\bcamara municipal\b/.test(n)) return "Munic\xEDpio";
  if (/\bunidade local de saude\b|\bhospital\b|\bcentro hospitalar\b|\bsaude\b|\bspms\b|\binem\b|\bars\b|\bipo\b/.test(n)) {
    return "Sa\xFAde";
  }
  if (/\buniversidade\b|\bpolitecnico\b|\bescola\b|\bagrupamento de escolas\b|\bfaculdade\b|\bensino\b|\binstituto superior\b/.test(n)) {
    return "Educa\xE7\xE3o";
  }
  if (/\bfreguesia\b|\buniao das freguesias\b|\bjunta de freguesia\b/.test(n)) return "Freguesia";
  if (/\bmisericordia\b|\bipss\b|\bfundacao\b|\bassociacao\b|\bcentro social\b|\bparoquial\b|\bappacdm\b|\bcerci\b/.test(n)) {
    return "Social / IPSS";
  }
  if (/\baguas\b|\btransportes\b|\binfraestruturas\b|\bmetro\b|\bcarris\b|\bcomboios\b|\bporto de\b|\bempresa municipal\b|\bdomussocial\b|\bemarsa\b|\bepal\b|\b,?\s*em\b|\b,?\s*eim\b/.test(n)) {
    return "Empresa P\xFAblica";
  }
  if (/\btribunal\b|\bministerio\b|\bdirecao geral\b|\bautoridade\b|\binstituto\b|\bguarda nacional\b|\bpolicia\b|\bexercito\b|\bmarinha\b|\bforca aerea\b|\basec\b|\bseguranca social\b|\bat\b|\brepublica\b/.test(n)) {
    return "Justi\xE7a / Estado";
  }
  return "Entidade P\xFAblica";
}
var ACCENT_MAP = {
  municipio: "Munic\xEDpio",
  camara: "C\xE2mara",
  saude: "Sa\xFAde",
  acao: "A\xE7\xE3o",
  accao: "A\xE7\xE3o",
  sao: "S\xE3o",
  antonio: "Ant\xF3nio",
  joao: "Jo\xE3o",
  jose: "Jos\xE9",
  sebastiao: "Sebasti\xE3o",
  juliao: "Juli\xE3o",
  lourenco: "Louren\xE7o",
  goncalo: "Gon\xE7alo",
  ines: "In\xEAs",
  politecnico: "Polit\xE9cnico",
  politecnica: "Polit\xE9cnica",
  agencia: "Ag\xEAncia",
  direcao: "Dire\xE7\xE3o",
  direccao: "Dire\xE7\xE3o",
  associacao: "Associa\xE7\xE3o",
  fundacao: "Funda\xE7\xE3o",
  federacao: "Federa\xE7\xE3o",
  misericordia: "Miseric\xF3rdia",
  educacao: "Educa\xE7\xE3o",
  seguranca: "Seguran\xE7a",
  comercio: "Com\xE9rcio",
  aguas: "\xC1guas",
  energia: "Energia",
  residuos: "Res\xEDduos",
  uniao: "Uni\xE3o",
  regiao: "Regi\xE3o",
  evora: "\xC9vora",
  agueda: "\xC1gueda",
  obidos: "\xD3bidos",
  santarem: "Santar\xE9m",
  setubal: "Set\xFAbal",
  braganca: "Bragan\xE7a",
  guimaraes: "Guimar\xE3es",
  famalicao: "Famalic\xE3o",
  portimao: "Portim\xE3o",
  covilha: "Covilh\xE3",
  loule: "Loul\xE9",
  nazare: "Nazar\xE9",
  lousa: "Lous\xE3",
  regua: "R\xE9gua",
  pacos: "Pa\xE7os",
  povoa: "P\xF3voa",
  grandola: "Gr\xE2ndola",
  alcacer: "Alc\xE1cer",
  serpa: "Serpa",
  belem: "Bel\xE9m",
  penafiel: "Penafiel",
  olhao: "Olh\xE3o",
  fafe: "Fafe",
  alcobaca: "Alcoba\xE7a",
  maranhao: "Maranh\xE3o",
  figueiro: "Figueir\xF3",
  gois: "G\xF3is",
  mertola: "M\xE9rtola",
  moimenta: "Moimenta",
  montemor: "Montemor",
  oliven\u00E7a: "Oliven\xE7a",
  sabrosa: "Sabrosa",
  sabugal: "Sabugal",
  satao: "S\xE1t\xE3o",
  soure: "Soure",
  tavira: "Tavira",
  trofa: "Trofa",
  valpacos: "Valpa\xE7os",
  vindos: "Vindos",
  vouzela: "Vouzela"
};
function analyzeUserQuery(rawQuery) {
  const raw = rawQuery.trim().replace(/\s+/g, " ");
  const compactDigits = raw.replace(/^PT/i, "").replace(/[\s.-]/g, "");
  if (/^\d{9}$/.test(compactDigits)) {
    return {
      raw,
      normalized: compactDigits,
      isExactNif: compactDigits,
      isPartialNif: null,
      intent: null,
      expandedQuery: compactDigits,
      coreTerms: [compactDigits],
      matchedMunicipality: null,
      upstreamQueries: []
    };
  }
  if (/^\d{4,8}$/.test(compactDigits)) {
    return {
      raw,
      normalized: compactDigits,
      isExactNif: null,
      isPartialNif: compactDigits,
      intent: null,
      expandedQuery: compactDigits,
      coreTerms: [compactDigits],
      matchedMunicipality: null,
      upstreamQueries: []
    };
  }
  const normalized = normText(raw);
  let intent = null;
  let working = normalized;
  const replaceWord = (rx, target, cat) => {
    if (rx.test(working)) {
      if (cat && !intent) intent = cat;
      working = working.replace(rx, target);
    }
  };
  replaceWord(/\bcamara\s+municipal\b/g, "municipio", "Munic\xEDpio");
  replaceWord(/\bcamara\b/g, "municipio", "Munic\xEDpio");
  replaceWord(/\bcm\b/g, "municipio", "Munic\xEDpio");
  replaceWord(/\bmunic\w*\b/g, "municipio", "Munic\xEDpio");
  replaceWord(/\bautarquia\b/g, "municipio", "Munic\xEDpio");
  replaceWord(/\buls\b/g, "unidade local de saude", "Sa\xFAde");
  replaceWord(/\bchu\b/g, "unidade local de saude", "Sa\xFAde");
  replaceWord(/\bcentro\s+hospitalar\b/g, "unidade local de saude", "Sa\xFAde");
  replaceWord(/\bhosp\w*\b/g, "hospital", "Sa\xFAde");
  replaceWord(/\bsaude\b/g, "saude", "Sa\xFAde");
  replaceWord(/\buniv\w*\b/g, "universidade", "Educa\xE7\xE3o");
  replaceWord(/\bpolit\w*\b/g, "politecnico", "Educa\xE7\xE3o");
  replaceWord(/\ba\.?e\.?\b/g, "agrupamento de escolas", "Educa\xE7\xE3o");
  replaceWord(/\bescola\w*\b/g, "escola", "Educa\xE7\xE3o");
  replaceWord(/\bjunta\s+de\s+freguesia\b/g, "freguesia", "Freguesia");
  replaceWord(/\bjf\b/g, "freguesia", "Freguesia");
  replaceWord(/\buf\b/g, "uniao das freguesias", "Freguesia");
  replaceWord(/\bfreg\w*\b/g, "freguesia", "Freguesia");
  replaceWord(/\bscm\b/g, "santa casa da misericordia", "Social / IPSS");
  replaceWord(/\bmisericordia\b/g, "misericordia", "Social / IPSS");
  replaceWord(/\bassoc\w*\b/g, "associacao", "Social / IPSS");
  replaceWord(/\bfundac\w*\b/g, "fundacao", "Social / IPSS");
  replaceWord(/\binfraestruturas\b/g, "infraestruturas", "Empresa P\xFAblica");
  replaceWord(/\baguas\b/g, "aguas", "Empresa P\xFAblica");
  working = working.replace(/\s+/g, " ").trim();
  const boilerplate = /* @__PURE__ */ new Set([
    "municipio",
    "unidade",
    "local",
    "saude",
    "hospital",
    "universidade",
    "politecnico",
    "politecnica",
    "instituto",
    "freguesia",
    "uniao",
    "freguesias",
    "misericordia",
    "agrupamento",
    "escolas",
    "escola",
    "associacao",
    "fundacao",
    "centro",
    "servico",
    "servicos",
    "direcao",
    "geral",
    "camara",
    "municipal",
    "portugal",
    "epe",
    "ip",
    "sa",
    "lda",
    ...STOPWORDS
  ]);
  const allWorkingTokens = working.split(" ").filter((t) => t.length > 1);
  const coreTerms = allWorkingTokens.filter((t) => !boilerplate.has(t));
  const coreCandidate = coreTerms.join(" ").trim();
  let matchedMunicipality = null;
  let bestMunScore = 0;
  const GENERIC_GEO = /* @__PURE__ */ new Set(["santa", "santo", "sao", "vila", "nova", "novo", "porto", "campo", "monte", "torre", "castelo", "ponte", "rio", "maior", "feira", "maria", "joao", "pedro", "casa", "alta", "baixa", "velha", "real", "forte", "serra", "vale", "foz", "cabo", "praia", "lagoa", "costa", "lima", "tejo", "douro", "minho"]);
  if (coreCandidate.length >= 3 && !GENERIC_GEO.has(coreCandidate)) {
    for (const mun of MUNICIPALITIES) {
      const munNorm = normText(mun.name);
      let s = 0;
      if (munNorm === coreCandidate) {
        s = 1;
      } else if (munNorm.startsWith(coreCandidate) && coreCandidate.length >= 4 && !coreCandidate.includes(" ")) {
        s = 0.86 + coreCandidate.length / munNorm.length * 0.1;
      } else {
        const sim = stringSimilarity(coreCandidate, munNorm);
        const dice = bigramDice(coreCandidate, munNorm);
        s = Math.max(sim, sim * 0.72 + dice * 0.28);
        if (!coreCandidate.includes(" ") && coreCandidate.length >= 4 && !GENERIC_GEO.has(coreCandidate)) {
          const munTokens = munNorm.split(" ").filter((t) => t.length >= 4 && !STOPWORDS.has(t));
          if (munTokens.some((mt) => stringSimilarity(coreCandidate, mt) >= 0.86)) {
            s = Math.max(s, 0.82);
          }
        }
      }
      if (s > bestMunScore) {
        bestMunScore = s;
        matchedMunicipality = mun;
      }
    }
    const minMunThreshold = coreCandidate.includes(" ") ? 0.86 : 0.78;
    if (bestMunScore < minMunThreshold) {
      matchedMunicipality = null;
    }
  }
  const accentedTokens = raw.split(" ").map((tok) => {
    const k = normText(tok);
    return ACCENT_MAP[k] || tok;
  });
  const accentedRaw = accentedTokens.join(" ");
  const upstreamSet = /* @__PURE__ */ new Set();
  if (matchedMunicipality) {
    upstreamSet.add(matchedMunicipality.name);
  }
  if (coreTerms.length > 0 && !matchedMunicipality) {
    const restoredCore = coreTerms.map((t) => ACCENT_MAP[t] || t).join(" ");
    upstreamSet.add(restoredCore);
    if (coreTerms.length > 1) {
      const longest = [...coreTerms].sort((a, b) => b.length - a.length)[0];
      if (longest.length >= 4) {
        upstreamSet.add(ACCENT_MAP[longest] || longest);
      }
    }
  } else if (!matchedMunicipality) {
    upstreamSet.add(accentedRaw);
  }
  if (upstreamSet.size === 0) {
    upstreamSet.add(accentedRaw || raw);
  }
  const upstreamQueries = [...upstreamSet].filter((q) => q.length >= 2).slice(0, 2);
  return {
    raw,
    normalized,
    isExactNif: null,
    isPartialNif: null,
    intent,
    expandedQuery: working,
    coreTerms,
    matchedMunicipality,
    upstreamQueries
  };
}
function pickBestDisplayName(variants) {
  const unique = [...new Set(variants.map((v) => v.trim()).filter(Boolean))];
  if (unique.length === 0) return "";
  if (unique.length === 1) return unique[0];
  const score = (s) => {
    const hasLower = /[a-zà-öø-ÿ]/.test(s);
    const hasUpper = /[A-ZÀ-ÖØ-Þ]/.test(s);
    const hasAccents = /[^\x00-\x7F]/.test(s);
    return (hasLower && hasUpper ? 10 : 0) + (hasAccents ? 3 : 0) + (s.length > 8 ? 1 : 0);
  };
  return unique.sort((a, b) => score(b) - score(a))[0];
}
function splitEntityString(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  const match = s.match(/^(\d{9})\s*-\s*(.+)$/);
  if (match) {
    return { nif: match[1], name: match[2].trim() };
  }
  const parenMatch = s.match(/^(.+?)\s*\((\d{9})\)$/);
  if (parenMatch) {
    return { nif: parenMatch[2], name: parenMatch[1].trim() };
  }
  return null;
}
function scoreEntityCandidate(entity, analysis) {
  const nameNorm = normText(entity.name);
  const nameTokens = tokenize(entity.name, true);
  const queryNorm = analysis.expandedQuery;
  const queryTokens = tokenize(analysis.expandedQuery, true);
  let score = 0;
  let reason = "Correspond\xEAncia por nome";
  let coreMatchRatio = 1;
  if (nameNorm === queryNorm || nameNorm === analysis.normalized) {
    return { score: 100, reason: "Nome exato" };
  }
  if (queryNorm.length >= 3 && nameNorm.includes(queryNorm)) {
    score = Math.max(score, 84);
    reason = "Nome cont\xE9m a pesquisa";
  }
  if (queryTokens.length > 0 && nameTokens.length > 0) {
    let tokenSum = 0;
    let coreSimSum = 0;
    let coreCount = 0;
    for (const qt of queryTokens) {
      let bestTok = 0;
      for (const nt of nameTokens) {
        let sim = stringSimilarity(qt, nt);
        if (nt.startsWith(qt) && qt.length >= 3) sim = Math.max(sim, 0.92);
        else if (qt.length >= 4 && nt.includes(qt)) sim = Math.max(sim, 0.85);
        if (sim > bestTok) bestTok = sim;
      }
      if (analysis.matchedMunicipality) {
        const munNormTokens = tokenize(analysis.matchedMunicipality.name, true);
        for (const mt of munNormTokens) {
          if (stringSimilarity(qt, mt) >= 0.78) {
            for (const nt of nameTokens) {
              if (stringSimilarity(mt, nt) >= 0.88) {
                bestTok = Math.max(bestTok, 0.96);
              }
            }
          }
        }
      }
      tokenSum += bestTok;
      if (analysis.coreTerms.includes(qt)) {
        coreCount += 1;
        coreSimSum += bestTok;
      }
    }
    coreMatchRatio = coreCount > 0 ? coreSimSum / coreCount : 1;
    const avgTokScore = tokenSum / queryTokens.length * 82;
    if (avgTokScore > score) {
      score = avgTokScore;
      reason = avgTokScore >= 72 ? "Correspond\xEAncia aproximada" : "Semelhan\xE7a parcial";
    }
    if (coreCount > 0 && coreMatchRatio >= 0.72) {
      score += coreMatchRatio * 10;
    } else if (coreCount > 0 && coreMatchRatio < 0.65) {
      score *= coreMatchRatio / 0.65;
    }
  }
  const dice = bigramDice(queryNorm, nameNorm) * 65;
  if (coreMatchRatio >= 0.65) {
    score = Math.max(score, dice);
  }
  const matchesMunicipalityName = Boolean(analysis.matchedMunicipality) && nameNorm.includes(normText(analysis.matchedMunicipality.name));
  if (coreMatchRatio >= 0.72) {
    if (analysis.intent && entity.category === analysis.intent) {
      score += 12;
      reason = matchesMunicipalityName ? `${entity.category} de ${analysis.matchedMunicipality.name}` : `Correspond\xEAncia (${entity.category})`;
    } else if (matchesMunicipalityName && !analysis.intent && entity.category === "Munic\xEDpio") {
      score += 8;
      reason = `Munic\xEDpio de ${analysis.matchedMunicipality.name}`;
    }
  }
  if (entity.hits && entity.hits > 1 && score >= 50) {
    score += Math.min(4, Math.log10(entity.hits + 1) * 2.5);
  }
  return { score: Math.min(99, Math.round(score)), reason };
}
var IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY
);
var CACHE_DIR = IS_SERVERLESS ? path.join("/tmp", "contratos-cache") : path.join(process.cwd(), ".cache");
var ENTITIES_CACHE_FILE = path.join(CACHE_DIR, "entities.json");
var EntityRegistry = class {
  constructor() {
    this.map = /* @__PURE__ */ new Map();
    this.saveTimer = null;
    this.seedDefaults();
    this.loadFromDisk();
  }
  seedDefaults() {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    for (const e of SEED_ENTITIES) {
      this.map.set(e.nif, {
        nif: e.nif,
        name: e.name,
        variants: [e.name],
        category: inferEntityCategory(e.name),
        district: e.district,
        hits: 10,
        lastSeenAt: now
      });
    }
  }
  loadFromDisk() {
    try {
      if (!fs.existsSync(ENTITIES_CACHE_FILE)) return;
      const raw = fs.readFileSync(ENTITIES_CACHE_FILE, "utf-8");
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return;
      for (const e of arr) {
        if (!e?.nif || !/^\d{9}$/.test(e.nif) || !e.name) continue;
        const existing = this.map.get(e.nif);
        if (existing) {
          const mergedVars = [.../* @__PURE__ */ new Set([...existing.variants, ...e.variants || [e.name]])];
          existing.variants = mergedVars;
          existing.name = pickBestDisplayName(mergedVars);
          existing.hits = Math.max(existing.hits, e.hits || 1);
          if (!existing.district && e.district) existing.district = e.district;
        } else {
          this.map.set(e.nif, {
            nif: e.nif,
            name: pickBestDisplayName(e.variants || [e.name]),
            variants: e.variants || [e.name],
            category: e.category || inferEntityCategory(e.name),
            district: e.district,
            hits: e.hits || 1,
            lastSeenAt: e.lastSeenAt || (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      }
    } catch {
    }
  }
  scheduleSave() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      try {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        const data = [...this.map.values()].slice(0, 3e3);
        fs.writeFileSync(ENTITIES_CACHE_FILE, JSON.stringify(data, null, 2), "utf-8");
      } catch {
      }
    }, 1500);
  }
  record(nif, name, countDelta = 1, district) {
    if (!/^\d{9}$/.test(nif) || !name?.trim()) return;
    const cleanName = name.trim();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const existing = this.map.get(nif);
    if (existing) {
      if (!existing.variants.includes(cleanName)) {
        existing.variants = [...existing.variants, cleanName].slice(0, 8);
      }
      existing.name = pickBestDisplayName(existing.variants);
      existing.category = inferEntityCategory(existing.name);
      existing.hits += countDelta;
      existing.lastSeenAt = now;
      if (district && !existing.district) existing.district = district;
    } else {
      this.map.set(nif, {
        nif,
        name: cleanName,
        variants: [cleanName],
        category: inferEntityCategory(cleanName),
        district,
        hits: countDelta,
        lastSeenAt: now
      });
    }
    this.scheduleSave();
  }
  getByNif(nif) {
    return this.map.get(nif);
  }
  getAll() {
    return [...this.map.values()];
  }
  searchLocal(analysis, limit = 12) {
    if (analysis.isExactNif) {
      const hit = this.map.get(analysis.isExactNif);
      if (!hit) return [];
      return [
        {
          nif: hit.nif,
          name: hit.name,
          category: hit.category,
          district: hit.district,
          matchScore: 100,
          matchType: "nif_exact",
          matchReason: "NIF exato"
        }
      ];
    }
    if (analysis.isPartialNif) {
      return [...this.map.values()].filter((e) => e.nif.includes(analysis.isPartialNif)).slice(0, limit).map((e) => ({
        nif: e.nif,
        name: e.name,
        category: e.category,
        district: e.district,
        matchScore: e.nif.startsWith(analysis.isPartialNif) ? 90 : 75,
        matchType: "nif_partial",
        matchReason: "NIF parcial"
      }));
    }
    const scored = [];
    for (const e of this.map.values()) {
      const { score, reason } = scoreEntityCandidate(e, analysis);
      if (score >= 48) {
        scored.push({
          nif: e.nif,
          name: e.name,
          category: e.category,
          district: e.district,
          matchScore: score,
          matchType: score >= 95 ? "exact" : "fuzzy",
          matchReason: reason
        });
      }
    }
    return scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit);
  }
  getFeatured() {
    const featuredNifs = [
      "501155996",
      // Município de Arronches
      "500051070",
      // Município de Lisboa
      "504828576",
      // Município de Évora
      "506901173",
      // Município de Braga
      "506415082",
      // Município de Coimbra
      "508481287",
      // ULS Santa Maria
      "501617582",
      // Universidade de Coimbra
      "503933813"
      // Infraestruturas de Portugal
    ];
    return featuredNifs.map((nif) => this.map.get(nif)).filter((e) => Boolean(e)).map((e) => ({
      nif: e.nif,
      name: e.name,
      category: e.category,
      district: e.district,
      matchScore: 100,
      matchType: "cache",
      matchReason: "Sugest\xE3o popular"
    }));
  }
};

// server/app.ts
var API_ABERTA_ROOT = "https://api.apiaberta.pt/v1";
var API_ABERTA_BASE = `${API_ABERTA_ROOT}/base`;
var PAGE_LIMIT = 100;
var DEFAULT_MAX_PAGES = 5;
var ABSOLUTE_MAX_PAGES = 8;
var LIST_CACHE_TTL_MS = 30 * 60 * 1e3;
var SEARCH_CACHE_TTL_MS = 30 * 60 * 1e3;
var DETAIL_CACHE_TTL_MS = 60 * 60 * 1e3;
var NIF_CACHE_TTL_MS = 24 * 60 * 60 * 1e3;
var listCache = /* @__PURE__ */ new Map();
var searchCache = /* @__PURE__ */ new Map();
var detailCache = /* @__PURE__ */ new Map();
var nifProfileCache = /* @__PURE__ */ new Map();
var entityRegistry = new EntityRegistry();
function getUpstreamHeaders() {
  const headers = {
    Accept: "application/json",
    "User-Agent": "dashboard-contratos-publicos/2.0"
  };
  if (process.env.API_ABERTA_KEY) {
    headers["X-API-Key"] = process.env.API_ABERTA_KEY;
  }
  return headers;
}
var rateLimitState = { remaining: 30, resetAt: 0 };
async function fetchJson(url, timeoutMs = 15e3) {
  const res = await fetch(url, {
    headers: getUpstreamHeaders(),
    signal: AbortSignal.timeout(timeoutMs)
  });
  const remHeader = res.headers.get("x-ratelimit-remaining");
  const resetHeader = res.headers.get("x-ratelimit-reset");
  if (remHeader !== null) {
    rateLimitState.remaining = Number(remHeader);
  }
  if (resetHeader !== null) {
    rateLimitState.resetAt = Date.now() + Number(resetHeader) * 1e3;
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(
      res.status === 429 ? "Limite tempor\xE1rio de pedidos na API Aberta (30 req/min). Aguarde alguns segundos e tente novamente." : `API Aberta devolveu HTTP ${res.status}${body ? `: ${body.slice(0, 180)}` : ""}`
    );
    err.status = res.status;
    throw err;
  }
  return res.json();
}
function formatEntity(raw) {
  if (!raw) return "";
  const str = String(raw).trim();
  const match = str.match(/^(\d{9})\s*-\s*(.+)$/);
  if (match) {
    return `${match[2].trim()} (${match[1]})`;
  }
  return str;
}
function formatDatePt(raw) {
  if (!raw) return "";
  const str = String(raw).trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  return str;
}
function dedupeLines(raw) {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((v) => String(v).trim()).filter(Boolean))].join("; ");
  }
  if (!raw) return "";
  return [
    ...new Set(
      String(raw).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    )
  ].join("; ");
}
function mapSummaryContract(c) {
  return {
    id: String(c.id ?? ""),
    objeto: String(c.description ?? "").trim(),
    procedimento: String(c.type ?? "").trim(),
    tipoContrato: "",
    cpv: "",
    cpvDesignacao: "",
    cpvValor: 0,
    adjudicante: formatEntity(c.contractingEntity),
    adjudicataria: formatEntity(c.awarded),
    precoContratual: Number(c.value ?? 0),
    dataPublicacao: "",
    dataCelebracao: formatDatePt(c.date),
    prazoExecucao: "",
    localExecucao: dedupeLines(c.local),
    fundamentacao: "",
    causaExtincao: "",
    dataFecho: "",
    precoEfetivo: 0,
    estado: "Ativo",
    syncedAt: c.synced_at ?? null,
    source: "apiaberta.pt"
  };
}
function mapDetailedContract(c) {
  const firstCpv = Array.isArray(c.cpvs) && c.cpvs.length > 0 ? c.cpvs[0] : null;
  const nuts = Array.isArray(c.Nuts) ? [...new Set(c.Nuts.map((v) => String(v).trim()).filter(Boolean))] : [];
  const cpvs = Array.isArray(c.cpvs) ? c.cpvs.map((cp) => ({
    id: String(cp?.id ?? "").trim(),
    description: String(cp?.description ?? "").trim(),
    value: Number(cp?.value ?? 0),
    role: String(cp?.role ?? "").trim()
  })) : [];
  return {
    id: String(c.id ?? ""),
    objeto: String(c.description ?? "").trim(),
    procedimento: String(c.type ?? "").trim(),
    tipoContrato: String(c.contractType ?? "").trim(),
    cpv: String(firstCpv?.id ?? "").trim(),
    cpvDesignacao: String(firstCpv?.description ?? "").trim(),
    cpvValor: Number(firstCpv?.value ?? 0),
    cpvs,
    adjudicante: formatEntity(c.contractingEntity),
    adjudicataria: formatEntity(c.awarded),
    precoContratual: Number(c.value ?? 0),
    precoBase: c.basePrice != null ? Number(c.basePrice) : null,
    dataPublicacao: formatDatePt(c.publicationDate),
    dataAdjudicacao: formatDatePt(c.awardDate),
    dataCelebracao: formatDatePt(c.date),
    prazoExecucao: c.executionDays != null ? `${c.executionDays} dias` : "",
    localExecucao: dedupeLines(c.executionPlace),
    nuts,
    fundamentacao: String(c.legalBasis ?? c.justificationDirect ?? "").trim(),
    regime: String(c.regime ?? "").trim(),
    causaExtincao: String(c.priceChangeCauses ?? c.deadlineChangeCauses ?? "").trim(),
    dataFecho: formatDatePt(c.contractCloseDate),
    precoEfetivo: Number(c.effectivePrice ?? 0),
    estado: c.contractStatus || (c.contractCloseDate ? "Conclu\xEDdo" : "Ativo"),
    competitorsCount: Array.isArray(c.competitors) ? c.competitors.length : 0,
    invitedCount: Array.isArray(c.invitedEntities) ? c.invitedEntities.length : 0,
    lotsCount: Array.isArray(c.lots) ? c.lots.length : 0,
    isCentralized: c.isCentralized === "Sim",
    isEcological: c.isEcological === "Sim",
    isSmeAwarded: Array.isArray(c.awardedEntities) && c.awardedEntities.some((e) => e?.sme === "Sim"),
    source: c.source ?? "apiaberta.pt"
  };
}
async function fetchNifProfile(nif) {
  const cached = nifProfileCache.get(nif);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  try {
    const profile = await fetchJson(`${API_ABERTA_ROOT}/nif/${nif}`, 8e3);
    const result = {
      nif,
      name: profile?.name ? String(profile.name).trim() : null,
      address: profile?.address?.raw ? String(profile.address.raw).trim() : null,
      locality: profile?.address?.locality ? String(profile.address.locality).trim() : null,
      postalCode: profile?.address?.postal_code ? String(profile.address.postal_code).trim() : null,
      vatActive: Boolean(profile?.vat_active)
    };
    nifProfileCache.set(nif, { expiresAt: Date.now() + NIF_CACHE_TTL_MS, data: result });
    return result;
  } catch {
    return null;
  }
}
function createApiApp() {
  const app2 = express();
  app2.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range");
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
    } else {
      next();
    }
  });
  app2.get("/api/health", async (_req, res) => {
    try {
      const meta = await fetchJson(`${API_ABERTA_BASE}/meta`, 8e3);
      res.json({
        status: "ok",
        source: "apiaberta.pt",
        lastSync: meta?.stats?.last_sync ?? null,
        totalContracts: meta?.stats?.contracts ?? null,
        updateFreq: meta?.update_freq ?? null,
        rateLimit: rateLimitState,
        cachedEntities: entityRegistry.getAll().length,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (err) {
      res.status(502).json({
        status: "error",
        source: "apiaberta.pt",
        error: err.message
      });
    }
  });
  app2.get("/api/entities/featured", (_req, res) => {
    res.json({
      results: entityRegistry.getFeatured(),
      totalCached: entityRegistry.getAll().length
    });
  });
  app2.get("/api/entities/search", async (req, res) => {
    const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const limitParam = Number(req.query.limit ?? 12);
    const limit = Math.min(Math.max(Number.isFinite(limitParam) ? Math.floor(limitParam) : 12, 1), 20);
    if (rawQuery.length < 2) {
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results: entityRegistry.getFeatured().slice(0, limit),
        source: "featured"
      });
      return;
    }
    const analysis = analyzeUserQuery(rawQuery);
    const cacheKey = `${normText(rawQuery)}|${limit}`;
    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({
        query: rawQuery,
        correctedQuery: analysis.matchedMunicipality ? analysis.matchedMunicipality.name : null,
        intent: analysis.intent,
        results: cached.data,
        source: "cache"
      });
      return;
    }
    if (analysis.isExactNif) {
      const nif = analysis.isExactNif;
      const results = [];
      let foundName = null;
      let totalContracts;
      let district;
      const cachedEntity = entityRegistry.getByNif(nif);
      if (cachedEntity) {
        foundName = cachedEntity.name;
        district = cachedEntity.district;
      }
      const [contractsRes, profileRes] = await Promise.allSettled([
        fetchJson(`${API_ABERTA_BASE}/contracts?nif=${nif}&limit=3`, 1e4),
        fetchNifProfile(nif)
      ]);
      if (contractsRes.status === "fulfilled") {
        const payload = contractsRes.value;
        totalContracts = Number(payload?.total ?? 0);
        const names = (Array.isArray(payload?.data) ? payload.data : []).map((d) => splitEntityString(d?.contractingEntity)?.name).filter((n) => Boolean(n));
        if (names.length > 0) {
          foundName = pickBestDisplayName(foundName ? [foundName, ...names] : names);
        }
      }
      if (profileRes.status === "fulfilled" && profileRes.value) {
        if (!foundName && profileRes.value.name) {
          foundName = profileRes.value.name;
        }
        if (!district && profileRes.value.locality) {
          district = profileRes.value.locality;
        }
      }
      if (foundName) {
        entityRegistry.record(nif, foundName, 2, district);
        results.push({
          nif,
          name: foundName,
          category: inferEntityCategory(foundName),
          district,
          matchScore: 100,
          matchType: "nif_exact",
          matchReason: totalContracts !== void 0 ? `NIF exato \xB7 ${totalContracts.toLocaleString("pt-PT")} contratos no hist\xF3rico` : "NIF exato",
          sampleContracts: totalContracts
        });
      } else {
        results.push({
          nif,
          name: `Entidade NIF ${nif}`,
          category: "Entidade P\xFAblica",
          matchScore: 90,
          matchType: "nif_exact",
          matchReason: "Pesquisar diretamente por NIF no Portal BASE",
          sampleContracts: totalContracts
        });
      }
      searchCache.set(cacheKey, { expiresAt: Date.now() + SEARCH_CACHE_TTL_MS, data: results });
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results,
        source: "nif"
      });
      return;
    }
    if (analysis.isPartialNif) {
      const localMatches = entityRegistry.searchLocal(analysis, limit);
      res.json({
        query: rawQuery,
        correctedQuery: null,
        intent: null,
        results: localMatches,
        source: "local_nif"
      });
      return;
    }
    const candidateMap = /* @__PURE__ */ new Map();
    const addCandidate = (nif, name, hits = 1, district) => {
      if (!/^\d{9}$/.test(nif) || !name?.trim()) return;
      const cleanName = name.trim();
      const ex = candidateMap.get(nif);
      if (ex) {
        if (!ex.variants.includes(cleanName)) ex.variants.push(cleanName);
        ex.hits += hits;
        if (!ex.district && district) ex.district = district;
      } else {
        candidateMap.set(nif, { nif, variants: [cleanName], hits, district });
      }
    };
    for (const loc of entityRegistry.searchLocal(analysis, 15)) {
      addCandidate(loc.nif, loc.name, 5, loc.district);
    }
    let upstreamError = null;
    for (let i = 0; i < analysis.upstreamQueries.length; i++) {
      if (i > 0 && candidateMap.size >= 8) break;
      if (rateLimitState.remaining <= 3 && Date.now() < rateLimitState.resetAt) {
        upstreamError = "rate_limit";
        break;
      }
      const term = analysis.upstreamQueries[i];
      try {
        const url = `${API_ABERTA_BASE}/contracts/search?q=${encodeURIComponent(term)}&limit=100`;
        const payload = await fetchJson(url, 1e4);
        const items = Array.isArray(payload?.data) ? payload.data : [];
        const seenInResp = /* @__PURE__ */ new Map();
        for (const item of items) {
          const parsed = splitEntityString(item?.contractingEntity);
          if (!parsed) continue;
          const prev = seenInResp.get(parsed.nif);
          if (prev) {
            if (!prev.variants.includes(parsed.name)) prev.variants.push(parsed.name);
            prev.count += 1;
          } else {
            seenInResp.set(parsed.nif, { variants: [parsed.name], count: 1 });
          }
        }
        for (const [nif, info] of seenInResp.entries()) {
          const best = pickBestDisplayName(info.variants);
          const dist = analysis.matchedMunicipality && normText(best).includes(normText(analysis.matchedMunicipality.name)) ? analysis.matchedMunicipality.district : void 0;
          entityRegistry.record(nif, best, info.count, dist);
          addCandidate(nif, best, info.count, dist);
        }
      } catch (err) {
        upstreamError = err.message;
        if (err.status === 429) break;
      }
    }
    const ranked = [];
    for (const c of candidateMap.values()) {
      const displayName = pickBestDisplayName(c.variants);
      const category = inferEntityCategory(displayName);
      const { score, reason } = scoreEntityCandidate(
        { nif: c.nif, name: displayName, category, hits: c.hits },
        analysis
      );
      if (score >= 42) {
        ranked.push({
          nif: c.nif,
          name: displayName,
          category,
          district: c.district,
          matchScore: score,
          matchType: score >= 95 ? "exact" : score >= 68 ? "fuzzy" : "upstream",
          matchReason: reason,
          sampleContracts: c.hits > 5 ? c.hits : void 0
        });
      }
    }
    ranked.sort((a, b) => b.matchScore - a.matchScore);
    const finalResults = ranked.slice(0, limit);
    if (finalResults.length > 0) {
      searchCache.set(cacheKey, {
        expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
        data: finalResults
      });
    }
    const correctedQuery = analysis.matchedMunicipality && normText(rawQuery) !== normText(analysis.matchedMunicipality.name) ? analysis.matchedMunicipality.name : null;
    res.json({
      query: rawQuery,
      correctedQuery,
      intent: analysis.intent,
      results: finalResults,
      source: upstreamError ? "cache_fallback" : "hybrid",
      warning: upstreamError === "rate_limit" || upstreamError && /429|Limite/.test(upstreamError) ? "A mostrar resultados em cache local (limite tempor\xE1rio da API atingido)." : null
    });
  });
  app2.get("/api/entity/:nif", async (req, res) => {
    const nif = String(req.params.nif ?? "").trim();
    if (!/^\d{9}$/.test(nif)) {
      res.status(400).json({ error: "NIF inv\xE1lido (deve ter exatamente 9 d\xEDgitos)." });
      return;
    }
    const profile = await fetchNifProfile(nif);
    const cached = entityRegistry.getByNif(nif);
    res.json({
      nif,
      name: cached?.name || profile?.name || `Entidade NIF ${nif}`,
      category: cached?.category || inferEntityCategory(profile?.name || ""),
      district: cached?.district || profile?.locality || null,
      address: profile?.address || null,
      postalCode: profile?.postalCode || null,
      vatActive: profile?.vatActive ?? null
    });
  });
  app2.get("/api/base-gov", async (req, res) => {
    const nif = typeof req.query.nif === "string" ? req.query.nif.trim() : "";
    const defaultYear = String((/* @__PURE__ */ new Date()).getFullYear());
    const yearRaw = typeof req.query.year === "string" ? req.query.year.trim() : "";
    const yearParam = yearRaw === "all" ? "" : yearRaw || defaultYear;
    const maxPagesParam = Number(req.query.maxPages ?? DEFAULT_MAX_PAGES);
    const maxPages = Math.min(
      Math.max(Number.isFinite(maxPagesParam) ? Math.floor(maxPagesParam) : DEFAULT_MAX_PAGES, 1),
      ABSOLUTE_MAX_PAGES
    );
    if (!nif || !/^\d{9}$/.test(nif)) {
      res.status(400).json({ error: "NIF inv\xE1lido (deve ter exatamente 9 d\xEDgitos)." });
      return;
    }
    if (yearParam && !/^\d{4}$/.test(yearParam)) {
      res.status(400).json({ error: "Ano inv\xE1lido (deve ter 4 d\xEDgitos, ex: 2026)." });
      return;
    }
    const cacheKey = `${nif}|${yearParam || "all"}|${maxPages}`;
    const cached = listCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      const entityMeta = entityRegistry.getByNif(nif);
      res.setHeader("X-Data-Cache", "HIT");
      res.setHeader("X-Data-Source", "apiaberta.pt");
      res.setHeader("X-Total-Count", String(cached.data.totalRemote));
      res.setHeader("X-Returned-Count", String(cached.data.contracts.length));
      if (req.query.format === "array") {
        res.json(cached.data.contracts);
        return;
      }
      res.json({
        entity: {
          nif,
          name: entityMeta?.name || `Entidade NIF ${nif}`,
          category: entityMeta?.category || "Entidade P\xFAblica",
          district: entityMeta?.district || null
        },
        year: yearParam ? Number(yearParam) : null,
        totalRemote: cached.data.totalRemote,
        returnedCount: cached.data.contracts.length,
        isTruncated: cached.data.isTruncated,
        maxContracts: maxPages * PAGE_LIMIT,
        cached: true,
        contracts: cached.data.contracts
      });
      return;
    }
    try {
      const allContracts = /* @__PURE__ */ new Map();
      const entityNameVariants = [];
      let totalRemote = 0;
      let totalPages = 1;
      for (let page = 1; page <= maxPages && page <= totalPages; page++) {
        const params = new URLSearchParams({
          nif,
          limit: String(PAGE_LIMIT),
          page: String(page)
        });
        if (yearParam) params.set("year", yearParam);
        const payload = await fetchJson(
          `${API_ABERTA_BASE}/contracts?${params.toString()}`
        );
        totalRemote = Number(payload.total ?? totalRemote);
        totalPages = Number(payload.pages ?? totalPages);
        const items = Array.isArray(payload.data) ? payload.data : [];
        if (items.length === 0) break;
        for (const item of items) {
          const parsedEnt = splitEntityString(item.contractingEntity);
          if (parsedEnt && parsedEnt.nif === nif) {
            entityNameVariants.push(parsedEnt.name);
          }
          const id = String(item.id ?? "");
          if (id && !allContracts.has(id)) {
            allContracts.set(id, mapSummaryContract(item));
          }
        }
      }
      const result = Array.from(allContracts.values());
      if (entityNameVariants.length > 0) {
        entityRegistry.record(nif, pickBestDisplayName(entityNameVariants), result.length);
      }
      const isTruncated = totalPages > maxPages;
      listCache.set(cacheKey, {
        expiresAt: Date.now() + LIST_CACHE_TTL_MS,
        data: { contracts: result, totalRemote, isTruncated }
      });
      const entityMeta = entityRegistry.getByNif(nif);
      res.setHeader("X-Data-Cache", "MISS");
      res.setHeader("X-Data-Source", "apiaberta.pt");
      res.setHeader("X-Total-Count", String(totalRemote));
      res.setHeader("X-Returned-Count", String(result.length));
      if (req.query.format === "array") {
        res.json(result);
        return;
      }
      res.json({
        entity: {
          nif,
          name: entityMeta?.name || pickBestDisplayName(entityNameVariants) || `Entidade NIF ${nif}`,
          category: entityMeta?.category || "Entidade P\xFAblica",
          district: entityMeta?.district || null
        },
        year: yearParam ? Number(yearParam) : null,
        totalRemote,
        returnedCount: result.length,
        isTruncated,
        maxContracts: maxPages * PAGE_LIMIT,
        cached: false,
        contracts: result
      });
    } catch (error) {
      console.error("[apiaberta] Erro na consulta:", error.message);
      res.status(error.status === 429 ? 429 : 502).json({
        error: "Erro ao consultar contratos na API Aberta (base.gov.pt).",
        details: error.message
      });
    }
  });
  app2.get("/api/base-gov/contract/:id", async (req, res) => {
    const id = String(req.params.id ?? "").trim();
    if (!/^\d+$/.test(id)) {
      res.status(400).json({ error: "ID de contrato inv\xE1lido." });
      return;
    }
    const cached = detailCache.get(id);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader("X-Data-Cache", "HIT");
      res.json(cached.data);
      return;
    }
    try {
      const payload = await fetchJson(`${API_ABERTA_BASE}/contracts/lookup/${id}`);
      const mapped = mapDetailedContract(payload);
      detailCache.set(id, {
        expiresAt: Date.now() + DETAIL_CACHE_TTL_MS,
        data: mapped
      });
      res.setHeader("X-Data-Cache", "MISS");
      res.json(mapped);
    } catch (error) {
      console.error(`[apiaberta] Erro no detalhe do contrato ${id}:`, error.message);
      res.status(error.status === 429 ? 429 : 502).json({
        error: `Erro ao obter detalhe do contrato ${id}.`,
        details: error.message
      });
    }
  });
  return app2;
}

// server/vercel-entry.ts
var app = createApiApp();
var vercel_entry_default = app;
export {
  vercel_entry_default as default
};
