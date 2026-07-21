const fs = require('fs');
const path = 'c:/Users/HP/OneDrive/Bureau/Estem_Admission-main/frontend/src/data/faq.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// 1. Rename Business School options to be unique
const faqBus = data.faq.find(f => f.id === 242);
if (faqBus) {
    faqBus.options = [
        "Bachelier (Business)",
        "Bac+2 (Business)",
        "Bac+3 (Business)",
        "Bac+4 (Business)"
    ];
}
const busMap = {
    2421: "Bachelier (Business)",
    2422: "Bac+2 (Business)",
    2423: "Bac+3 (Business)",
    2424: "Bac+4 (Business)"
};
for (const [id, q] of Object.entries(busMap)) {
    const f = data.faq.find(x => x.id === parseInt(id));
    if (f) f.question = q;
}

// 2. Setup Engineering (id 241) options
const faqIng = data.faq.find(f => f.id === 241);
if (faqIng) {
    faqIng.answer = "Pour l'École d'ingénieurs, quel est votre niveau d'études actuel ?";
    faqIng.options = [
        "Bachelier (Ingénierie)",
        "Bac+2 (Ingénierie)",
        "Bac+3 (Ingénierie)",
        "Bac+4 (Ingénierie)"
    ];
}

// 3. Create Engineering hidden FAQs
const bachelierAns = [
    "ICON_LAPTOP **École d'Ingénieurs ESTEM**",
    "",
    "L'École d'Ingénieurs de l'ESTEM propose des formations **reconnues et accréditées par l'État**, conçues pour former des ingénieurs hautement qualifiés dans les domaines des technologies, de l'industrie et du génie civil.",
    "",
    "### ICON_GRAD Cycle Ingénieur (Bac+5)",
    "",
    "Accessible après le baccalauréat, ce programme se déroule sur **5 ans** et permet de choisir l'une des filières suivantes :",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "",
    "**Systèmes, Réseaux, Sécurité & Cloud Infrastructure**",
    "*(en double diplomation avec l'Université Savoie Mont Blanc - France)*",
    "• Cybersécurité",
    "• Systèmes, Réseaux & Sécurité",
    "• Virtualisation & Cloud Infrastructure",
    "",
    "**Sciences de la Donnée & Développement Informatique**",
    "• Data Science & Intelligence Artificielle",
    "• Génie Logiciel & Développement Informatique",
    "",
    "### ICON_BUILDING Génie Civil",
    "",
    "• Bâtiment, Ponts et Chaussées *(en double diplomation avec l'ISA BTP et le CHEC - France).*",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "",
    "---",
    "",
    "### ICON_GRAD Licence (Bac+3)",
    "",
    "Les Licences sont accessibles après le baccalauréat.",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "• Génie des Systèmes et Réseaux Informatiques",
    "• Génie Logiciel",
    "",
    "### ICON_BUILDING Génie Civil",
    "• Génie Civil et Ingénierie de Construction",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "• Génie Industriel",
    "",
    "*À noter : Les programmes en double diplomation sont réservés aux étudiants inscrits en cours du jour pendant toute la durée de leur formation.*"
];

const bac2Ans = [
    "ICON_LAPTOP **École d'Ingénieurs ESTEM**",
    "",
    "L'École d'Ingénieurs de l'ESTEM propose des formations **reconnues et accréditées par l'État**, conçues pour former des ingénieurs hautement qualifiés dans les domaines des technologies, de l'industrie et du génie civil.",
    "",
    "### ICON_GRAD Cycle Ingénieur (Bac+5)",
    "",
    "Accessible **en 3 ans** pour les titulaires d'un **Bac+2**, ce programme permet de choisir l'une des spécialisations suivantes :",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "",
    "**Systèmes, Réseaux, Sécurité & Cloud Infrastructure**",
    "*(en double diplomation avec l'Université Savoie Mont Blanc – France)*",
    "• Cybersécurité",
    "• Systèmes, Réseaux & Sécurité",
    "• Virtualisation & Cloud Infrastructure",
    "",
    "**Sciences de la Donnée & Développement Informatique**",
    "• Data Science & Intelligence Artificielle",
    "• Génie Logiciel & Développement Informatique",
    "",
    "### ICON_BUILDING Génie Civil",
    "",
    "• Bâtiment, Ponts et Chaussées *(en double diplomation avec l'ISA BTP et le CHEC – France).*",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "",
    "Les étudiants peuvent suivre le Cycle Ingénieur **en cours du jour** ou **en cours du soir / week-end**, selon leur disponibilité.",
    "",
    "**Quel que soit le rythme choisi, le diplôme obtenu est identique : il est reconnu et accrédité par l'État. Aucune mention sur le diplôme ne distingue un étudiant en cours du jour d'un étudiant en cours du soir ou en week-end.**",
    "",
    "*À noter : Les programmes en double diplomation sont réservés aux étudiants inscrits en cours du jour pendant toute la durée de leur formation.*",
    "",
    "---",
    "",
    "### ICON_GRAD Licence (Bac+3)",
    "",
    "Accessible **en 1 an** pour les étudiants titulaires d'un **Bac+2**.",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "• Génie des Systèmes et Réseaux Informatiques",
    "• Génie Logiciel",
    "",
    "### ICON_BUILDING Génie Civil",
    "• Génie Civil et Ingénierie de Construction",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "• Génie Industriel",
    "",
    "Les étudiants peuvent suivre la Licence **en cours du jour** ou **en cours du soir / week-end**, selon leur disponibilité.",
    "",
    "**Quel que soit le rythme choisi, le diplôme obtenu est identique : il est reconnu et accrédité par l'État. Aucune mention sur le diplôme ne distingue un étudiant en cours du jour d'un étudiant en cours du soir ou en week-end.**"
];

const bac3Ans = [
    "ICON_LAPTOP **École d'Ingénieurs ESTEM**",
    "",
    "L'École d'Ingénieurs de l'ESTEM propose des formations **reconnues et accréditées par l'État**, conçues pour former des ingénieurs hautement qualifiés dans les domaines des technologies, de l'industrie et du génie civil.",
    "",
    "### ICON_GRAD Cycle Ingénieur (Bac+5)",
    "",
    "Accessible **en 2 ans** pour les titulaires d'un **Bac+3** ou d'un diplôme équivalent, après étude du dossier.",
    "",
    "Les étudiants peuvent choisir l'une des spécialisations suivantes :",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "",
    "**Systèmes, Réseaux, Sécurité & Cloud Infrastructure**",
    "*(en double diplomation avec l'Université Savoie Mont Blanc – France)*",
    "• Cybersécurité",
    "• Systèmes, Réseaux & Sécurité",
    "• Virtualisation & Cloud Infrastructure",
    "",
    "**Sciences de la Donnée & Développement Informatique**",
    "• Data Science & Intelligence Artificielle",
    "• Génie Logiciel & Développement Informatique",
    "",
    "### ICON_BUILDING Génie Civil",
    "",
    "• Bâtiment, Ponts et Chaussées *(en double diplomation avec l'ISA BTP et le CHEC – France).*",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "",
    "Les étudiants peuvent suivre le Cycle Ingénieur **en cours du jour** ou **en cours du soir / week-end**, selon leur disponibilité.",
    "",
    "**Quel que soit le rythme choisi, le diplôme obtenu est identique : il est reconnu et accrédité par l'État. Aucune mention sur le diplôme ne distingue un étudiant en cours du jour d'un étudiant en cours du soir ou en week-end.**",
    "",
    "*À noter : Les programmes en double diplomation sont réservés aux étudiants inscrits en cours du jour pendant toute la durée de leur formation.*"
];

const bac4Ans = [
    "ICON_LAPTOP **École d'Ingénieurs ESTEM**",
    "",
    "L'École d'Ingénieurs de l'ESTEM propose des formations **reconnues et accréditées par l'État**, conçues pour former des ingénieurs hautement qualifiés dans les domaines des technologies, de l'industrie et du génie civil.",
    "",
    "### ICON_GRAD Cycle Ingénieur (Bac+5)",
    "",
    "Les titulaires d'un **Bac+4** ou d'un diplôme équivalent peuvent intégrer directement la **5ᵉ année du Cycle Ingénieur**, **à condition que leurs diplômes soient reconnus et accrédités par l'État**, après étude et validation de leur dossier.",
    "",
    "Les étudiants peuvent choisir l'une des spécialisations suivantes :",
    "",
    "### ICON_LAPTOP Génie Informatique",
    "",
    "**Systèmes, Réseaux, Sécurité & Cloud Infrastructure**",
    "*(en double diplomation avec l'Université Savoie Mont Blanc – France)*",
    "• Cybersécurité",
    "• Systèmes, Réseaux & Sécurité",
    "• Virtualisation & Cloud Infrastructure",
    "",
    "**Sciences de la Donnée & Développement Informatique**",
    "• Data Science & Intelligence Artificielle",
    "• Génie Logiciel & Développement Informatique",
    "",
    "### ICON_BUILDING Génie Civil",
    "",
    "• Bâtiment, Ponts et Chaussées *(en double diplomation avec l'ISA BTP et le CHEC – France).*",
    "",
    "### ICON_INDUSTRY Génie Industriel",
    "",
    "Les étudiants peuvent suivre le Cycle Ingénieur **en cours du jour** ou **en cours du soir / week-end**, selon leur disponibilité.",
    "",
    "**Quel que soit le rythme choisi, le diplôme obtenu est identique : il est reconnu et accrédité par l'État. Aucune mention sur le diplôme ne distingue un étudiant en cours du jour d'un étudiant en cours du soir ou en week-end.**",
    "",
    "*À noter : Les programmes en double diplomation sont réservés aux étudiants inscrits en cours du jour pendant toute la durée de leur formation.*"
];

const faqsToAdd = [
    { id: 2411, question: "Bachelier (Ingénierie)", keywords: [], answer: bachelierAns },
    { id: 2412, question: "Bac+2 (Ingénierie)", keywords: [], answer: bac2Ans },
    { id: 2413, question: "Bac+3 (Ingénierie)", keywords: [], answer: bac3Ans },
    { id: 2414, question: "Bac+4 (Ingénierie)", keywords: [], answer: bac4Ans }
];

for (const newFaq of faqsToAdd) {
    const existingIndex = data.faq.findIndex(f => f.id === newFaq.id);
    if (existingIndex >= 0) {
        data.faq[existingIndex] = newFaq;
    } else {
        data.faq.push(newFaq);
    }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log('JSON Updated Successfully');
