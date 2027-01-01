pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }

    triggers {
        // Déclenché par le webhook GitHub
        githubPush()
    }

    environment {
        APP_VERSION = "1.0.${env.BUILD_NUMBER}"
        IMAGE = 'achraf22dev/dream-xi'
    }

    stages {
        stage('Vérification des outils') {
            steps {
                sh 'git log -1 --oneline'
                sh 'docker version --format "Docker {{.Server.Version}}"'
                sh 'docker compose version'
                sh 'ansible --version'
            }
        }

        stage('Tests') {
            parallel {
                stage('Backend') {
                    steps {
                        sh 'sh ci/test-backend.sh'
                    }
                }
                stage('Frontend') {
                    steps {
                        sh 'sh ci/test-frontend.sh'
                    }
                }
            }
        }

        stage('Analyse SonarQube Cloud') {
            steps {
                // Le scanner tourne dans son propre conteneur et lit le workspace de Jenkins
                withCredentials([string(credentialsId: 'sonarcloud-token', variable: 'SONAR_TOKEN')]) {
                    sh '''
                        docker run --rm \
                            --volumes-from "$(hostname)" \
                            -w "$WORKSPACE" \
                            -e SONAR_TOKEN \
                            -v dream-xi-sonar-home:/opt/sonar-scanner/.sonar \
                            sonarsource/sonar-scanner-cli:11
                    '''
                }
            }
        }

        stage('Construction des images') {
            steps {
                sh 'docker build --build-arg APP_VERSION="$APP_VERSION" -t "$IMAGE-backend:$APP_VERSION" backend'
                sh 'docker build -t "$IMAGE-frontend:$APP_VERSION" frontend'
            }
        }

        stage('Publication sur Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'HUB_USER', passwordVariable: 'HUB_TOKEN')]) {
                    // Connexion dans un dossier temporaire : rien ne reste dans Jenkins
                    sh '''
                        export DOCKER_CONFIG="$(mktemp -d)"
                        trap 'rm -rf "$DOCKER_CONFIG"' EXIT
                        echo "$HUB_TOKEN" | docker login -u "$HUB_USER" --password-stdin
                        docker push "$IMAGE-backend:$APP_VERSION"
                        docker push "$IMAGE-frontend:$APP_VERSION"
                    '''
                }
            }
        }

        stage('Configuration du serveur (Ansible)') {
            steps {
                withCredentials([string(credentialsId: 'kali-sudo-password', variable: 'KALI_SUDO_PASSWORD')]) {
                    dir('ansible') {
                        sh 'ansible-playbook setup.yml'
                    }
                }
            }
        }

        stage('Déploiement (Ansible)') {
            steps {
                withCredentials([string(credentialsId: 'kali-sudo-password', variable: 'KALI_SUDO_PASSWORD')]) {
                    dir('ansible') {
                        sh 'ansible-playbook deploy.yml -e app_version="$APP_VERSION"'
                    }
                }
            }
        }
    }

    post {
        success {
            slackSend color: 'good', message: "Dream XI ${env.APP_VERSION} est en ligne : http://127.0.0.1:8090 (build #${env.BUILD_NUMBER}, ${env.BUILD_URL})"
        }
        failure {
            slackSend color: 'danger', message: "Dream XI : build #${env.BUILD_NUMBER} en échec, voir ${env.BUILD_URL}console"
        }
    }
}
