package com.sciencekingdom.valence;

import android.media.AudioManager;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // the hardware volume keys always adjust game (media) volume, even between sounds
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
    }
}
