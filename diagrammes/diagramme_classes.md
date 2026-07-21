# Diagramme de Classes (Class Diagram)

Ce diagramme représente la structure des données de la plateforme, les entités principales et leurs relations.

```mermaid
classDiagram
    class Utilisateur {
        <<abstract>>
        +String id
        +String nom
        +String prenom
        +String email
        +String motDePasse
        +String role
        +Date dateCreation
        +Boolean actif
        +seConnecter()
        +seDeconnecter()
    }

    class Candidat {
        +String telephone
        +String pays
        +String typeAdmission
        +suivreCandidature()
    }

    class Administratif {
        +analyserDossier()
        +imprimerDossier()
        +gererUtilisateurs()
    }

    class Commercial {
        +envoyerReponse()
        +modifierDossier()
    }

    class DossierCandidature {
        +String id
        +Date dateSoumission
        +String statut
        +String filiereSouhaitee
        +String niveauIntegration
        +String commentaireInterne
        +soumettre()
        +mettreAJourStatut()
    }

    class Document {
        +String id
        +String nom
        +String type
        +String url
        +Date dateUpload
        +telecharger()
    }

    class HistoriqueEmail {
        +String id
        +Date dateHeure
        +String typeEmail
        +String statutEnvoi
        +enregistrer()
    }

    class PieceJointeAuto {
        +String id
        +String nom
        +String typeFiliere
        +String niveau
        +String url
    }

    Utilisateur <|-- Candidat
    Utilisateur <|-- Administratif
    Utilisateur <|-- Commercial

    Candidat "1" --> "1" DossierCandidature : possède
    DossierCandidature "1" --> "*" Document : contient
    
    Commercial "1" --> "*" HistoriqueEmail : envoie
    DossierCandidature "1" --> "*" HistoriqueEmail : concerne

    PieceJointeAuto "*" --> "*" HistoriqueEmail : est jointe à
```
