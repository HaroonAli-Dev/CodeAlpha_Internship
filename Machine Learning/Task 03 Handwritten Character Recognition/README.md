# Task 3: Handwritten Character Recognition

## Objective
Identify handwritten characters or alphabets.

## Approach
This project leverages Image Processing and Deep Learning to recognize handwritten digits. We use a 2D Convolutional Neural Network (CNN) designed for extracting spatial features from images. 

### Dataset
- **MNIST Dataset**: A large database of handwritten digits (0-9) that comes pre-packaged with TensorFlow/Keras. No manual downloading is required! 
*(Note: Can be easily swapped with the EMNIST dataset for alphabetical characters by installing the `emnist` library).*

### Model Architecture
- **Conv2D** layers with ReLU activation for feature extraction.
- **MaxPooling2D** for spatial dimensionality reduction.
- **Dropout** layers to prevent overfitting.
- **Dense** layers for final softmax classification.

## Files
- `handwritten_character_recognition.ipynb`: The main Jupyter Notebook for dataset loading, CNN building, training, and predicting on test images.

## Usage
Open `handwritten_character_recognition.ipynb` in your preferred Jupyter environment (like Anaconda) and run all cells.
