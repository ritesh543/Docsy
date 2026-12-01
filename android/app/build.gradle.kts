plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val releaseStore = providers.environmentVariable("DOCSY_KEYSTORE").orNull
val releasePassword = providers.environmentVariable("DOCSY_KEYSTORE_PASSWORD").orNull
val releaseAlias = providers.environmentVariable("DOCSY_KEY_ALIAS").orNull
val releaseKeyPassword = providers.environmentVariable("DOCSY_KEY_PASSWORD").orNull
val signRelease = listOf(releaseStore, releasePassword, releaseAlias, releaseKeyPassword).all { !it.isNullOrBlank() }

android {
    namespace = "com.xasri.docsy"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.xasri.docsy"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "0.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    if (signRelease) {
        signingConfigs.create("docsyRelease") {
            storeFile = file(requireNotNull(releaseStore))
            storePassword = releasePassword
            keyAlias = releaseAlias
            keyPassword = releaseKeyPassword
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
        }
        release {
            isMinifyEnabled = false
            if (signRelease) signingConfig = signingConfigs.getByName("docsyRelease")
        }
    }

    sourceSets.getByName("main") {
        assets.srcDir(rootProject.file("../web-build"))
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures { compose = true }
    packaging {
        resources {
            merges += setOf("META-INF/LICENSE", "META-INF/LICENSE.txt", "META-INF/NOTICE", "META-INF/NOTICE.txt")
        }
    }
}

kotlin { jvmToolchain(17) }

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.06.01"))
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.9.1")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("com.tom-roush:pdfbox-android:2.0.27.0")
    androidTestImplementation("androidx.test:core-ktx:1.6.1")
    androidTestImplementation("androidx.test.ext:junit-ktx:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
}

tasks.named("preBuild") {
    doFirst {
        check(rootProject.file("../web-build/Docsy.html").isFile) {
            "Run python3 scripts/bundle.py from the source directory to prepare the Docsy assets."
        }
    }
}
