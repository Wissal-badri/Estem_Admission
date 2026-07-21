# Diagramme de Séquence (Sequence Diagram)

Ce diagramme illustre le flux principal et chronologique (workflow) détaillé dans le cahier des charges, de la création de compte à la réponse finale.

```mermaid
sequenceDiagram
    autonumber
    actor C as Candidat
    participant S as Système ESTEM
    actor A as Administration
    actor Com as Commercial

    %% Étape 1 : Candidature
    C->>S: Créer un compte & S'authentifier
    S-->>C: Accès à l'Espace Candidat
    C->>S: Choisir le type (Bachelier/Parallèle)
    S-->>C: Afficher le formulaire adapté
    C->>S: Remplir formulaire & Téléverser documents
    C->>S: Soumettre le dossier
    S-->>C: Confirmation & Statut "Dossier envoyé"
    
    %% Étape 2 : Traitement par l'Administration
    A->>S: Se connecter & Consulter tableau des dossiers
    S-->>A: Liste des dossiers
    A->>S: Voir détails du dossier du Candidat
    S-->>A: Fiche du Candidat + Documents
    opt Imprimer
        A->>S: Demander l'impression
        S-->>A: Fiche de classement + Documents générés
    end
    A->>S: Analyser et Laisser un commentaire interne (Décision, Filière, Niveau)
    S-->>A: Commentaire enregistré (Statut = "Dossier consulté")
    
    %% Étape 3 : Traitement par le Commercial
    Com->>S: Se connecter & Consulter dossiers
    S-->>Com: Liste des dossiers
    Com->>S: Voir détails du Candidat
    S-->>Com: Informations + Commentaire de l'Administration
    Com->>S: Modifier infos administratives (si besoin)
    
    %% Étape 4 : Envoi de la Réponse
    alt Cas Admis
        Com->>S: Cliquer sur "Admis"
        S->>S: Générer Email personnalisé
        S->>S: Joindre automatiquement les PJ selon filière/niveau
        S-->>C: Envoi Email Officiel "Admis" + PJ
    else Cas Non Admis
        Com->>S: Cliquer sur "Non Admis"
        S->>S: Générer Email de refus
        S-->>C: Envoi Email "Refus" (sans PJ)
    end
    
    S->>S: Enregistrer dans l'historique des emails
    S-->>Com: Confirmation d'envoi
    
    %% Étape 5 : Suivi
    C->>S: Consulter suivi candidature
    S-->>C: Afficher statut "Email envoyé"
```
