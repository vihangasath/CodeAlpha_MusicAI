import React, { useState, useEffect } from 'react';
import * as Tone from 'tone';
import { Play, Music, Loader2, Volume2, Square } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [temperature, setTemperature] = useState(0.8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNote, setActiveNote] = useState("");

  // Setup the Piano Sampler (using high-quality recorded samples)
  const [sampler, setSampler] = useState(null);

  useEffect(() => {
    const newSampler = new Tone.Sampler({
      urls: {
        "C4": "C4.mp3",
        "D#4": "Ds4.mp3",
        "F#4": "Fs4.mp3",
        "A4": "A4.mp3",
      },
      // Increased release so the piano notes ring out naturally
      release: 2, 
      baseUrl: "https://tonejs.github.io/audio/salamander/",
    }).toDestination();

    // Set volume to 0 (which is the standard full volume in Tone.js)
    newSampler.volume.value = 0; 
    setSampler(newSampler);
  }, []);

  const startGeneration = async () => {
    // 1. Ensure the AudioContext is active (Browser Security)
    await Tone.start();
    console.log("Audio Context Started");

    if (!sampler) {
      console.error("Sampler not loaded yet!");
      return;
    }

    try {
      setLoading(true);
      setIsPlaying(true);
      
      // 2. Fetch from your backend (using the temperature state)
      const response = await fetch(`http://localhost:8000/generate?temp=${temperature}`);
      const data = await response.json();
      
      // 3. Reset the Transport (The 'Timeline')
      Tone.Transport.stop();
      Tone.Transport.cancel();
      Tone.Transport.seconds = 0;

      // 4. Schedule the sequence
      data.sequence.forEach((item) => {
        Tone.Transport.schedule((time) => {
          let noteToPlay = item.note;
          
          // If it's a chord (encoded as "note1 note2"), split into an array
          if (typeof noteToPlay === 'string' && noteToPlay.includes(' ')) {
            noteToPlay = noteToPlay.split(' ');
          }

          // Handle MIDI numbers (e.g., "60" -> "C4")
          if (!isNaN(noteToPlay) && !Array.isArray(noteToPlay)) {
            noteToPlay = Tone.Frequency(parseInt(noteToPlay), "midi").toNote();
          }

          // Trigger the sound
          // "2n" = Duration (Half Note)
          // time = When to play
          // 1 = Velocity (Maximum volume)
          sampler.triggerAttackRelease(noteToPlay, "2n", time, 1);
          
          // Update UI
          setActiveNote(Array.isArray(noteToPlay) ? noteToPlay.join(' ') : noteToPlay);
        }, item.time);
      });

      // 5. Start the 'Conductor'
      Tone.Transport.start();
      setLoading(false);

    } catch (error) {
      console.error("Backend Error:", error);
      alert("Backend connection failed. Is your Python server running?");
      setLoading(false);
      setIsPlaying(false);
    }
  };

  const stopMusic = () => {
    Tone.Transport.stop();
    setIsPlaying(false);
    setActiveNote("");
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <Music size={48} color="#60a5fa" />
        <h1 style={styles.title}>Classical AI Composer</h1>
        
        <div style={styles.controlGroup}>
          <div style={styles.labelRow}>
            <span>Predictable</span>
            <span>Experimental</span>
          </div>
          <input 
            type="range" min="0.2" max="1.5" step="0.1" 
            value={temperature} 
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            style={styles.slider}
          />
          <p style={styles.tempDisplay}>Creativity Level: {temperature}</p>
        </div>

        <div style={styles.buttonRow}>
          {!isPlaying ? (
            <button onClick={startGeneration} disabled={loading} style={styles.playBtn}>
              {loading ? <Loader2 style={styles.spin} /> : <Play fill="white" />}
              {loading ? 'AI is Thinking...' : 'Compose & Play'}
            </button>
          ) : (
            <button onClick={stopMusic} style={styles.stopBtn}>
              <Square fill="white" /> Stop Music
            </button>
          )}
        </div>

        {activeNote && (
          <div style={styles.noteDisplay}>
            <Volume2 size={20} /> Playing: <span style={{color: '#60a5fa', marginLeft: '5px'}}>{activeNote}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Simple internal styles to keep it clean
const styles = {
  container: { backgroundColor: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'system-ui' },
  card: { backgroundColor: '#1e293b', padding: '40px', borderRadius: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '400px' },
  title: { fontSize: '1.8rem', margin: '20px 0' },
  controlGroup: { width: '100%', marginBottom: '30px' },
  labelRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' },
  slider: { width: '100%', cursor: 'pointer' },
  tempDisplay: { textAlign: 'center', marginTop: '10px', color: '#60a5fa', fontWeight: 'bold' },
  buttonRow: { display: 'flex', gap: '10px' },
  playBtn: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#2563eb', border: 'none', color: 'white', padding: '15px 30px', borderRadius: '12px', fontSize: '1.1rem', cursor: 'pointer' },
  stopBtn: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#ef4444', border: 'none', color: 'white', padding: '15px 30px', borderRadius: '12px', fontSize: '1.1rem', cursor: 'pointer' },
  noteDisplay: { marginTop: '20px', fontSize: '1.2rem', display: 'flex', alignItems: 'center' },
  spin: { animation: 'spin 1s linear infinite' }
};

// Add this to your index.css for the loading spinner
// @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }