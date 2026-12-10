package com.studycore.english;

import android.view.View;
import android.widget.ProgressBar;

/** Small Java bridge for Android view setters used from Kotlin. */
public final class UiCompat {
    private UiCompat() {}

    public static void setVisibility(View view, int visibility) {
        view.setVisibility(visibility);
    }

    public static void setProgress(ProgressBar progressBar, int progress) {
        progressBar.setProgress(progress);
    }
}
