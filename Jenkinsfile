pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timestamps()
        timeout(time: 15, unit: 'MINUTES')
    }

    triggers {
        // Déclenché par le webhook GitHub
        githubPush()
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

        stage('Configuration du serveur (Ansible)') {
            steps {
                withCredentials([string(credentialsId: 'kali-sudo-password', variable: 'KALI_SUDO_PASSWORD')]) {
                    dir('ansible') {
                        sh 'ansible-playbook setup.yml'
                    }
                }
            }
        }
    }

    post {
        success {
            slackSend color: 'good', message: "Dream XI : build #${env.BUILD_NUMBER} réussi"
        }
        failure {
            slackSend color: 'danger', message: "Dream XI : build #${env.BUILD_NUMBER} en échec"
        }
    }
}
