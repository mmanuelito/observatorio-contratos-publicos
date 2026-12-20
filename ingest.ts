// ingest.ts  → corre com:  npx tsx ingest.ts <ficheiro.csv>
import fs from "node:fs";
import { parse } from "csv-parse";
import mysql from "mysql2/promise";

const DB = {
  host: "localhost",
  user: "root",
  password: "",        // XAMPP por defeito não tem password
  port: 3306,
  multipleStatements: true,
};

// Variações de nomes de colunas nos CSV do dados.gov.pt e exportações do Portal Base
const COLS = {
  id:        ["idcontrato", "id", "Contrato"],
  objeto:    ["objectoContrato", "objeto", "objecto", "Objeto do contrato", "Objeto do Contrato"],
  procedimento: ["tipoprocedimento", "tipo_procedimento", "Tipo de procedimento", "Tipo de Procedimento"],
  tipoContrato: ["tipoContrato", "tipo_contrato", "Tipo de contrato", "Tipo(s) de Contrato"],
  cpv:       ["cpv", "cpvCode", "Código CPV", "CPV"],
  cpvDesignacao: ["cpvDesignacao", "cpv_designacao", "Designação CPV", "CPV Designação"],
  cpvValor:  ["cpvValor", "cpv_valor", "CPV Valor"],
  adjudicante:   ["adjudicante", "Entidade Adjudicante", "Entidade(s) Adjudicante(s)"],
  nifAdjudicante:["nifAdjudicante", "NIF Adjudicante", "nif_adjudicante"],
  adjudicataria: ["adjudicatario", "adjudicatarios", "Entidade Adjudicatária", "Entidade(s) Adjudicatária(s)"],
  nifAdjudicataria:["nifAdjudicatario", "NIF Adjudicatário", "nif_adjudicataria"],
  precoContratual: ["precoContratual", "precoBase", "valor", "Preço contratual", "Preço Contratual"],
  dataPublicacao: ["dataPublicacao", "dataPublicacaoContrato", "Data de publicação", "Data de Publicação"],
  dataCelebracao: ["dataCelebracao", "dataCelebracaoContrato", "Data de celebração", "Data de Celebração do Contrato"],
  prazoExecucao: ["prazoExecucao", "prazo_execucao", "Prazo de execução", "Prazo de Execução"],
  localExecucao: ["localExecucao", "local_execucao", "Local de execução", "Local de Execução"],
  fundamentacao: ["fundamentacao", "fundamentacaoContrato", "Fundamentação"],
  causaExtincao: ["causaExtincao", "causa_extincao", "Causa de extinção", "Causa de Extinção do Contrato"],
  dataFecho: ["dataFecho", "data_fecho", "Data de fecho", "Data de Fecho do Contrato"],
  precoEfetivo: ["precoEfetivo", "precoEfectivo", "Preço total efetivo", "Preço Total Efetivo"],
  estado: ["estado", "status", "Estado"]
};

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function pick(row: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (row[k] != null && row[k] !== "") return row[k];
    
    // Find matching keys ignoring case and accents
    const targetNorm = norm(k);
    const match = Object.keys(row).find(x => norm(x) === targetNorm || norm(x).includes(targetNorm) || targetNorm.includes(norm(x)));
    if (match && row[match] != null && row[match] !== "") return row[match];
  }
  return "";
}

// "1.234,56 €" / "1234.56" -> número
function toNum(v: string): number {
  if (!v) return 0;
  let s = v.replace(/[€\s]/g, "");
  if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "").replace(",", ".");
  else if (s.includes(",")) s = s.replace(",", ".");
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

// só dígitos do NIF
const cleanNif = (v: string) => (v || "").replace(/\D/g, "").slice(0, 9);

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Uso: npx tsx ingest.ts <ficheiro.csv>");
    process.exit(1);
  }

  if (!fs.existsSync(file)) {
    console.error(`Erro: Ficheiro não encontrado: ${file}`);
    process.exit(1);
  }

  console.log(`Ligar ao MySQL na porta ${DB.port}...`);
  const conn = await mysql.createConnection(DB);
  await conn.query(`CREATE DATABASE IF NOT EXISTS base_gov CHARACTER SET utf8mb4;`);
  await conn.query(`USE base_gov;`);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS contratos (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      id_origem VARCHAR(64),
      objeto TEXT,
      procedimento VARCHAR(255),
      tipo_contrato VARCHAR(255),
      cpv VARCHAR(64),
      cpv_designacao VARCHAR(255),
      cpv_valor DECIMAL(15,2),
      adjudicante VARCHAR(500),
      nif_adjudicante VARCHAR(9),
      adjudicataria VARCHAR(500),
      nif_adjudicataria VARCHAR(9),
      preco_contratual DECIMAL(15,2),
      data_publicacao VARCHAR(32),
      data_celebracao VARCHAR(32),
      prazo_execucao VARCHAR(255),
      local_execucao VARCHAR(255),
      fundamentacao TEXT,
      causa_extincao VARCHAR(255),
      data_fecho VARCHAR(32),
      preco_efetivo DECIMAL(15,2),
      estado VARCHAR(255),
      INDEX idx_nif (nif_adjudicante)
    ) CHARACTER SET utf8mb4;
  `);

  console.log(`A ler e processar o ficheiro: ${file}...`);
  
  const parser = fs.createReadStream(file).pipe(
    parse({
      columns: true,
      delimiter: [";", ","],
      relax_quotes: true,
      skip_empty_lines: true,
      trim: true,
      bom: true
    })
  );

  const insert = `INSERT INTO contratos
    (id_origem, objeto, procedimento, tipo_contrato, cpv, cpv_designacao, cpv_valor, adjudicante, nif_adjudicante, adjudicataria, nif_adjudicataria, preco_contratual, data_publicacao, data_celebracao, prazo_execucao, local_execucao, fundamentacao, causa_extincao, data_fecho, preco_efetivo, estado)
    VALUES ?`;

  let batch: any[][] = [];
  let total = 0;

  const flush = async () => {
    if (!batch.length) return;
    try {
      await conn.query(insert, [batch]);
      total += batch.length;
      process.stdout.write(`\rInseridos: ${total}`);
    } catch (err) {
      console.error("\nErro ao inserir lote no MySQL:", err);
      throw err;
    }
    batch = [];
  };

  for await (const row of parser) {
    batch.push([
      pick(row, COLS.id),
      pick(row, COLS.objeto),
      pick(row, COLS.procedimento),
      pick(row, COLS.tipoContrato),
      pick(row, COLS.cpv),
      pick(row, COLS.cpvDesignacao),
      toNum(pick(row, COLS.cpvValor)),
      pick(row, COLS.adjudicante),
      cleanNif(pick(row, COLS.nifAdjudicante)),
      pick(row, COLS.adjudicataria),
      cleanNif(pick(row, COLS.nifAdjudicataria)),
      toNum(pick(row, COLS.precoContratual)),
      pick(row, COLS.dataPublicacao),
      pick(row, COLS.dataCelebracao),
      pick(row, COLS.prazoExecucao),
      pick(row, COLS.localExecucao),
      pick(row, COLS.fundamentacao),
      pick(row, COLS.causaExtincao),
      pick(row, COLS.dataFecho),
      toNum(pick(row, COLS.precoEfetivo)),
      pick(row, COLS.estado) || "Ativo",
    ]);
    if (batch.length >= 1000) await flush();
  }
  await flush();

  console.log(`\n✅ Concluído. ${total} contratos carregados com sucesso.`);
  await conn.end();
}

main().catch(e => {
  console.error("\n❌ Erro durante a importação:", e);
  process.exit(1);
});
