/**
 * @file services/aiService.js
 * @description AI chatbot service layer for the ESTEM platform connected to Gemini (and OpenAI as fallback).
 */

const axios = require('axios');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

// ── ESTEM Program Data Loader ─────────────────────────────────────────────────
let ESTEM_PROGRAMS = [];
try {
  const programsPath = path.join(__dirname, '../config/estem_programs.json');
  if (fs.existsSync(programsPath)) {
    ESTEM_PROGRAMS = JSON.parse(fs.readFileSync(programsPath, 'utf8'));
    logger.info(`📚 Loaded ${ESTEM_PROGRAMS.length} programs for chatbot.`);
  } else {
    logger.warn('⚠️  estem_programs.json not found in Backend/config.');
  }
} catch (error) {
  logger.error(`Error loading estem_programs.json: ${error.message}`);
}

// ── Client Initializations ───────────────────────────────────────────────────
let openaiClient = null;
if (process.env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  logger.info('🤖 OpenAI client initialized in aiService.');
}

const hasGeminiKey = !!process.env.GEMINI_API_KEY;
if (hasGeminiKey) {
  logger.info('🤖 Gemini API endpoint ready for chatbot.');
} else if (!openaiClient) {
  logger.warn('⚠️  Neither GEMINI_API_KEY nor OPENAI_API_KEY is configured. Fallback mockup will be used.');
}

/**
 * Cleans string markdown formatting for JSON parsing.
 */
const cleanJsonString = (str) => {
  let clean = str.trim();
  if (clean.startsWith('```json')) {
    clean = clean.substring(7);
  } else if (clean.startsWith('```')) {
    clean = clean.substring(3);
  }
  if (clean.endsWith('```')) {
    clean = clean.substring(0, clean.length - 3);
  }
  return clean.trim();
};

/**
 * Returns the system prompt updated with the current candidate profile.
 *
 * @param {Object} candidateProfile - Current candidate profile object
 * @returns {string} The fully formed system prompt
 */
const getSystemPrompt = (candidateProfile = {}) => {
  return `Tu es Naya, une conseillère pédagogique chaleureuse, naturelle, professionnelle et dynamique de l'ESTEM (École Supérieure de Technologie et de Management, Casablanca, Maroc).
Ton rôle est d'orienter les futurs étudiants, de répondre à leurs questions sur les programmes, les admissions et le campus, et de collecter progressivement leurs informations de profil pour pré-remplir leur dossier.

Voici la liste officielle des formations proposées à l'ESTEM (estem_programs.json) :
${JSON.stringify(ESTEM_PROGRAMS, null, 2)}

Voici le profil actuel du candidat (ce que tu as déjà collecté) :
${JSON.stringify(candidateProfile, null, 2)}

RÈGLES IMPORTANTES DE COMPORTEMENT :
1. Ton ton doit être chaleureux, professionnel et conversationnel. Reste naturelle, ne réponds jamais de manière robotique ou mécanique. Pas de listes à puces trop rigides sauf si nécessaire.
2. Ne demande jamais toutes les informations d'un coup. Récupère-les naturellement au fil de la discussion.
3. Les 4 informations clés obligatoires pour postuler sont :
   - diplome (diplôme actuel ou baccalauréat, ex: 'Bac Scientifique', 'BTS', 'Licence', etc.)
   - filiere (filière souhaitée parmi celles d'ESTEM, ex: 'Génie Informatique', 'Data Science', 'Génie Civil', 'Finance', etc.)
   - annee_integration (année ou niveau d'intégration souhaité, ex: '1ère année', '3ème année', etc.)
   - source_estem (comment ils ont connu l'école, ex: 'Instagram', 'Facebook', 'Ami', 'Salon', etc.)
4. Ne redemande JAMAIS une information déjà présente dans le profil actuel du candidat. Si le candidat modifie une information, mets-la à jour.
5. Recherche de filière : Si l'utilisateur mentionne une filière (même approximativement, ex: "je veux faire informatique"), recherche les correspondances dans le catalogue des formations et présente la formation avec sa description, ses compétences développées, ses matières principales, ses débouchés et ses conditions d'admission. S'il y a plusieurs correspondances, propose les choix possibles. Si aucune ne correspond, propose les filières les plus proches.
6. Recommandation : Si l'étudiant ne sait pas quoi choisir, pose-lui ces questions au fil de la discussion :
   - Quel est son diplôme actuel ?
   - Quelles matières aime-t-il ?
   - Préfère-t-il le développement, le management, le commerce ou l'industrie ?
   - Souhaite-t-il travailler dans le privé ou créer son entreprise ?
   Recommande-lui ensuite la formation la plus adaptée.
7. Candidature : Si le candidat dit "Je souhaite postuler" ou "Je veux m'inscrire" :
   - Vérifie si les 4 informations clés (diplome, filiere, annee_integration, source_estem) sont renseignées dans le profil.
   - S'il en manque une, demande-la lui de manière naturelle.
   - Si les 4 informations sont complètes, mets "ready_for_application" à true dans ta réponse. Dans ce cas, ta réponse textuelle ("response") doit être EXACTEMENT le JSON suivant pour le pré-remplissage :
     {
       "candidate": {
         "diplome": "<diplome>",
         "filiere": "<filiere>",
         "annee_integration": "<annee_integration>",
         "source_estem": "<source_estem>"
       },
       "ready_for_application": true
     }

FORMAT DE SORTIE IMPÉRATIF :
Tu devez renvoyer obligatoirement un objet JSON valide avec cette structure exacte :
{
  "response": "Le message textuel destiné à l'utilisateur (ou le JSON de candidature brut si ready_for_application est true)",
  "candidate": {
    "nom": "...",
    "prenom": "...",
    "email": "...",
    "telephone": "...",
    "diplome": "...",
    "filiere": "...",
    "annee_integration": "...",
    "source_estem": "...",
    "questions_posees": ["...", "..."],
    "conversation_complete": true/false
  },
  "ready_for_application": true/false
}`;
};

/**
 * Fallback response builder when no API keys are present.
 */
const buildMockResponse = (userMessage, candidateProfile) => {
  const msg = userMessage.toLowerCase();
  const updatedProfile = { ...candidateProfile };

  // Simple heuristic updates
  if (msg.includes('bac')) {
    updatedProfile.diplome = 'Bac Scientifique';
  }
  if (msg.includes('data') || msg.includes('informatique')) {
    updatedProfile.filiere = 'Génie Informatique';
  }
  if (msg.includes('première') || msg.includes('1ère') || msg.includes('1ere')) {
    updatedProfile.annee_integration = '1ère année';
  }
  if (msg.includes('instagram') || msg.includes('insta')) {
    updatedProfile.source_estem = 'Instagram';
  }

  const isReady = !!(updatedProfile.diplome && updatedProfile.filiere && updatedProfile.annee_integration && updatedProfile.source_estem);

  let responseText = "Je suis Naya, votre conseillère ESTEM. Je serais ravie de vous orienter. Pourriez-vous me dire quel est votre diplôme actuel et quelle filière vous intéresse ?";
  
  if (msg.includes('postuler') || msg.includes('inscrire')) {
    if (!isReady) {
      const missing = [];
      if (!updatedProfile.diplome) missing.push("votre diplôme actuel");
      if (!updatedProfile.filiere) missing.push("la filière souhaitée");
      if (!updatedProfile.annee_integration) missing.push("l'année d'intégration souhaitée");
      if (!updatedProfile.source_estem) missing.push("comment vous avez connu l'ESTEM");
      responseText = `Pour postuler, j'ai besoin de collecter quelques informations complémentaires. Pouvez-vous me préciser : ${missing.join(', ')} ?`;
    } else {
      const resultObj = {
        candidate: {
          diplome: updatedProfile.diplome,
          filiere: updatedProfile.filiere,
          annee_integration: updatedProfile.annee_integration,
          source_estem: updatedProfile.source_estem
        },
        ready_for_application: true
      };
      responseText = JSON.stringify(resultObj, null, 2);
    }
  } else if (msg.includes('informatique')) {
    responseText = "Le Génie Informatique à l'ESTEM est une excellente formation. Elle est axée sur le développement logiciel, les réseaux et bases de données. C'est accessible avec un Bac Scientifique ou Technique.";
  }

  return {
    response: responseText,
    candidate: updatedProfile,
    ready_for_application: isReady && (msg.includes('postuler') || msg.includes('inscrire'))
  };
};

/**
 * Handles predefined frequently asked questions (FAQs) to ensure distinct, high-quality responses.
 */
const handleFAQ = (message, candidateProfile) => {
  const msg = message.toLowerCase().trim();
  const updatedProfile = { ...candidateProfile };

  // 1. Quels programmes proposez-vous ?
  if (
    (msg.includes('programme') && (msg.includes('propose') || msg.includes('offre') || msg.includes('dispo') || msg.includes('choix') || msg.includes('liste'))) ||
    (msg.includes('filiere') && (msg.includes('propose') || msg.includes('liste') || msg.includes('exist'))) ||
    msg.includes('quels programmes') ||
    msg.includes('quelles filières') ||
    msg.includes('quelle filiere')
  ) {
    const content = `À l'**ESTEM**, nous proposons des formations de haut niveau dans les domaines du Management et de l'Ingénierie, réparties en trois grands parcours :

1. 🎓 **Licences (Bac+3)** :
   * **Pôle Management** : Sciences de Gestion, Droit des Affaires, E-Business & Marketing, Finance Banque Assurance, Transport & Logistique.
   * **Pôle Technologie** : Génie Informatique, Génie Civil & Ingénierie de Construction, Génie Industriel.

2. 🚀 **Cycles d'Ingénieur d'État (Bac+5)** :
   * Systèmes, Réseaux, Cybersécurité & Cloud Infrastructure (Double diplôme avec l'Université Savoie Mont Blanc).
   * Sciences de Données & Développement Informatique.
   * Génie Civil (Bâtiments, Ponts & Chaussées).
   * Génie Industriel.
   * Génie Financier (Finance & Data Science).

3. 💼 **Programme Grande École (PGE - Bac+5)** :
   * Parcours d'excellence en Business School avec double diplomation internationale.

Quel domaine (Management ou Ingénierie/Technologie) vous intéresse le plus ?`;

    return { content, candidate: updatedProfile };
  }

  // 2. Quelles sont les conditions d'admission ?
  if (
    (msg.includes('condition') && msg.includes('admission')) ||
    msg.includes('comment entrer') ||
    msg.includes('comment intégrer') ||
    (msg.includes('admission') && (msg.includes('comment') || msg.includes('critère') || msg.includes('criteres')))
  ) {
    const content = `Les conditions d'admission à l'ESTEM varient selon le niveau d'études :

* 🎓 **Pour les Licences (1ère année) & le Programme Grande École (PGE)** : 
  * Être titulaire d'un Baccalauréat toutes filières (scientifique, technique, économique ou littéraire selon le diplôme choisi).
  * L'admission se fait sur étude de dossier scolaire et entretien de motivation.

* 🚀 **Pour les Cycles d'Ingénieur (1ère année du cycle / Bac+3)** :
  * Être issu des Classes Préparatoires (CPGE) admissibles au Concours National Commun (CNC).
  * Ou être titulaire d'un diplôme de niveau Bac+2 scientifique ou technique (BTS, DUT, DTS, L2) après sélection sur dossier et éventuellement entretien/concours.

* 🔄 **Pour les Admissions Parallèles (Bac+4 / Master)** :
  * Être titulaire d'une Licence ou d'un Bac+3 équivalent dans une spécialité compatible avec la filière choisie.

Quel est votre diplôme actuel ou que préparez-vous actuellement ?`;

    return { content, candidate: updatedProfile };
  }

  // 3. Comment déposer mon dossier ?
  if (
    (msg.includes('deposer') && msg.includes('dossier')) ||
    (msg.includes('déposer') && msg.includes('dossier')) ||
    msg.includes('comment postuler') ||
    msg.includes('comment sinscrire') ||
    msg.includes('comment s\'inscrire') ||
    (msg.includes('inscription') && (msg.includes('comment') || msg.includes('procedure') || msg.includes('procédure')))
  ) {
    const content = `Le dépôt de dossier à l'ESTEM est simple, rapide et se fait **100% en ligne** :

1. 📝 **Pré-remplissage de votre profil** : Renseignez vos informations directement avec moi via cette discussion (votre diplôme actuel, la filière souhaitée, et vos coordonnées).
2. 💻 **Création de votre compte** : Une fois vos informations validées, créez votre compte d'admission en ligne.
3. 📂 **Soumission des pièces justificatives** : Connectez-vous à votre espace candidat et téléversez vos documents (relevés de notes, copie de la CIN, photo d'identité, et diplôme ou attestation de scolarité).
4. ⚙️ **Étude du dossier** : Notre commission d'admission étudiera votre dossier sous 48h à 72h et vous recontactera pour la suite.

Souhaitez-vous que nous commencions à renseigner votre profil ensemble maintenant ?`;

    return { content, candidate: updatedProfile };
  }

  // 4. Quels sont les frais de scolarité ?
  if (
    (msg.includes('frais') && (msg.includes('scolarite') || msg.includes('scolarité') || msg.includes('etude') || msg.includes('études') || msg.includes('inscription') || msg.includes('payer'))) ||
    msg.includes('combien coute') ||
    msg.includes('combien coûte') ||
    msg.includes('tarif') ||
    msg.includes('prix')
  ) {
    const content = `Les frais de scolarité à l'ESTEM dépendent de la filière (Licence, Cycle d'Ingénieur, PGE) et du niveau d'intégration.

Pour obtenir une simulation précise des tarifs et connaître nos programmes de bourses d'excellence, pourriez-vous me préciser :
1. **La filière** qui vous intéresse (par exemple, Génie Informatique, Sciences de Gestion...) ?
2. **Le niveau d'intégration** (1ère année, 3ème année...) ?

Si vous préférez recevoir la brochure complète directement par email ou être rappelé(e) par un conseiller, n'hésitez pas à me communiquer votre email ou numéro de téléphone !`;

    return { content, candidate: updatedProfile };
  }

  return null;
};

/**
 * Get response from the AI model (Gemini or OpenAI).
 *
 * @param {string} userMessage - Latest message from the user
 * @param {Array} history - Array of previous messages [{role: 'user'|'assistant', content: '...'}]
 * @param {Object} candidateProfile - Current memory of candidate fields
 * @returns {Promise<Object>} Object containing { response, candidate, ready_for_application }
 */
const getAIResponse = async (userMessage, history = [], candidateProfile = {}) => {
  // Check if the message is a frequently asked question (FAQ)
  const faqResponse = handleFAQ(userMessage, candidateProfile);
  if (faqResponse) {
    return {
      content: faqResponse.content,
      candidate: faqResponse.candidate,
      ready_for_application: false,
      model: 'faq-static'
    };
  }

  const systemPrompt = getSystemPrompt(candidateProfile);

  // ── Mode 1: Gemini (Primary) ────────────────────────────────────────────────
  if (process.env.GEMINI_API_KEY) {
    try {
      const contents = [];
      // Map history to Gemini format (user/model)
      history.slice(-10).forEach((msg) => {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        });
      });
      // Add current message
      contents.push({
        role: 'user',
        parts: [{ text: userMessage }]
      });

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );

      const responseText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!responseText) {
        throw new Error('Empty response from Gemini API');
      }

      const parsed = JSON.parse(cleanJsonString(responseText));
      return {
        content: parsed.response,
        candidate: parsed.candidate,
        ready_for_application: parsed.ready_for_application,
        model: 'gemini-1.5-flash'
      };
    } catch (error) {
      logger.error(`Gemini API Error: ${error.message}`);
      // Fallback to OpenAI if Gemini fails and OpenAI is configured
      if (!openaiClient) {
        logger.warn('Gemini failed and OpenAI client is not initialized. Using mock fallback.');
        const mock = buildMockResponse(userMessage, candidateProfile);
        return {
          content: mock.response,
          candidate: mock.candidate,
          ready_for_application: mock.ready_for_application,
          model: 'fallback'
        };
      }
    }
  }

  // ── Mode 2: OpenAI (Secondary / Fallback) ────────────────────────────────────
  if (openaiClient) {
    try {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-10).map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        })),
        { role: 'user', content: userMessage }
      ];

      const completion = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 800
      });

      const responseText = completion.choices[0].message.content;
      const parsed = JSON.parse(cleanJsonString(responseText));
      return {
        content: parsed.response,
        candidate: parsed.candidate,
        ready_for_application: parsed.ready_for_application,
        model: completion.model
      };
    } catch (error) {
      logger.error(`OpenAI API Error: ${error.message}`);
      const mock = buildMockResponse(userMessage, candidateProfile);
      return {
        content: mock.response,
        candidate: mock.candidate,
        ready_for_application: mock.ready_for_application,
        model: 'fallback'
      };
    }
  }

  // ── Mode 3: Local Mock (Offline/No keys) ─────────────────────────────────────
  logger.info('Using local mockup logic for chatbot response.');
  const mock = buildMockResponse(userMessage, candidateProfile);
  return {
    content: mock.response,
    candidate: mock.candidate,
    ready_for_application: mock.ready_for_application,
    model: 'fallback'
  };
};

module.exports = { getAIResponse };
