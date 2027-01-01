# Dream XI

Application web pour composer son onze de départ idéal en respectant un budget
et une formation. Elle sert de support à un pipeline CI/CD complet
(mini projet DevOps).

> Projet en cours de construction. Les joueurs et les clubs sont fictifs.

## Architecture prévue

| Composant | Technologie | Dossier |
|---|---|---|
| Frontend | React | `frontend/` |
| Backend (API REST) | Node.js | `backend/` |
| Base de données | MySQL | conteneur dédié |
| Déploiement | Ansible + Docker Compose | `ansible/` |

Chaque composant s'exécute dans un conteneur Docker distinct.

## Outils du pipeline

GitHub, GitHub Actions, Dependabot, Jenkins, Docker, Docker Compose,
SonarQube Cloud, Slack et Ansible.
