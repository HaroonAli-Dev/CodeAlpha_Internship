# Task 4: Disease Prediction from Medical Data

## Objective
Predict the possibility of diseases based on patient data.

## Approach
This project applies classification techniques to structured medical datasets to diagnose diseases based on numerical symptoms and test results. We compare multiple machine learning algorithms to find the most accurate predictor.

### Dataset
- **Breast Cancer Wisconsin (Diagnostic) Dataset**: A standard dataset loaded directly from `sklearn.datasets` (originally from the UCI ML Repository). 

### Algorithms Evaluated
- Logistic Regression
- Support Vector Machine (SVM)
- Random Forest
- XGBoost

## Files
- `disease_prediction.ipynb`: The main Jupyter Notebook containing the code for loading data, scaling features, training multiple models, comparing metrics (Accuracy, F1-Score), and visualizing feature importance.

## Usage
Open `disease_prediction.ipynb` in your preferred Jupyter environment (like Anaconda) and run all cells.
