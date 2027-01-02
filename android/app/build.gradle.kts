plugins {
    id("com.android.application")
}

android {
    namespace = "com.holdandhustle.game"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.holdandhustle.game"
        minSdk = 24
        targetSdk = 34
        versionCode = 13
        versionName = "10.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
}
