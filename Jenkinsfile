

pipeline {
    agent {
        docker {
            image 'mcr.microsoft.com/playwright:v1.42.0-jammy'
            args  '--user root'
        }
    }

    parameters {
        choice(
            name:         'BROWSER',
            choices:      ['chromium', 'firefox', 'webkit'],
            description:  'Target browser'
        )
        choice(
            name:         'ENV',
            choices:      ['staging', 'production'],
            description:  'Target environment'
        )
        string(
            name:         'TAGS',
            defaultValue: '@regression',
            description:  'Cucumber tags to execute'
        )
    }

    environment {
        NODE_VERSION = '20'
        HEADLESS     = 'true'
        CI           = 'true'
        BROWSER      = "${params.BROWSER}"
        ENV          = "${params.ENV}"

        // Jenkins Credentials (set in Jenkins → Manage Credentials)
        TEST_USER_EMAIL    = credentials('ebay-test-user-email')
        TEST_USER_PASSWORD = credentials('ebay-test-user-password')
        EBAY_APP_ID        = credentials('ebay-app-id')
    }

    options {
        timeout(time: 60, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.BRANCH_NAME} | Build: ${env.BUILD_NUMBER}"
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('automation-framework') {
                    sh 'npm ci'
                    sh 'npx playwright install --with-deps ${BROWSER}'
                }
            }
        }

        stage('Run Tests') {
            steps {
                dir('automation-framework') {
                    sh """
                        npx cucumber-js \\
                          --tags '${params.TAGS}' \\
                          --format json:reports/cucumber-report/cucumber-report.json \\
                          --format allure-cucumberjs/reporter:reports/allure-results
                    """
                }
            }
            post {
                always {
                    dir('automation-framework') {
                        // Generate Allure report
                        sh 'npx allure generate reports/allure-results --clean -o reports/allure-report || true'
                    }
                }
            }
        }
    }

    post {
        always {
            // Archive screenshots
            archiveArtifacts(
                artifacts:     'automation-framework/screenshots/**/*.png',
                allowEmptyArchive: true
            )

            // Publish Allure Report (requires Allure Jenkins Plugin)
            allure([
                reportBuildPolicy: 'ALWAYS',
                results:           [[path: 'automation-framework/reports/allure-results']]
            ])

            // Publish Cucumber HTML Report (requires Cucumber Reports Plugin)
            cucumber(
                fileIncludePattern: '**/cucumber-report.json',
                jsonReportDirectory: 'automation-framework/reports/cucumber-report'
            )
        }

        failure {
            emailext(
                subject: "FAILED: eBay QA Automation — Build #${env.BUILD_NUMBER}",
                body:    "Build failed. Check the Allure report: ${env.BUILD_URL}allure/",
                to:      'qa-team@company.com'
            )
        }

        success {
            echo "All tests passed. Allure report available at: ${env.BUILD_URL}allure/"
        }
    }
}
