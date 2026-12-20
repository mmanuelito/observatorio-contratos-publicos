// server/app.ts
import express from "express";

// server/entitySearch.ts
import fs from "node:fs";
import path from "node:path";

// server/ptMunicipalitiesData.ts
var PT_MUNICIPALITIES = [{ "name": "Abrantes", "district": "Santar\xE9m", "slug": "abrantes", "lat": 39.4273, "lng": -8.1218 }, { "name": "\xC1gueda", "district": "Aveiro", "slug": "agueda", "lat": 40.5811, "lng": -8.3594 }, { "name": "Aguiar da Beira", "district": "Guarda", "slug": "aguiar-da-beira", "lat": 40.7825, "lng": -7.508 }, { "name": "Alandroal", "district": "\xC9vora", "slug": "alandroal", "lat": 38.6033, "lng": -7.3694 }, { "name": "Albergaria-a-velha", "district": "Aveiro", "slug": "albergaria-a-velha", "lat": 40.742, "lng": -8.5021 }, { "name": "Albufeira", "district": "Faro", "slug": "albufeira", "lat": 37.0927, "lng": -8.2463 }, { "name": "Alc\xE1cer do Sal", "district": "Set\xFAbal", "slug": "alcacer-do-sal", "lat": 38.4056, "lng": -8.4858 }, { "name": "Alcanena", "district": "Santar\xE9m", "slug": "alcanena", "lat": 39.4833, "lng": -8.7014 }, { "name": "Alcoba\xE7a", "district": "Leiria", "slug": "alcobaca", "lat": 39.5482, "lng": -8.9972 }, { "name": "Alcochete", "district": "Set\xFAbal", "slug": "alcochete", "lat": 38.7503, "lng": -8.9507 }, { "name": "Alcoutim", "district": "Faro", "slug": "alcoutim", "lat": 37.3964, "lng": -7.6814 }, { "name": "Alenquer", "district": "Lisboa", "slug": "alenquer", "lat": 39.0686, "lng": -9.0407 }, { "name": "Alf\xE2ndega da f\xE9", "district": "Bragan\xE7a", "slug": "alfandega-da-fe", "lat": 41.3496, "lng": -6.9494 }, { "name": "Alij\xF3", "district": "Vila Real", "slug": "alijo", "lat": 41.3078, "lng": -7.4945 }, { "name": "Aljezur", "district": "Faro", "slug": "aljezur", "lat": 37.2835, "lng": -8.8564 }, { "name": "Aljustrel", "district": "Beja", "slug": "aljustrel", "lat": 37.9018, "lng": -8.1931 }, { "name": "Almada", "district": "Set\xFAbal", "slug": "almada", "lat": 38.6404, "lng": -9.1863 }, { "name": "Almeida", "district": "Guarda", "slug": "almeida", "lat": 40.6277, "lng": -6.9536 }, { "name": "Almeirim", "district": "Santar\xE9m", "slug": "almeirim", "lat": 39.1549, "lng": -8.5779 }, { "name": "Almod\xF4var", "district": "Beja", "slug": "almodovar", "lat": 37.4627, "lng": -8.0952 }, { "name": "Alpiar\xE7a", "district": "Santar\xE9m", "slug": "alpiarca", "lat": 39.2346, "lng": -8.5533 }, { "name": "Alter do Ch\xE3o", "district": "Portalegre", "slug": "alter-do-chao", "lat": 39.2067, "lng": -7.7136 }, { "name": "Alvai\xE1zere", "district": "Leiria", "slug": "alvaiazere", "lat": 39.783, "lng": -8.3935 }, { "name": "Alvito", "district": "Beja", "slug": "alvito", "lat": 38.2471, "lng": -8.0449 }, { "name": "Amadora", "district": "Lisboa", "slug": "amadora", "lat": 38.7648, "lng": -9.2317 }, { "name": "Amarante", "district": "Porto", "slug": "amarante", "lat": 41.2822, "lng": -8.0389 }, { "name": "Amares", "district": "Braga", "slug": "amares", "lat": 41.6515, "lng": -8.3466 }, { "name": "Anadia", "district": "Aveiro", "slug": "anadia", "lat": 40.4472, "lng": -8.4062 }, { "name": "Angra do Hero\xEDsmo", "district": "", "slug": "angra-do-heroismo", "lat": 38.6927, "lng": -27.2281 }, { "name": "Ansi\xE3o", "district": "Leiria", "slug": "ansiao", "lat": 39.9413, "lng": -8.4202 }, { "name": "Arcos de Valdevez", "district": "Viana do Castelo", "slug": "arcos-de-valdevez", "lat": 41.9169, "lng": -8.3475 }, { "name": "Arganil", "district": "Coimbra", "slug": "arganil", "lat": 40.224, "lng": -7.9969 }, { "name": "Armamar", "district": "Viseu", "slug": "armamar", "lat": 41.0869, "lng": -7.6782 }, { "name": "Arouca", "district": "Aveiro", "slug": "arouca", "lat": 40.9518, "lng": -8.3018 }, { "name": "Arraiolos", "district": "\xC9vora", "slug": "arraiolos", "lat": 38.7909, "lng": -7.875 }, { "name": "Arronches", "district": "Portalegre", "slug": "arronches", "lat": 39.1041, "lng": -7.2564 }, { "name": "Arruda Dos Vinhos", "district": "Lisboa", "slug": "arruda-dos-vinhos", "lat": 38.9809, "lng": -9.0977 }, { "name": "Aveiro", "district": "Aveiro", "slug": "aveiro", "lat": 40.6219, "lng": -8.609 }, { "name": "Avis", "district": "Portalegre", "slug": "avis", "lat": 39.0536, "lng": -7.8628 }, { "name": "Azambuja", "district": "Lisboa", "slug": "azambuja", "lat": 39.1646, "lng": -8.8956 }, { "name": "Bai\xE3o", "district": "Porto", "slug": "baiao", "lat": 41.1718, "lng": -7.9712 }, { "name": "Barcelos", "district": "Braga", "slug": "barcelos", "lat": 41.5439, "lng": -8.6414 }, { "name": "Barrancos", "district": "Beja", "slug": "barrancos", "lat": 38.131, "lng": -7.0827 }, { "name": "Barreiro", "district": "Set\xFAbal", "slug": "barreiro", "lat": 38.656, "lng": -9.0579 }, { "name": "Batalha", "district": "Leiria", "slug": "batalha", "lat": 39.6121, "lng": -8.7645 }, { "name": "Beja", "district": "Beja", "slug": "beja", "lat": 37.9303, "lng": -7.8084 }, { "name": "Belmonte", "district": "Castelo Branco", "slug": "belmonte", "lat": 40.3224, "lng": -7.319 }, { "name": "Benavente", "district": "Santar\xE9m", "slug": "benavente", "lat": 38.9055, "lng": -8.7967 }, { "name": "Bombarral", "district": "Leiria", "slug": "bombarral", "lat": 39.2974, "lng": -9.169 }, { "name": "Borba", "district": "\xC9vora", "slug": "borba", "lat": 38.8354, "lng": -7.4618 }, { "name": "Boticas", "district": "Vila Real", "slug": "boticas", "lat": 41.649, "lng": -7.74 }, { "name": "Braga", "district": "Braga", "slug": "braga", "lat": 41.5544, "lng": -8.4094 }, { "name": "Bragan\xE7a", "district": "Bragan\xE7a", "slug": "braganca", "lat": 41.7549, "lng": -6.7698 }, { "name": "Cabeceiras de Basto", "district": "Braga", "slug": "cabeceiras-de-basto", "lat": 41.5403, "lng": -7.9385 }, { "name": "Cadaval", "district": "Lisboa", "slug": "cadaval", "lat": 39.2377, "lng": -9.0657 }, { "name": "Caldas da Rainha", "district": "Leiria", "slug": "caldas-da-rainha", "lat": 39.4091, "lng": -9.0792 }, { "name": "Calheta", "district": "", "slug": "calheta", "lat": 32.7759, "lng": -17.1943 }, { "name": "Calheta de S\xE3o Jorge", "district": "", "slug": "calheta-de-sao-jorge", "lat": 38.5912, "lng": -27.9093 }, { "name": "C\xE2mara de Lobos", "district": "", "slug": "camara-de-lobos", "lat": 32.6833, "lng": -16.9837 }, { "name": "Caminha", "district": "Viana do Castelo", "slug": "caminha", "lat": 41.8456, "lng": -8.7881 }, { "name": "Campo Maior", "district": "Portalegre", "slug": "campo-maior", "lat": 39.0127, "lng": -7.0932 }, { "name": "Cantanhede", "district": "Coimbra", "slug": "cantanhede", "lat": 40.3498, "lng": -8.6158 }, { "name": "Carrazeda de Ansi\xE3es", "district": "Bragan\xE7a", "slug": "carrazeda-de-ansiaes", "lat": 41.2296, "lng": -7.2714 }, { "name": "Carregal do Sal", "district": "Viseu", "slug": "carregal-do-sal", "lat": 40.4526, "lng": -7.9933 }, { "name": "Cartaxo", "district": "Santar\xE9m", "slug": "cartaxo", "lat": 39.157, "lng": -8.7917 }, { "name": "Cascais", "district": "Lisboa", "slug": "cascais", "lat": 38.724, "lng": -9.4299 }, { "name": "Castanheira de P\xEAra", "district": "Leiria", "slug": "castanheira-de-pera", "lat": 40.0286, "lng": -8.1835 }, { "name": "Castelo Branco", "district": "Castelo Branco", "slug": "castelo-branco", "lat": 39.8597, "lng": -7.5805 }, { "name": "Castelo de Paiva", "district": "Aveiro", "slug": "castelo-de-paiva", "lat": 41.0047, "lng": -8.3244 }, { "name": "Castelo de Vide", "district": "Portalegre", "slug": "castelo-de-vide", "lat": 39.4684, "lng": -7.5028 }, { "name": "Castro Daire", "district": "Viseu", "slug": "castro-daire", "lat": 40.9252, "lng": -7.951 }, { "name": "Castro Marim", "district": "Faro", "slug": "castro-marim", "lat": 37.3333, "lng": -7.5615 }, { "name": "Castro Verde", "district": "Beja", "slug": "castro-verde", "lat": 37.6822, "lng": -8.0318 }, { "name": "Celorico da Beira", "district": "Guarda", "slug": "celorico-da-beira", "lat": 40.6576, "lng": -7.3334 }, { "name": "Celorico de Basto", "district": "Braga", "slug": "celorico-de-basto", "lat": 41.3995, "lng": -8.0565 }, { "name": "Chamusca", "district": "Santar\xE9m", "slug": "chamusca", "lat": 39.2272, "lng": -8.4089 }, { "name": "Chaves", "district": "Vila Real", "slug": "chaves", "lat": 41.7576, "lng": -7.3906 }, { "name": "Cinf\xE3es", "district": "Viseu", "slug": "cinfaes", "lat": 41.0163, "lng": -8.0882 }, { "name": "Coimbra", "district": "Coimbra", "slug": "coimbra", "lat": 40.2249, "lng": -8.4484 }, { "name": "Condeixa-a-nova", "district": "Coimbra", "slug": "condeixa-a-nova", "lat": 40.1055, "lng": -8.4848 }, { "name": "Const\xE2ncia", "district": "Santar\xE9m", "slug": "constancia", "lat": 39.444, "lng": -8.2921 }, { "name": "Coruche", "district": "Santar\xE9m", "slug": "coruche", "lat": 38.9582, "lng": -8.4041 }, { "name": "Corvo", "district": "", "slug": "corvo", "lat": 39.698, "lng": -31.1067 }, { "name": "Covilh\xE3", "district": "Castelo Branco", "slug": "covilha", "lat": 40.2599, "lng": -7.544 }, { "name": "Crato", "district": "Portalegre", "slug": "crato", "lat": 39.3207, "lng": -7.6602 }, { "name": "Cuba", "district": "Beja", "slug": "cuba", "lat": 38.2192, "lng": -7.9077 }, { "name": "Elvas", "district": "Portalegre", "slug": "elvas", "lat": 38.8893, "lng": -7.2616 }, { "name": "Entroncamento", "district": "Santar\xE9m", "slug": "entroncamento", "lat": 39.4676, "lng": -8.4762 }, { "name": "Espinho", "district": "Aveiro", "slug": "espinho", "lat": 40.992, "lng": -8.6421 }, { "name": "Esposende", "district": "Braga", "slug": "esposende", "lat": 41.5487, "lng": -8.755 }, { "name": "Estarreja", "district": "Aveiro", "slug": "estarreja", "lat": 40.7717, "lng": -8.5564 }, { "name": "Estremoz", "district": "\xC9vora", "slug": "estremoz", "lat": 38.8543, "lng": -7.614 }, { "name": "\xC9vora", "district": "\xC9vora", "slug": "evora", "lat": 38.539, "lng": -7.8735 }, { "name": "Fafe", "district": "Braga", "slug": "fafe", "lat": 41.4588, "lng": -8.1506 }, { "name": "Faro", "district": "Faro", "slug": "faro", "lat": 37.0913, "lng": -7.9113 }, { "name": "Felgueiras", "district": "Porto", "slug": "felgueiras", "lat": 41.3491, "lng": -8.1918 }, { "name": "Ferreira do Alentejo", "district": "Beja", "slug": "ferreira-do-alentejo", "lat": 38.0942, "lng": -8.2286 }, { "name": "Ferreira do Z\xEAzere", "district": "Santar\xE9m", "slug": "ferreira-do-zezere", "lat": 39.7238, "lng": -8.332 }, { "name": "Figueira da Foz", "district": "Coimbra", "slug": "figueira-da-foz", "lat": 40.159, "lng": -8.7921 }, { "name": "Figueira de Castelo Rodrigo", "district": "Guarda", "slug": "figueira-de-castelo-rodrigo", "lat": 40.8566, "lng": -6.9605 }, { "name": "Figueir\xF3 Dos Vinhos", "district": "Leiria", "slug": "figueiro-dos-vinhos", "lat": 39.9058, "lng": -8.2877 }, { "name": "Fornos de Algodres", "district": "Guarda", "slug": "fornos-de-algodres", "lat": 40.6495, "lng": -7.516 }, { "name": "Freixo de Espada \xE0 Cinta", "district": "Bragan\xE7a", "slug": "freixo-de-espada-a-cinta", "lat": 41.1409, "lng": -6.8466 }, { "name": "Fronteira", "district": "Portalegre", "slug": "fronteira", "lat": 39.0728, "lng": -7.6503 }, { "name": "Funchal", "district": "", "slug": "funchal", "lat": 31.6993, "lng": -16.5665 }, { "name": "Fund\xE3o", "district": "Castelo Branco", "slug": "fundao", "lat": 40.1042, "lng": -7.473 }, { "name": "Gavi\xE3o", "district": "Portalegre", "slug": "gaviao", "lat": 39.4545, "lng": -7.8978 }, { "name": "G\xF3is", "district": "Coimbra", "slug": "gois", "lat": 40.0875, "lng": -8.0805 }, { "name": "Goleg\xE3", "district": "Santar\xE9m", "slug": "golega", "lat": 39.3808, "lng": -8.5236 }, { "name": "Gondomar", "district": "Porto", "slug": "gondomar", "lat": 41.0901, "lng": -8.4627 }, { "name": "Gouveia", "district": "Guarda", "slug": "gouveia", "lat": 40.4934, "lng": -7.5912 }, { "name": "Gr\xE2ndola", "district": "Set\xFAbal", "slug": "grandola", "lat": 38.1416, "lng": -8.562 }, { "name": "Guarda", "district": "Guarda", "slug": "guarda", "lat": 40.5057, "lng": -7.2222 }, { "name": "Guimar\xE3es", "district": "Braga", "slug": "guimaraes", "lat": 41.44, "lng": -8.3079 }, { "name": "Horta", "district": "", "slug": "horta", "lat": 38.5682, "lng": -28.6951 }, { "name": "Idanha-a-nova", "district": "Castelo Branco", "slug": "idanha-a-nova", "lat": 39.9368, "lng": -7.203 }, { "name": "\xCDlhavo", "district": "Aveiro", "slug": "ilhavo", "lat": 40.5977, "lng": -8.6747 }, { "name": "Lagoa", "district": "Faro", "slug": "lagoa", "lat": 37.1029, "lng": -8.4429 }, { "name": "Lagoa (a\xE7ores)", "district": "", "slug": "lagoa-acores", "lat": 37.7341, "lng": -25.5349 }, { "name": "Lagos", "district": "Faro", "slug": "lagos", "lat": 37.1082, "lng": -8.7099 }, { "name": "Lajes Das Flores", "district": "", "slug": "lajes-das-flores", "lat": 39.4168, "lng": -31.2333 }, { "name": "Lajes do Pico", "district": "", "slug": "lajes-do-pico", "lat": 38.4106, "lng": -28.1789 }, { "name": "Lamego", "district": "Viseu", "slug": "lamego", "lat": 41.0602, "lng": -7.833 }, { "name": "Leiria", "district": "Leiria", "slug": "leiria", "lat": 39.7218, "lng": -8.801 }, { "name": "Lisboa", "district": "Lisboa", "slug": "lisboa", "lat": 38.768, "lng": -9.1603 }, { "name": "Loul\xE9", "district": "Faro", "slug": "loule", "lat": 37.2326, "lng": -8.0215 }, { "name": "Loures", "district": "Lisboa", "slug": "loures", "lat": 38.8665, "lng": -9.155 }, { "name": "Lourinh\xE3", "district": "Lisboa", "slug": "lourinha", "lat": 39.2493, "lng": -9.2604 }, { "name": "Lous\xE3", "district": "Coimbra", "slug": "lousa", "lat": 40.1266, "lng": -8.228 }, { "name": "Lousada", "district": "Porto", "slug": "lousada", "lat": 41.2809, "lng": -8.2709 }, { "name": "Ma\xE7\xE3o", "district": "Santar\xE9m", "slug": "macao", "lat": 39.6042, "lng": -7.9495 }, { "name": "Macedo de Cavaleiros", "district": "Bragan\xE7a", "slug": "macedo-de-cavaleiros", "lat": 41.5366, "lng": -6.8993 }, { "name": "Machico", "district": "", "slug": "machico", "lat": 32.7473, "lng": -16.7527 }, { "name": "Madalena", "district": "", "slug": "madalena", "lat": 38.489, "lng": -28.4925 }, { "name": "Mafra", "district": "Lisboa", "slug": "mafra", "lat": 38.9593, "lng": -9.2915 }, { "name": "Maia", "district": "Porto", "slug": "maia", "lat": 41.2427, "lng": -8.5989 }, { "name": "Mangualde", "district": "Viseu", "slug": "mangualde", "lat": 40.6052, "lng": -7.6903 }, { "name": "Manteigas", "district": "Guarda", "slug": "manteigas", "lat": 40.4029, "lng": -7.5069 }, { "name": "Marco de Canaveses", "district": "Porto", "slug": "marco-de-canaveses", "lat": 41.1833, "lng": -8.1553 }, { "name": "Marinha Grande", "district": "Leiria", "slug": "marinha-grande", "lat": 39.7507, "lng": -8.9527 }, { "name": "Marv\xE3o", "district": "Portalegre", "slug": "marvao", "lat": 39.4061, "lng": -7.386 }, { "name": "Matosinhos", "district": "Porto", "slug": "matosinhos", "lat": 41.2234, "lng": -8.6893 }, { "name": "Mealhada", "district": "Aveiro", "slug": "mealhada", "lat": 40.3515, "lng": -8.4443 }, { "name": "M\xEAda", "district": "Guarda", "slug": "meda", "lat": 40.9339, "lng": -7.2648 }, { "name": "Melga\xE7o", "district": "Viana do Castelo", "slug": "melgaco", "lat": 42.0302, "lng": -8.2551 }, { "name": "M\xE9rtola", "district": "Beja", "slug": "mertola", "lat": 37.5695, "lng": -7.7415 }, { "name": "Mes\xE3o Frio", "district": "Vila Real", "slug": "mesao-frio", "lat": 41.1624, "lng": -7.8783 }, { "name": "Mira", "district": "Coimbra", "slug": "mira", "lat": 40.4247, "lng": -8.7268 }, { "name": "Miranda do Corvo", "district": "Coimbra", "slug": "miranda-do-corvo", "lat": 40.1137, "lng": -8.3357 }, { "name": "Miranda do Douro", "district": "Bragan\xE7a", "slug": "miranda-do-douro", "lat": 41.461, "lng": -6.4228 }, { "name": "Mirandela", "district": "Bragan\xE7a", "slug": "mirandela", "lat": 41.5064, "lng": -7.2293 }, { "name": "Mogadouro", "district": "Bragan\xE7a", "slug": "mogadouro", "lat": 41.338, "lng": -6.7055 }, { "name": "Moimenta da Beira", "district": "Viseu", "slug": "moimenta-da-beira", "lat": 40.9671, "lng": -7.6362 }, { "name": "Moita", "district": "Set\xFAbal", "slug": "moita", "lat": 38.6449, "lng": -9.004 }, { "name": "Mon\xE7\xE3o", "district": "Viana do Castelo", "slug": "moncao", "lat": 42.021, "lng": -8.3519 }, { "name": "Monchique", "district": "Faro", "slug": "monchique", "lat": 37.309, "lng": -8.595 }, { "name": "Mondim de Basto", "district": "Vila Real", "slug": "mondim-de-basto", "lat": 41.3767, "lng": -7.932 }, { "name": "Monforte", "district": "Portalegre", "slug": "monforte", "lat": 39.0288, "lng": -7.4297 }, { "name": "Montalegre", "district": "Vila Real", "slug": "montalegre", "lat": 41.7422, "lng": -7.8935 }, { "name": "Montemor-o-novo", "district": "\xC9vora", "slug": "montemor-o-novo", "lat": 38.6472, "lng": -8.2639 }, { "name": "Montemor-o-velho", "district": "Coimbra", "slug": "montemor-o-velho", "lat": 40.2081, "lng": -8.6534 }, { "name": "Montijo", "district": "Set\xFAbal", "slug": "montijo", "lat": 38.7354, "lng": -8.7672 }, { "name": "Mora", "district": "\xC9vora", "slug": "mora", "lat": 38.9215, "lng": -8.0837 }, { "name": "Mort\xE1gua", "district": "Viseu", "slug": "mortagua", "lat": 40.4411, "lng": -8.2545 }, { "name": "Moura", "district": "Beja", "slug": "moura", "lat": 38.1307, "lng": -7.2119 }, { "name": "Mour\xE3o", "district": "\xC9vora", "slug": "mourao", "lat": 38.2998, "lng": -7.2812 }, { "name": "Mur\xE7a", "district": "Vila Real", "slug": "murca", "lat": 41.4108, "lng": -7.418 }, { "name": "Murtosa", "district": "Aveiro", "slug": "murtosa", "lat": 40.7689, "lng": -8.6497 }, { "name": "Nazar\xE9", "district": "Leiria", "slug": "nazare", "lat": 39.5669, "lng": -9.0538 }, { "name": "Nelas", "district": "Viseu", "slug": "nelas", "lat": 40.5188, "lng": -7.8499 }, { "name": "Nisa", "district": "Portalegre", "slug": "nisa", "lat": 39.4865, "lng": -7.6552 }, { "name": "Nordeste", "district": "", "slug": "nordeste", "lat": 37.8308, "lng": -25.2467 }, { "name": "\xD3bidos", "district": "Leiria", "slug": "obidos", "lat": 39.3522, "lng": -9.1792 }, { "name": "Odemira", "district": "Beja", "slug": "odemira", "lat": 37.5739, "lng": -8.615 }, { "name": "Odivelas", "district": "Lisboa", "slug": "odivelas", "lat": 38.7966, "lng": -9.2005 }, { "name": "Oeiras", "district": "Lisboa", "slug": "oeiras", "lat": 38.6995, "lng": -9.2876 }, { "name": "Oleiros", "district": "Castelo Branco", "slug": "oleiros", "lat": 39.9324, "lng": -7.8072 }, { "name": "Olh\xE3o", "district": "Faro", "slug": "olhao", "lat": 37.1039, "lng": -7.814 }, { "name": "Oliveira de Azem\xE9is", "district": "Aveiro", "slug": "oliveira-de-azemeis", "lat": 40.8205, "lng": -8.4746 }, { "name": "Oliveira de Frades", "district": "Viseu", "slug": "oliveira-de-frades", "lat": 40.6966, "lng": -8.232 }, { "name": "Oliveira do Bairro", "district": "Aveiro", "slug": "oliveira-do-bairro", "lat": 40.5167, "lng": -8.5589 }, { "name": "Oliveira do Hospital", "district": "Coimbra", "slug": "oliveira-do-hospital", "lat": 40.3628, "lng": -7.8778 }, { "name": "Our\xE9m", "district": "Santar\xE9m", "slug": "ourem", "lat": 39.717, "lng": -8.5501 }, { "name": "Ourique", "district": "Beja", "slug": "ourique", "lat": 37.6014, "lng": -8.2887 }, { "name": "Ovar", "district": "Aveiro", "slug": "ovar", "lat": 40.8729, "lng": -8.5788 }, { "name": "Pa\xE7os de Ferreira", "district": "Porto", "slug": "pacos-de-ferreira", "lat": 41.2736, "lng": -8.3863 }, { "name": "Palmela", "district": "Set\xFAbal", "slug": "palmela", "lat": 38.5939, "lng": -8.8148 }, { "name": "Pampilhosa da Serra", "district": "Coimbra", "slug": "pampilhosa-da-serra", "lat": 40.0798, "lng": -7.9286 }, { "name": "Paredes", "district": "Porto", "slug": "paredes", "lat": 41.1876, "lng": -8.3908 }, { "name": "Paredes de Coura", "district": "Viana do Castelo", "slug": "paredes-de-coura", "lat": 41.8957, "lng": -8.5541 }, { "name": "Pedr\xF3g\xE3o Grande", "district": "Leiria", "slug": "pedrogao-grande", "lat": 39.9563, "lng": -8.1773 }, { "name": "Penacova", "district": "Coimbra", "slug": "penacova", "lat": 40.2991, "lng": -8.2712 }, { "name": "Penafiel", "district": "Porto", "slug": "penafiel", "lat": 41.1788, "lng": -8.2798 }, { "name": "Penalva do Castelo", "district": "Viseu", "slug": "penalva-do-castelo", "lat": 40.6556, "lng": -7.674 }, { "name": "Penamacor", "district": "Castelo Branco", "slug": "penamacor", "lat": 40.1633, "lng": -7.1685 }, { "name": "Penedono", "district": "Viseu", "slug": "penedono", "lat": 41.0277, "lng": -7.3627 }, { "name": "Penela", "district": "Coimbra", "slug": "penela", "lat": 40.005, "lng": -8.3762 }, { "name": "Peniche", "district": "Leiria", "slug": "peniche", "lat": 39.3453, "lng": -9.3512 }, { "name": "Peso da R\xE9gua", "district": "Vila Real", "slug": "peso-da-regua", "lat": 41.1921, "lng": -7.7751 }, { "name": "Pinhel", "district": "Guarda", "slug": "pinhel", "lat": 40.7501, "lng": -7.1128 }, { "name": "Pombal", "district": "Leiria", "slug": "pombal", "lat": 39.906, "lng": -8.6343 }, { "name": "Ponta Delgada", "district": "", "slug": "ponta-delgada", "lat": 37.8276, "lng": -25.7177 }, { "name": "Ponta do Sol", "district": "", "slug": "ponta-do-sol", "lat": 32.7047, "lng": -17.1048 }, { "name": "Ponte da Barca", "district": "Viana do Castelo", "slug": "ponte-da-barca", "lat": 41.8035, "lng": -8.334 }, { "name": "Ponte de Lima", "district": "Viana do Castelo", "slug": "ponte-de-lima", "lat": 41.7437, "lng": -8.5926 }, { "name": "Ponte de Sor", "district": "Portalegre", "slug": "ponte-de-sor", "lat": 39.2071, "lng": -8.0882 }, { "name": "Portalegre", "district": "Portalegre", "slug": "portalegre", "lat": 39.2788, "lng": -7.437 }, { "name": "Portel", "district": "\xC9vora", "slug": "portel", "lat": 38.3198, "lng": -7.7199 }, { "name": "Portim\xE3o", "district": "Faro", "slug": "portimao", "lat": 37.1992, "lng": -8.59 }, { "name": "Porto", "district": "Porto", "slug": "porto", "lat": 41.1635, "lng": -8.6637 }, { "name": "Porto de M\xF3s", "district": "Leiria", "slug": "porto-de-mos", "lat": 39.5634, "lng": -8.8086 }, { "name": "Porto Moniz", "district": "", "slug": "porto-moniz", "lat": 32.831, "lng": -17.1535 }, { "name": "Porto Santo", "district": "", "slug": "porto-santo", "lat": 33.0688, "lng": -16.3523 }, { "name": "P\xF3voa de Lanhoso", "district": "Braga", "slug": "povoa-de-lanhoso", "lat": 41.584, "lng": -8.2338 }, { "name": "P\xF3voa de Varzim", "district": "Porto", "slug": "povoa-de-varzim", "lat": 41.4112, "lng": -8.6912 }, { "name": "Povoa\xE7\xE3o", "district": "", "slug": "povoacao", "lat": 37.7669, "lng": -25.3062 }, { "name": "Praia da Vit\xF3ria", "district": "", "slug": "praia-da-vitoria", "lat": 38.758, "lng": -27.1577 }, { "name": "Proen\xE7a-a-nova", "district": "Castelo Branco", "slug": "proenca-a-nova", "lat": 39.7191, "lng": -7.8443 }, { "name": "Redondo", "district": "\xC9vora", "slug": "redondo", "lat": 38.6229, "lng": -7.6083 }, { "name": "Reguengos de Monsaraz", "district": "\xC9vora", "slug": "reguengos-de-monsaraz", "lat": 38.4133, "lng": -7.4431 }, { "name": "Resende", "district": "Viseu", "slug": "resende", "lat": 41.0924, "lng": -7.9159 }, { "name": "Ribeira Brava", "district": "", "slug": "ribeira-brava", "lat": 32.6892, "lng": -17.0413 }, { "name": "Ribeira de Pena", "district": "Vila Real", "slug": "ribeira-de-pena", "lat": 41.5223, "lng": -7.7833 }, { "name": "Ribeira Grande", "district": "", "slug": "ribeira-grande", "lat": 37.8141, "lng": -25.4327 }, { "name": "Rio Maior", "district": "Santar\xE9m", "slug": "rio-maior", "lat": 39.3233, "lng": -8.8926 }, { "name": "Sabrosa", "district": "Vila Real", "slug": "sabrosa", "lat": 41.2561, "lng": -7.6113 }, { "name": "Sabugal", "district": "Guarda", "slug": "sabugal", "lat": 40.3528, "lng": -7.117 }, { "name": "Salvaterra de Magos", "district": "Santar\xE9m", "slug": "salvaterra-de-magos", "lat": 39.0571, "lng": -8.6631 }, { "name": "Santa Comba D\xE3o", "district": "Viseu", "slug": "santa-comba-dao", "lat": 40.4107, "lng": -8.107 }, { "name": "Santa Cruz", "district": "", "slug": "santa-cruz", "lat": 32.6196, "lng": -16.7315 }, { "name": "Santa Cruz da Graciosa", "district": "", "slug": "santa-cruz-da-graciosa", "lat": 39.0542, "lng": -28.0055 }, { "name": "Santa Cruz Das Flores", "district": "", "slug": "santa-cruz-das-flores", "lat": 39.4784, "lng": -31.1744 }, { "name": "Santa Maria da Feira", "district": "Aveiro", "slug": "santa-maria-da-feira", "lat": 40.9628, "lng": -8.4877 }, { "name": "Santa Marta de Penagui\xE3o", "district": "Vila Real", "slug": "santa-marta-de-penaguiao", "lat": 41.2334, "lng": -7.8102 }, { "name": "Santana", "district": "", "slug": "santana", "lat": 32.7936, "lng": -16.8855 }, { "name": "Santar\xE9m", "district": "Santar\xE9m", "slug": "santarem", "lat": 39.3377, "lng": -8.7498 }, { "name": "Santiago do Cac\xE9m", "district": "Set\xFAbal", "slug": "santiago-do-cacem", "lat": 37.9649, "lng": -8.5774 }, { "name": "Santo Tirso", "district": "Porto", "slug": "santo-tirso", "lat": 41.349, "lng": -8.4189 }, { "name": "S\xE3o Br\xE1s de Alportel", "district": "Faro", "slug": "sao-bras-de-alportel", "lat": 37.2025, "lng": -7.8827 }, { "name": "S\xE3o Jo\xE3o da Madeira", "district": "Aveiro", "slug": "sao-joao-da-madeira", "lat": 40.8921, "lng": -8.491 }, { "name": "S\xE3o Jo\xE3o da Pesqueira", "district": "Viseu", "slug": "sao-joao-da-pesqueira", "lat": 41.1005, "lng": -7.4445 }, { "name": "S\xE3o Pedro do Sul", "district": "Viseu", "slug": "sao-pedro-do-sul", "lat": 40.8366, "lng": -8.0642 }, { "name": "S\xE3o Roque do Pico", "district": "", "slug": "sao-roque-do-pico", "lat": 38.5073, "lng": -28.2836 }, { "name": "S\xE3o Vicente", "district": "", "slug": "sao-vicente", "lat": 32.8109, "lng": -17.0068 }, { "name": "Sardoal", "district": "Santar\xE9m", "slug": "sardoal", "lat": 39.5587, "lng": -8.1352 }, { "name": "S\xE1t\xE3o", "district": "Viseu", "slug": "satao", "lat": 40.7749, "lng": -7.6929 }, { "name": "Seia", "district": "Guarda", "slug": "seia", "lat": 40.3874, "lng": -7.7329 }, { "name": "Seixal", "district": "Set\xFAbal", "slug": "seixal", "lat": 38.6118, "lng": -9.1306 }, { "name": "Sernancelhe", "district": "Viseu", "slug": "sernancelhe", "lat": 40.8928, "lng": -7.5063 }, { "name": "Serpa", "district": "Beja", "slug": "serpa", "lat": 37.9034, "lng": -7.5043 }, { "name": "Sert\xE3", "district": "Castelo Branco", "slug": "serta", "lat": 39.8028, "lng": -8.1003 }, { "name": "Sesimbra", "district": "Set\xFAbal", "slug": "sesimbra", "lat": 38.4563, "lng": -9.1279 }, { "name": "Set\xFAbal", "district": "Set\xFAbal", "slug": "setubal", "lat": 38.5143, "lng": -8.9559 }, { "name": "Sever do Vouga", "district": "Aveiro", "slug": "sever-do-vouga", "lat": 40.7376, "lng": -8.3645 }, { "name": "Silves", "district": "Faro", "slug": "silves", "lat": 37.2697, "lng": -8.3417 }, { "name": "Sines", "district": "Set\xFAbal", "slug": "sines", "lat": 37.9329, "lng": -8.8365 }, { "name": "Sintra", "district": "Lisboa", "slug": "sintra", "lat": 38.8368, "lng": -9.3545 }, { "name": "Sobral de Monte Agra\xE7o", "district": "Lisboa", "slug": "sobral-de-monte-agraco", "lat": 38.9874, "lng": -9.1679 }, { "name": "Soure", "district": "Coimbra", "slug": "soure", "lat": 40.0851, "lng": -8.6281 }, { "name": "Sousel", "district": "Portalegre", "slug": "sousel", "lat": 38.9868, "lng": -7.7375 }, { "name": "T\xE1bua", "district": "Coimbra", "slug": "tabua", "lat": 40.3294, "lng": -8.0111 }, { "name": "Tabua\xE7o", "district": "Viseu", "slug": "tabuaco", "lat": 41.1, "lng": -7.5521 }, { "name": "Tarouca", "district": "Viseu", "slug": "tarouca", "lat": 41.032, "lng": -7.7544 }, { "name": "Tavira", "district": "Faro", "slug": "tavira", "lat": 37.251, "lng": -7.7581 }, { "name": "Terras de Bouro", "district": "Braga", "slug": "terras-de-bouro", "lat": 41.7388, "lng": -8.1902 }, { "name": "Tomar", "district": "Santar\xE9m", "slug": "tomar", "lat": 39.6253, "lng": -8.389 }, { "name": "Tondela", "district": "Viseu", "slug": "tondela", "lat": 40.5261, "lng": -8.1557 }, { "name": "Torre de Moncorvo", "district": "Bragan\xE7a", "slug": "torre-de-moncorvo", "lat": 41.1819, "lng": -7.0251 }, { "name": "Torres Novas", "district": "Santar\xE9m", "slug": "torres-novas", "lat": 39.4969, "lng": -8.5482 }, { "name": "Torres Vedras", "district": "Lisboa", "slug": "torres-vedras", "lat": 39.0925, "lng": -9.2866 }, { "name": "Trancoso", "district": "Guarda", "slug": "trancoso", "lat": 40.8085, "lng": -7.3238 }, { "name": "Trofa", "district": "Porto", "slug": "trofa", "lat": 41.3029, "lng": -8.5657 }, { "name": "Vagos", "district": "Aveiro", "slug": "vagos", "lat": 40.5003, "lng": -8.6699 }, { "name": "Vale de Cambra", "district": "Aveiro", "slug": "vale-de-cambra", "lat": 40.8423, "lng": -8.3631 }, { "name": "Valen\xE7a", "district": "Viana do Castelo", "slug": "valenca", "lat": 41.9991, "lng": -8.6093 }, { "name": "Valongo", "district": "Porto", "slug": "valongo", "lat": 41.2143, "lng": -8.4881 }, { "name": "Valpa\xE7os", "district": "Vila Real", "slug": "valpacos", "lat": 41.6093, "lng": -7.3111 }, { "name": "Velas", "district": "", "slug": "velas", "lat": 38.6772, "lng": -28.1541 }, { "name": "Vendas Novas", "district": "\xC9vora", "slug": "vendas-novas", "lat": 38.6585, "lng": -8.505 }, { "name": "Viana do Alentejo", "district": "\xC9vora", "slug": "viana-do-alentejo", "lat": 38.3807, "lng": -8.0633 }, { "name": "Viana do Castelo", "district": "Viana do Castelo", "slug": "viana-do-castelo", "lat": 41.7142, "lng": -8.7834 }, { "name": "Vidigueira", "district": "Beja", "slug": "vidigueira", "lat": 38.1652, "lng": -7.7376 }, { "name": "Vieira do Minho", "district": "Braga", "slug": "vieira-do-minho", "lat": 41.6218, "lng": -8.1174 }, { "name": "Vila de Rei", "district": "Castelo Branco", "slug": "vila-de-rei", "lat": 39.68, "lng": -8.1432 }, { "name": "Vila do Bispo", "district": "Faro", "slug": "vila-do-bispo", "lat": 37.0694, "lng": -8.9099 }, { "name": "Vila do Conde", "district": "Porto", "slug": "vila-do-conde", "lat": 41.3365, "lng": -8.7038 }, { "name": "Vila do Porto", "district": "", "slug": "vila-do-porto", "lat": 36.9722, "lng": -25.104 }, { "name": "Vila Flor", "district": "Bragan\xE7a", "slug": "vila-flor", "lat": 41.3043, "lng": -7.1606 }, { "name": "Vila Franca de Xira", "district": "Lisboa", "slug": "vila-franca-de-xira", "lat": 38.9595, "lng": -9.0256 }, { "name": "Vila Franca do Campo", "district": "", "slug": "vila-franca-do-campo", "lat": 37.7476, "lng": -25.4173 }, { "name": "Vila Nova da Barquinha", "district": "Santar\xE9m", "slug": "vila-nova-da-barquinha", "lat": 39.4894, "lng": -8.415 }, { "name": "Vila Nova de Cerveira", "district": "Viana do Castelo", "slug": "vila-nova-de-cerveira", "lat": 41.8892, "lng": -8.7112 }, { "name": "Vila Nova de Famalic\xE3o", "district": "Braga", "slug": "vila-nova-de-famalicao", "lat": 41.3976, "lng": -8.5119 }, { "name": "Vila Nova de Foz C\xF4a", "district": "Guarda", "slug": "vila-nova-de-foz-coa", "lat": 41.0501, "lng": -7.2186 }, { "name": "Vila Nova de Gaia", "district": "Porto", "slug": "vila-nova-de-gaia", "lat": 41.0556, "lng": -8.5822 }, { "name": "Vila Nova de Paiva", "district": "Viseu", "slug": "vila-nova-de-paiva", "lat": 40.8655, "lng": -7.7735 }, { "name": "Vila Nova de Poiares", "district": "Coimbra", "slug": "vila-nova-de-poiares", "lat": 40.2174, "lng": -8.2473 }, { "name": "Vila Pouca de Aguiar", "district": "Vila Real", "slug": "vila-pouca-de-aguiar", "lat": 41.5279, "lng": -7.636 }, { "name": "Vila Real", "district": "Vila Real", "slug": "vila-real", "lat": 41.251, "lng": -7.7294 }, { "name": "Vila Real de Santo Ant\xF3nio", "district": "Faro", "slug": "vila-real-de-santo-antonio", "lat": 37.194, "lng": -7.5147 }, { "name": "Vila Velha de R\xF3d\xE3o", "district": "Castelo Branco", "slug": "vila-velha-de-rodao", "lat": 39.6967, "lng": -7.6925 }, { "name": "Vila Verde", "district": "Braga", "slug": "vila-verde", "lat": 41.6933, "lng": -8.4207 }, { "name": "Vila Vi\xE7osa", "district": "\xC9vora", "slug": "vila-vicosa", "lat": 38.7795, "lng": -7.3251 }, { "name": "Vimioso", "district": "Bragan\xE7a", "slug": "vimioso", "lat": 41.5429, "lng": -6.5446 }, { "name": "Vinhais", "district": "Bragan\xE7a", "slug": "vinhais", "lat": 41.7968, "lng": -7.0315 }, { "name": "Viseu", "district": "Viseu", "slug": "viseu", "lat": 40.6966, "lng": -7.8805 }, { "name": "Vizela", "district": "Braga", "slug": "vizela", "lat": 41.3783, "lng": -8.287 }, { "name": "Vouzela", "district": "Viseu", "slug": "vouzela", "lat": 40.6769, "lng": -8.1539 }];

// server/entitySearch.ts
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function findNearbyMunicipalities(lat, lng, limit = 4) {
  return MUNICIPALITIES.map((m) => ({
    ...m,
    distanceKm: Math.round(haversineKm(lat, lng, m.lat, m.lng) * 10) / 10
  })).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}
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
      "500051070",
      // Município de Lisboa
      "506901173",
      // Município de Braga
      "506415082",
      // Município de Coimbra
      "504828576",
      // Município de Évora
      "508481287",
      // ULS Santa Maria
      "501617582",
      // Universidade de Coimbra
      "503933813",
      // Infraestruturas de Portugal
      "501294104"
      // Município de Setúbal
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
var MAX_START_PAGE = 1e3;
var LIST_CDN_CACHE_CONTROL = "public, max-age=0, s-maxage=1800, stale-while-revalidate=21600";
var LIST_CACHE_TTL_MS = 30 * 60 * 1e3;
var SEARCH_CACHE_TTL_MS = 30 * 60 * 1e3;
var DETAIL_CACHE_TTL_MS = 60 * 60 * 1e3;
var NIF_CACHE_TTL_MS = 24 * 60 * 60 * 1e3;
var listCache = /* @__PURE__ */ new Map();
var searchCache = /* @__PURE__ */ new Map();
var detailCache = /* @__PURE__ */ new Map();
var nifProfileCache = /* @__PURE__ */ new Map();
var nearbyCache = /* @__PURE__ */ new Map();
var NEARBY_CACHE_TTL_MS = 6 * 60 * 60 * 1e3;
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
  app2.get("/api/openapi.json", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.json({
      openapi: "3.1.0",
      info: {
        title: "Observat\xF3rio de Contratos P\xFAblicos \u2014 API",
        version: "2.0.0",
        description: "API p\xFAblica de leitura para pesquisar entidades p\xFAblicas portuguesas (por nome aproximado/fuzzy, NIF ou localiza\xE7\xE3o) e consultar contratos p\xFAblicos do Portal BASE (base.gov.pt) via API Aberta.",
        license: { name: "MIT", url: "https://opensource.org/licenses/MIT" }
      },
      servers: [
        { url: "https://observatorio-contratos-publicos.vercel.app", description: "Produ\xE7\xE3o (Vercel)" }
      ],
      paths: {
        "/api/health": {
          get: {
            summary: "Estado operacional e metadados da API Aberta",
            responses: { "200": { description: "OK" } }
          }
        },
        "/api/entities/featured": {
          get: {
            summary: "Lista de entidades p\xFAblicas de refer\xEAncia em Portugal",
            responses: { "200": { description: "Lista de entidades sugeridas" } }
          }
        },
        "/api/entities/search": {
          get: {
            summary: "Pesquisa inteligente (fuzzy) de entidades por nome ou NIF",
            parameters: [
              { name: "q", in: "query", required: true, schema: { type: "string" }, description: "Nome aproximado, sigla (ex: CM Lisboa, ULS Coimbra) ou NIF (9 d\xEDgitos)." },
              { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 20, default: 12 } }
            ],
            responses: { "200": { description: "Lista ordenada de entidades correspondentes" } }
          }
        },
        "/api/entities/nearby": {
          get: {
            summary: "Entidades p\xFAblicas da regi\xE3o mais pr\xF3xima das coordenadas fornecidas",
            parameters: [
              { name: "lat", in: "query", required: true, schema: { type: "number" } },
              { name: "lng", in: "query", required: true, schema: { type: "number" } }
            ],
            responses: { "200": { description: "Munic\xEDpio/distrito mais pr\xF3ximo e entidades p\xFAblicas regionais" } }
          }
        },
        "/api/entity/{nif}": {
          get: {
            summary: "Perfil b\xE1sico de uma entidade p\xFAblica por NIF",
            parameters: [
              { name: "nif", in: "path", required: true, schema: { type: "string", pattern: "^\\d{9}$" } }
            ],
            responses: { "200": { description: "Perfil da entidade" } }
          }
        },
        "/api/base-gov": {
          get: {
            summary: "Contratos p\xFAblicos de uma entidade (NIF) num determinado ano",
            parameters: [
              { name: "nif", in: "query", required: true, schema: { type: "string", pattern: "^\\d{9}$" } },
              { name: "year", in: "query", required: false, schema: { type: "string", example: "2026" } },
              { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1, default: 1 }, description: "P\xE1gina inicial do bloco (100 contratos por p\xE1gina). Use o valor de nextPage da resposta anterior para continuar." },
              { name: "maxPages", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 8, default: 5 }, description: "N\xFAmero de p\xE1ginas devolvidas por bloco." }
            ],
            responses: { "200": { description: "Bloco de contratos e metadados de pagina\xE7\xE3o (totalRemote, totalPages, nextPage). nextPage \xE9 null quando o ano est\xE1 completo." } }
          }
        },
        "/api/base-gov/contract/{id}": {
          get: {
            summary: "Detalhe oficial completo de um contrato no Portal BASE",
            parameters: [
              { name: "id", in: "path", required: true, schema: { type: "string", pattern: "^\\d+$" } }
            ],
            responses: { "200": { description: "Detalhe do contrato (CPVs, pre\xE7o base, concorrentes, prazo, fundamenta\xE7\xE3o)" } }
          }
        }
      }
    });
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
  app2.get("/api/entities/nearby", async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: "Coordenadas inv\xE1lidas." });
      return;
    }
    const nearbyMuns = findNearbyMunicipalities(lat, lng, 4);
    const closest = nearbyMuns[0];
    if (!closest || closest.distanceKm > 150) {
      res.json({
        outsidePortugal: true,
        region: null,
        results: []
      });
      return;
    }
    const cacheKey = `${closest.slug}`;
    const cached = nearbyCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }
    const searchTerms = [closest.name];
    if (closest.district && normText(closest.district) !== normText(closest.name) && closest.distanceKm <= 100) {
      searchTerms.push(closest.district);
    }
    const discovered = /* @__PURE__ */ new Map();
    const closestNorm = normText(closest.name);
    const districtNorm = normText(closest.district);
    for (const ent of entityRegistry.getAll()) {
      const eNorm = normText(ent.name);
      const dNorm = normText(ent.district || "");
      if (eNorm.includes(closestNorm) || districtNorm && dNorm === districtNorm) {
        discovered.set(ent.nif, {
          nif: ent.nif,
          variants: [...ent.variants],
          count: ent.hits,
          isClosestMun: eNorm.includes(closestNorm)
        });
      }
    }
    for (const term of searchTerms.slice(0, 2)) {
      if (rateLimitState.remaining <= 3 && Date.now() < rateLimitState.resetAt) break;
      try {
        const url = `${API_ABERTA_BASE}/contracts/search?q=${encodeURIComponent(term)}&limit=100`;
        const payload = await fetchJson(url, 1e4);
        const items = Array.isArray(payload?.data) ? payload.data : [];
        for (const item of items) {
          const parsed = splitEntityString(item?.contractingEntity);
          if (!parsed) continue;
          const isLocal = normText(parsed.name).includes(closestNorm);
          const isDistrict = districtNorm && normText(parsed.name).includes(districtNorm);
          if (!isLocal && !isDistrict) continue;
          const ex = discovered.get(parsed.nif);
          if (ex) {
            if (!ex.variants.includes(parsed.name)) ex.variants.push(parsed.name);
            ex.count += 1;
            if (isLocal) ex.isClosestMun = true;
          } else {
            discovered.set(parsed.nif, {
              nif: parsed.nif,
              variants: [parsed.name],
              count: 1,
              isClosestMun: isLocal
            });
          }
          entityRegistry.record(parsed.nif, parsed.name, 1, closest.district);
        }
      } catch {
      }
    }
    const results = [...discovered.values()].map((entry) => {
      const displayName = pickBestDisplayName(entry.variants);
      const category = inferEntityCategory(displayName);
      const catBonus = category === "Munic\xEDpio" ? 25 : category === "Sa\xFAde" ? 18 : category === "Educa\xE7\xE3o" ? 15 : category === "Freguesia" ? 10 : 5;
      const score = (entry.isClosestMun ? 40 : 15) + catBonus + Math.min(20, entry.count);
      return {
        nif: entry.nif,
        name: displayName,
        category,
        district: closest.district,
        matchScore: Math.min(99, score),
        matchType: "upstream",
        matchReason: entry.isClosestMun ? `Em ${closest.name}` : `Regi\xE3o de ${closest.district}`,
        sampleContracts: entry.count
      };
    }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 12);
    const responsePayload = {
      outsidePortugal: false,
      region: {
        municipality: closest.name,
        district: closest.district,
        distanceKm: closest.distanceKm,
        nearbyMunicipalities: nearbyMuns.map((m) => ({
          name: m.name,
          district: m.district,
          distanceKm: m.distanceKm
        }))
      },
      results
    };
    if (results.length > 0) {
      nearbyCache.set(cacheKey, {
        expiresAt: Date.now() + NEARBY_CACHE_TTL_MS,
        data: responsePayload
      });
    }
    res.json(responsePayload);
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
    const startPageParam = Number(req.query.page ?? 1);
    const startPage = Math.min(
      Math.max(Number.isFinite(startPageParam) ? Math.floor(startPageParam) : 1, 1),
      MAX_START_PAGE
    );
    if (!nif || !/^\d{9}$/.test(nif)) {
      res.status(400).json({ error: "NIF inv\xE1lido (deve ter exatamente 9 d\xEDgitos)." });
      return;
    }
    if (yearParam && !/^\d{4}$/.test(yearParam)) {
      res.status(400).json({ error: "Ano inv\xE1lido (deve ter 4 d\xEDgitos, ex: 2026)." });
      return;
    }
    const sendChunk = (chunk, cacheState) => {
      const entityMeta = entityRegistry.getByNif(nif);
      res.setHeader("Cache-Control", LIST_CDN_CACHE_CONTROL);
      res.setHeader("X-Data-Cache", cacheState);
      res.setHeader("X-Data-Source", "apiaberta.pt");
      res.setHeader("X-Total-Count", String(chunk.totalRemote));
      res.setHeader("X-Returned-Count", String(chunk.contracts.length));
      if (req.query.format === "array") {
        res.json(chunk.contracts);
        return;
      }
      res.json({
        entity: {
          nif,
          name: entityMeta?.name || chunk.entityName || `Entidade NIF ${nif}`,
          category: entityMeta?.category || inferEntityCategory(chunk.entityName || ""),
          district: entityMeta?.district || null
        },
        year: yearParam ? Number(yearParam) : null,
        totalRemote: chunk.totalRemote,
        returnedCount: chunk.contracts.length,
        page: startPage,
        totalPages: chunk.totalPages,
        nextPage: chunk.nextPage,
        isTruncated: chunk.nextPage !== null,
        maxContracts: maxPages * PAGE_LIMIT,
        cached: cacheState === "HIT",
        contracts: chunk.contracts
      });
    };
    const cacheKey = `${nif}|${yearParam || "all"}|${startPage}|${maxPages}`;
    const cached = listCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      sendChunk(cached.data, "HIT");
      return;
    }
    try {
      const fetchPage = (page) => {
        const params = new URLSearchParams({
          nif,
          limit: String(PAGE_LIMIT),
          page: String(page)
        });
        if (yearParam) params.set("year", yearParam);
        return fetchJson(`${API_ABERTA_BASE}/contracts?${params.toString()}`);
      };
      const firstPayload = await fetchPage(startPage);
      const totalRemote = Number(firstPayload?.total ?? 0);
      const totalPages = Math.max(Number(firstPayload?.pages ?? 1), 1);
      const lastPage = Math.min(startPage + maxPages - 1, totalPages);
      const restPages = [];
      for (let page = startPage + 1; page <= lastPage; page++) restPages.push(page);
      const restPayloads = await Promise.all(restPages.map((page) => fetchPage(page)));
      const allContracts = /* @__PURE__ */ new Map();
      const entityNameVariants = [];
      for (const payload of [firstPayload, ...restPayloads]) {
        const items = Array.isArray(payload?.data) ? payload.data : [];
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
      const contracts = Array.from(allContracts.values());
      const entityName = entityNameVariants.length > 0 ? pickBestDisplayName(entityNameVariants) : null;
      if (entityName) {
        entityRegistry.record(nif, entityName, contracts.length);
      }
      const chunk = {
        contracts,
        totalRemote,
        totalPages,
        nextPage: lastPage < totalPages ? lastPage + 1 : null,
        entityName
      };
      listCache.set(cacheKey, { expiresAt: Date.now() + LIST_CACHE_TTL_MS, data: chunk });
      sendChunk(chunk, "MISS");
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
