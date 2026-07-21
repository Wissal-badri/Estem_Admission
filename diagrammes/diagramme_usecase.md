# Diagramme des Cas d'Utilisation (Use Case)

Ce diagramme illustre les interactions entre les différents acteurs (Candidat, Administratif, Commercial) et la plateforme ESTEM.

```mermaid
flowchart LR
    C((Candidat))
    A((Admin))
    Com((Commercial))
    EVA((E.V.A))

    subgraph ESTEM [Plateforme d'Admission ESTEM]
        direction TB
        UC_Chat([Discuter avec l'assistant])
        UC_Auth([S'authentifier])
        UC_Postuler([Déposer une candidature])
        UC_Suivi([Suivre sa candidature])
        UC_Admin([Gérer les dossiers administratifs])
        UC_Reponse([Envoyer la décision finale])
    end

    C --> UC_Chat
    C --> UC_Auth
    C --> UC_Postuler
    C --> UC_Suivi
    
    EVA --> UC_Chat
    
    A --> UC_Auth
    A --> UC_Admin
    
    Com --> UC_Auth
    Com --> UC_Reponse
```
