# 🎹 AI Classical Composer

A full-stack Generative AI application that uses Deep Learning to compose original classical piano melodies. Built with an **LSTM Neural Network**, **FastAPI**, and **React**.



## 🚀 Features
* **Deep Learning Inference:** Uses a stacked LSTM model trained on 3.7M+ notes from the MAESTRO dataset.
* **Creativity Control:** Adjustable 'Temperature' slider to control the randomness/originality of the compositions.
* **Real-time Web Audio:** High-fidelity piano synthesis using **Tone.js** and the Salamander Grand Piano samples.
* **Scalable Backend:** FastAPI-powered asynchronous endpoints for rapid sequence generation.

## 🧠 The AI Model
The core is a **Long Short-Term Memory (LSTM)** network, chosen for its ability to learn long-range dependencies in musical sequences.
* **Layers:** 2x LSTM (512 units) with Dropout (0.3) for regularization.
* **Dataset:** 1,200+ MIDI files (MAESTRO Dataset).
* **Technique:** Sliding window sequence prediction (Look-back of 100 notes).

## 🛠️ Tech Stack
- **Frontend:** React.js, Tone.js (Web Audio API), Tailwind CSS, Lucide Icons.
- **Backend:** Python, FastAPI, TensorFlow/Keras, Music21.
- **Deployment:** Optimized for Apple Silicon (Metal/MPS) GPU acceleration.

## 📦 Installation & Setup

### Backend
1. `cd backend`
2. `python3 -m venv venv && source venv/bin/activate`
3. `pip install -r requirements.txt`
4. `python3 main.py`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

---
*Developed as part of an exploration into Generative AI and Sequence Modeling.*