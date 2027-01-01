# Dream XI

Application web pour composer son onze de départ idéal en respectant un budget
et une formation. Elle sert de support à un pipeline CI/CD complet
(mini projet DevOps).

> Projet en cours de construction. Les joueurs sont réels (années 2010) ; les notes et les prix sont inventés pour le jeu.

## Architecture prévue

| Composant | Technologie | Dossier |
|---|---|---|
| Frontend | React | `frontend/` |
| Backend (API REST) | Node.js | `backend/` |
| Base de données | MySQL | conteneur dédié |
| Déploiement | Ansible + Docker Compose | `ansible/` |

Chaque composant s'exécute dans un conteneur Docker distinct.

## Lancer l'application

1. Copier `.env.example` vers `.env` et y choisir deux mots de passe.
2. Lancer `docker compose up -d --build`.
3. Ouvrir <http://127.0.0.1:8088>.

## Outils du pipeline

GitHub, GitHub Actions, Dependabot, Jenkins, Docker, Docker Compose,
SonarQube Cloud, Slack et Ansible.

## Webhook GitHub vers Jenkins

Jenkins tourne en local : ngrok lui transmet les webhooks de GitHub. La règle
`ngrok/webhook-only.yml` n'expose que `/github-webhook/`, le reste de Jenkins
est refusé. À lancer depuis la racine du projet :

```
ngrok http 8080 --traffic-policy-file ngrok/webhook-only.yml
```
