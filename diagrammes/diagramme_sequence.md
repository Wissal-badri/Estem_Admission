# Diagramme de Séquence Globale - ESTEM Admission

Ce diagramme regroupe l'ensemble du processus de candidature, du traitement administratif et de la décision commerciale en un seul diagramme de séquence synthétique.

```mermaid
sequenceDiagram
    autonumber
    actor Candidat
    actor EVA as Assistante EVA
    actor Admin as Administrateur
    actor Com as Commercial
    participant AMS as Admission Management System
    participant BD as Base de données

    %% ==========================================
    %% 1. PROCESSUS DE CANDIDATURE & INTERACTION (6.3)
    %% ==========================================
    rect rgb(240, 248, 255)
        note over Candidat, BD: 1. Processus de Candidature, Interaction EVA & Suivi
        Candidat->>EVA: Poser une question sur les formations
        EVA->>AMS: Transmettre la requête
        AMS->>BD: Récupérer la réponse
        BD-->>AMS: Données de réponse
        AMS-->>EVA: Renvoyer la réponse
        EVA-->>Candidat: Afficher la réponse & orienter

        Candidat->>AMS: Démarrer candidature & Sélectionner le type (Bachelier / Admission Parallèle)
        AMS-->>Candidat: Afficher formulaire adapté & section pièces justificatives
        Candidat->>AMS: Renseigner le formulaire, importer les pièces (& choix cours si Parallèle) et soumettre
        AMS->>BD: Enregistrer candidature, informations et documents
        BD-->>AMS: Confirmation d'enregistrement
        AMS-->>Candidat: Confirmation de soumission réussie

        Candidat->>AMS: Consulter l'état de la candidature
        AMS->>BD: Vérifier le statut
        BD-->>AMS: Statut actuel
        AMS-->>Candidat: Afficher l'état de la candidature
    end

    %% ==========================================
    %% 2. TRAITEMENT PAR L'ADMINISTRATEUR & CRÉATION COMPTE (6.4)
    %% ==========================================
    rect rgb(245, 245, 220)
        note over Admin, BD: 2. Traitement Administrateur & Création de Compte Commercial
        Admin->>AMS: S'authentifier
        AMS->>BD: Vérifier identifiants
        BD-->>AMS: Authentification valide
        AMS-->>Admin: Accès espace d'administration

        Admin->>AMS: Consulter, filtrer et sélectionner une candidature
        AMS->>BD: Récupérer dossiers, fiche détaillée & documents
        BD-->>AMS: Données du candidat
        AMS-->>Admin: Afficher la fiche détaillée & autoriser téléchargement des documents

        Admin->>AMS: Ajouter un commentaire & Mettre à jour le statut
        AMS->>BD: Enregistrer commentaire et statut
        BD-->>AMS: Confirmation de mise à jour

        Admin->>AMS: Créer un compte commercial
        AMS->>BD: Enregistrer le nouveau compte commercial
        BD-->>AMS: Confirmation de création
        AMS-->>Admin: Notification de création réussie
    end

    %% ==========================================
    %% 3. TRAITEMENT ET DÉCISION PAR LE COMMERCIAL (6.5)
    %% ==========================================
    rect rgb(240, 255, 240)
        note over Com, BD: 3. Traitement Commercial & Décision de Candidature
        Com->>AMS: S'authentifier
        AMS->>BD: Vérifier identifiants
        BD-->>AMS: Authentification valide
        AMS-->>Com: Accès espace commercial

        Com->>AMS: Consulter, filtrer candidatures & consulter dossier/commentaires admin
        AMS->>BD: Récupérer fiche, documents et commentaires
        BD-->>AMS: Données du dossier
        AMS-->>Com: Afficher dossier (Option imprimer/télécharger)

        alt Cas 1 : Refus de la candidature
            Com->>AMS: Valider l'envoi de l'e-mail de refus
            AMS->>Candidat: Envoyer l'e-mail de refus
        else Cas 2 : Admission dans autre filière / niveau
            Com->>AMS: Modifier filière/niveau & Valider l'envoi de l'e-mail d'admission
            AMS->>Candidat: Envoyer l'e-mail d'admission réorienté
        else Cas 3 : Admission dans la filière choisie
            Com->>AMS: Valider l'envoi de l'e-mail d'admission direct
            AMS->>Candidat: Envoyer l'e-mail d'admission officiel
        end

        AMS->>BD: Enregistrer historique e-mail & Mettre à jour le statut
        BD-->>AMS: Confirmation d'enregistrement
        AMS-->>Com: Afficher confirmation d'opération
    end
```
