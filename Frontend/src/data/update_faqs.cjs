const fs = require('fs');
const path = 'c:/Users/HP/OneDrive/Bureau/Estem_Admission-main/frontend/src/data/faq.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

const newFaqs = [
  {
    question: "Quels sont les diplômes acceptés ?",
    keywords: ["diplômes acceptés", "baccalauréat", "bac+2", "bac+3", "bac+4", "conditions"],
    answer: [
      "Nous acceptons les candidatures des étudiants titulaires d'un **Baccalauréat**, **Bac+2**, **Bac+3** ou **Bac+4**, à condition que leurs diplômes soient **reconnus et accrédités par l'État** et qu'ils correspondent à la filière demandée."
    ]
  },
  {
    question: "Quels documents sont nécessaires ?",
    keywords: ["documents", "dossier", "pièces", "fournir"],
    answer: [
      "L'admission se fait **sur étude de dossier**.",
      "",
      "### Si vous êtes bachelier :",
      "Vous devez déposer :",
      "• Votre baccalauréat.",
      "• Vos relevés de notes.",
      "",
      "### Si vous êtes titulaire d'un Bac+2, Bac+3 ou Bac+4 :",
      "Vous devez déposer :",
      "• Votre baccalauréat.",
      "• Votre diplôme post-bac.",
      "• Vos relevés de notes.",
      "",
      "Pour déposer votre dossier, cliquez sur le bouton **« Déposer ma candidature »** et importez les documents demandés.",
      "",
      "Une fois votre dossier étudié et validé, vous recevrez un **e-mail de confirmation d'admission**."
    ]
  },
  {
    question: "Y a-t-il un concours d'admission ?",
    keywords: ["concours", "examen", "test", "admission"],
    answer: [
      "Non. L'admission se fait **uniquement sur étude de dossier**.",
      "",
      "Après le dépôt de votre candidature, votre dossier sera examiné par la commission d'admission. Vous recevrez ensuite un e-mail vous informant de la décision."
    ]
  },
  {
    question: "Existe-t-il des facilités de paiement ?",
    keywords: ["paiement", "facilité", "échelonné", "prix", "payer", "modalités"],
    answer: [
      "Oui. L'ESTEM propose plusieurs modalités de paiement :",
      "",
      "• Paiement en une seule fois.",
      "• Paiement échelonné par trimestre.",
      "",
      "Pour toute demande particulière, notre service administratif reste à votre disposition."
    ]
  },
  {
    question: "Les diplômes sont-ils reconnus ?",
    keywords: ["reconnus", "reconnaissance", "état", "accrédités", "diplôme"],
    answer: [
      "Oui. Tous les diplômes délivrés par l'ESTEM sont **reconnus et accrédités par l'État**, conformément à la réglementation en vigueur.",
      "",
      "Vous pouvez également consulter les arrêtés de reconnaissance publiés au **Bulletin Officiel (Journal Officiel)**."
    ]
  },
  {
    question: "Y a-t-il des stages ?",
    keywords: ["stages", "stage", "entreprise", "pfe", "mémoire"],
    answer: [
      "Oui. Les stages sont obligatoires en **3ᵉ année** et en **5ᵉ année**. Leur durée correspond généralement aux **trois derniers mois** de l'année universitaire.",
      "",
      "• **Si vous êtes salarié ou fonctionnaire**, vous pouvez effectuer votre stage au sein de votre entreprise. Vous devrez fournir une **attestation de travail** et réaliser un **projet ou un mémoire en lien avec votre activité professionnelle**.",
      "• **Si vous n'êtes pas en activité**, vous devrez effectuer un stage dans une entreprise d'accueil.",
      "",
      "### L'entreprise intégrée à la formation",
      "",
      "Tout au long de votre parcours, le **Service Stage** vous accompagne dans la construction de votre projet professionnel.",
      "",
      "L'ESTEM organise également de nombreux événements tels que le **Forum Stages, PFE & Emplois**, des conférences et des rencontres avec des entreprises afin de faciliter l'obtention de stages et l'insertion professionnelle."
    ]
  },
  {
    question: "Quelles sont les modalités de formation ?",
    keywords: ["modalités", "rythme", "soir", "jour", "week-end", "cours"],
    answer: [
      "L'ESTEM propose plusieurs rythmes de formation :",
      "",
      "• **Cours du jour** : du lundi au vendredi.",
      "• **Cours du soir** : du lundi au vendredi, de **19h00 à 21h00**.",
      "• **Cours du week-end** : le samedi après-midi et le dimanche toute la journée.",
      "",
      "Les étudiants peuvent choisir le **cours du jour** ou le **cours du soir / week-end**, selon leur disponibilité.",
      "",
      "**Quel que soit le rythme choisi, le diplôme obtenu est exactement le même : il est reconnu et accrédité par l'État. Aucune mention sur le diplôme ne distingue un étudiant en cours du jour d'un étudiant en cours du soir ou en week-end.**",
      "",
      "**Pour les étudiants bacheliers**, les deux premières années se déroulent obligatoirement **en cours du jour**, avec une présence obligatoire. À partir de la **3ᵉ année**, ils peuvent choisir de poursuivre leur formation en **cours du jour**, **cours du soir** ou **cours du week-end**.",
      "",
      "*À noter : Les programmes en double diplomation sont réservés aux étudiants inscrits en cours du jour pendant toute la durée de leur formation.*"
    ]
  },
  {
    question: "Comment contacter l'école ?",
    keywords: ["contacter", "contact", "téléphone", "téléphoner", "appeler", "email", "mail"],
    answer: [
      "Vous pouvez contacter l'ESTEM :",
      "",
      "• **Téléphones :** 06 62 21 17 10 / 06 62 02 99 19 / 05 22 26 02 60",
      "• **E-mail :** admission@estem.ma"
    ]
  },
  {
    question: "Où se situe le campus ?",
    keywords: ["où", "situe", "campus", "adresse", "localisation", "carte"],
    answer: [
      "Le campus de l'ESTEM est situé à **Casablanca**.",
      "",
      "📍 **Localisation :**",
      "[Lien Google Maps](https://maps.app.goo.gl/QQ24dw7nLJJ2nAc96)"
    ]
  },
  {
    question: "Y a-t-il une résidence étudiante ?",
    keywords: ["résidence", "étudiante", "logement", "dormir", "habiter", "loyer"],
    answer: [
      "Oui. L'ESTEM propose plusieurs solutions de logement situées à environ **15 minutes à pied du campus**.",
      "",
      "### Résidences disponibles",
      "",
      "• **Cité Universitaire Ziraoui** : entre **1 700 DH et 5 000 DH** par mois.",
      "• **Roudani II** : entre **1 250 DH et 1 500 DH** par mois.",
      "• **Hassan II** : entre **1 250 DH et 1 500 DH** par mois.",
      "",
      "### Contact pour la réservation",
      "",
      "• **WhatsApp / Téléphone :** 06 62 02 26 48",
      "• **Téléphone fixe :** 05 22 26 02 60",
      "• **E-mail :** logement@estem.ma"
    ]
  },
  {
    question: "Puis-je visiter le campus ?",
    keywords: ["visiter", "campus", "visite", "rendez-vous", "rdv"],
    answer: [
      "Oui. Vous pouvez visiter le campus sur rendez-vous afin de découvrir les locaux, rencontrer l'équipe pédagogique et obtenir toutes les informations sur les formations.",
      "",
      "Pour prendre rendez-vous, contactez-nous :",
      "",
      "• **Téléphones :** 06 62 21 17 10 / 06 62 02 99 19 / 05 22 26 02 60",
      "• **E-mail :** admission@estem.ma"
    ]
  },
  {
    question: "Quand débute la rentrée ?",
    keywords: ["rentrée", "débute", "commence", "date"],
    answer: [
      "La rentrée universitaire a généralement lieu **au mois de septembre ou d'octobre**.",
      "",
      "La date exacte vous sera communiquée après la validation définitive de votre inscription."
    ]
  }
];

let nextId = Math.max(...data.faq.map(f => f.id)) + 1;

for (const nf of newFaqs) {
  let existing = data.faq.find(f => f.question.toLowerCase() === nf.question.toLowerCase());
  if (!existing) {
     nf.id = nextId++;
     data.faq.push(nf);
  } else {
     existing.answer = nf.answer;
     const mergedKeywords = new Set([...existing.keywords, ...nf.keywords]);
     existing.keywords = Array.from(mergedKeywords);
  }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log('JSON Updated Successfully');
