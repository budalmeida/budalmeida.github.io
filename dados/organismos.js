/* Catálogo de organismos e materiais biológicos para a seleção e o sorteio.
   nivel: organismo, célula, tecido ou órgão — o material que entra no procedimento.
   grupo (microrganismos): bacteria, fungo ou levedura — decide a composição da biomassa na
   Checagem do meio e na batelada (no lugar do antigo campo "Produto").
   procedimentos: ids de BioInsight.PROCEDIMENTOS em que o material é usado.
   Não traz parâmetros numéricos: os valores de partida com fonte ficam em
   BioInsight.ESPECIES (dados/bateladas.js). */

var BioInsight = window.BioInsight || {};

BioInsight.REINOS = { planta: "Plantas", micro: "Microrganismos", animal: "Animais e células animais" };

BioInsight.ORGANISMOS = [
  // plantas
  { nome: "Solanum tuberosum (batata) — segmento nodal", reino: "planta", nivel: "tecido", procedimentos: ["desinfestacao", "micropropagacao", "acidos"] },
  { nome: "Musa spp. (bananeira) — ápice caulinar", reino: "planta", nivel: "tecido", procedimentos: ["desinfestacao", "micropropagacao"] },
  { nome: "Saccharum officinarum (cana-de-açúcar) — meristema", reino: "planta", nivel: "tecido", procedimentos: ["desinfestacao", "micropropagacao", "acidos", "qpcr"] },
  { nome: "Eucalyptus grandis — segmento nodal", reino: "planta", nivel: "tecido", procedimentos: ["desinfestacao", "micropropagacao"] },
  { nome: "Fragaria × ananassa (morango) — meristema", reino: "planta", nivel: "tecido", procedimentos: ["desinfestacao", "micropropagacao"] },
  { nome: "Nicotiana tabacum (tabaco) — disco foliar", reino: "planta", nivel: "órgão", procedimentos: ["micropropagacao", "acidos", "qpcr"] },
  { nome: "Glycine max (soja) — semente", reino: "planta", nivel: "órgão", procedimentos: ["germinacao", "acidos", "qpcr"] },
  { nome: "Zea mays (milho) — semente", reino: "planta", nivel: "órgão", procedimentos: ["germinacao", "acidos"] },
  { nome: "Phaseolus vulgaris (feijão) — semente", reino: "planta", nivel: "órgão", procedimentos: ["germinacao"] },
  { nome: "Coffea arabica (café) — folha", reino: "planta", nivel: "órgão", procedimentos: ["acidos", "qpcr"] },
  // microrganismos
  { nome: "Saccharomyces cerevisiae", reino: "micro", grupo: "levedura", nivel: "organismo", procedimentos: ["etanol", "crescimento", "ufc", "batelada", "meio", "viabilidade"] },
  { nome: "Escherichia coli", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["crescimento", "cim", "acidos", "qpcr", "ufc", "bradford"] },
  { nome: "Staphylococcus aureus ATCC 29213 (cepa de controle)", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["cim"] },
  { nome: "Pseudomonas aeruginosa ATCC 27853 (cepa de controle)", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["cim"] },
  { nome: "Xanthomonas campestris", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["cim", "qpcr", "crescimento"] },
  { nome: "Azospirillum brasilense", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["ufc", "crescimento", "batelada", "meio"] },
  { nome: "Bacillus thuringiensis", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["ufc", "batelada", "meio", "bradford"] },
  { nome: "Lactiplantibacillus plantarum", reino: "micro", grupo: "bacteria", nivel: "organismo", procedimentos: ["crescimento", "ufc", "cim"] },
  { nome: "Aspergillus niger", reino: "micro", grupo: "fungo", nivel: "organismo", procedimentos: ["enzima", "meio", "bradford", "batelada"] },
  { nome: "Fusarium oxysporum", reino: "micro", grupo: "fungo", nivel: "organismo", procedimentos: ["qpcr", "cim", "acidos"] },
  { nome: "Beauveria bassiana", reino: "micro", grupo: "fungo", nivel: "organismo", procedimentos: ["ufc", "meio", "batelada"] },
  // animais, células, tecidos e órgãos
  { nome: "Células CHO-K1 (ovário de hamster-chinês)", reino: "animal", nivel: "célula", procedimentos: ["viabilidade", "duplicacao", "bradford"] },
  { nome: "Células Vero (rim de macaco-verde-africano)", reino: "animal", nivel: "célula", procedimentos: ["viabilidade", "duplicacao"] },
  { nome: "Células HEK293 (rim embrionário humano)", reino: "animal", nivel: "célula", procedimentos: ["viabilidade", "duplicacao", "acidos", "qpcr"] },
  { nome: "Células-tronco mesenquimais de tecido adiposo", reino: "animal", nivel: "tecido", procedimentos: ["viabilidade", "duplicacao"] },
  { nome: "Fibroblastos dérmicos primários (pele)", reino: "animal", nivel: "órgão", procedimentos: ["viabilidade", "duplicacao"] },
  { nome: "Hepatócitos primários (fígado)", reino: "animal", nivel: "órgão", procedimentos: ["viabilidade", "bradford", "enzima"] },
  { nome: "Bos taurus (bovino) — sangue", reino: "animal", nivel: "tecido", procedimentos: ["acidos", "qpcr"] },
  { nome: "Gallus gallus (galinha) — fibroblastos de embrião", reino: "animal", nivel: "célula", procedimentos: ["viabilidade", "duplicacao"] },
  { nome: "Spodoptera frugiperda — células Sf9", reino: "animal", nivel: "célula", procedimentos: ["viabilidade", "duplicacao", "bradford"] }
];

// espécies com parâmetros de batelada entram no catálogo como microrganismos
(BioInsight.ESPECIES || []).forEach(function (e) {
  BioInsight.ORGANISMOS.push({ nome: e.nome, reino: "micro", grupo: e.processo === "fungo" ? "fungo" : "bacteria", nivel: "organismo", procedimentos: ["batelada", "meio", "ufc", "crescimento", "enzima"], comParametros: true });
});
