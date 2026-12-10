package com.studycore.english;

import android.view.View;
import android.widget.ProgressBar;

/** Small Java bridge for Android view setters used from Kotlin. */
public final class UiCompat {
    private UiCompat() {}

    public static void changeVisibility(View view, int visibility) {
        view.changeVisibility(visibility);
    }

    public static void updateProgress(ProgressBar progressBar, int progress) {
        progressBar.updateProgress(progress);
    }
}
