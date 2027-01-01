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
