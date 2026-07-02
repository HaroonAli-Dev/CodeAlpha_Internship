# Task 2: Emotion Recognition from Speech

## Objective
Recognize human emotions (e.g., happy, angry, sad) from speech audio.

## Approach
This project applies deep learning and speech signal processing to classify emotions from audio files. Mel-Frequency Cepstral Coefficients (MFCCs) are extracted from audio clips, which are then passed into a 1D Convolutional Neural Network (CNN).

### Dataset
This code is designed to work with the **RAVDESS** or **TESS** datasets. 
If the dataset is missing from the `dataset/` directory, the notebook has a fallback mechanism to generate synthetic MFCC features so you can verify the CNN code works.

### Key Libraries
- `librosa`: For extracting MFCC features from `.wav` files.
- `tensorflow.keras`: For building and training the CNN model.

## Files
- `emotion_recognition.ipynb`: The main Jupyter Notebook containing the code for feature extraction, CNN model building, and evaluation.
- `dataset/`: (Create this folder) Drop your downloaded RAVDESS/TESS `.wav` files here for actual emotion recognition.

## Usage
Open `emotion_recognition.ipynb` in your preferred Jupyter environment (like Anaconda) and run all cells.
