# Placement Predictor

An end-to-end machine learning web app that estimates a student's campus placement chances from academic details. It covers the full pipeline: data exploration, model training and evaluation, a FastAPI prediction service, and a React frontend.

**Live demo:** https://placement-predictor-eight-sepia.vercel.app

> The API runs on Render's free tier, so the first prediction after a period of inactivity can take about a minute.

## Features

- Prediction form with 12 inputs (academic percentages, boards, stream, work experience, specialisation)
- Placement probability shown as a percentage with a visual progress bar
- REST API with automatic interactive docs (Swagger UI at `/docs`)
- Reproducible notebook covering EDA, preprocessing, model comparison and feature importance

## Tech Stack

| Layer | Tools |
|---|---|
| Data and ML | Python, pandas, scikit-learn, matplotlib, seaborn, Google Colab |
| Backend | FastAPI, Uvicorn, Pydantic, joblib |
| Frontend | React (Vite), Tailwind CSS |

## Dataset

[Campus Recruitment dataset](https://www.kaggle.com/) from Kaggle (Ben Roshan): 215 students, 15 columns, with a Placed / Not Placed target (148 placed, 67 not placed).

## Machine Learning Pipeline

1. **Exploration:** checked data types, missing values and class balance (69% Placed, 31% Not Placed).
2. **Preprocessing:** dropped `sl_no` (just an index) and `salary`. Salary is only known after a student is placed, so using it would be **data leakage**. Binary and categorical columns were one-hot encoded.
3. **Modelling:** compared Logistic Regression and Random Forest on a stratified 80/20 split, then with 5-fold stratified cross-validation.
4. **Final model:** Random Forest trained on all data and saved with `joblib`, along with the column order so the API can build inputs in exactly the same format.

## Results

5-fold stratified cross-validation (accuracy):

| Model | Mean | Std |
|---|---|---|
| Logistic Regression | 0.870 | 0.043 |
| Random Forest | 0.874 | 0.038 |

The two models perform about the same. The gap (0.4%) is far smaller than the fold-to-fold variation, so neither is clearly better on this dataset. Random Forest was chosen mainly because it provides feature importances.

**Most important features (Random Forest):**

| Feature | Importance |
|---|---|
| 10th percentage (`ssc_p`) | 0.293 |
| Degree percentage (`degree_p`) | 0.179 |
| 12th percentage (`hsc_p`) | 0.161 |
| MBA percentage (`mba_p`) | 0.110 |
| Employability test (`etest_p`) | 0.074 |

Academic scores account for roughly 82% of total importance. Work experience and gender had low importance.

## Limitations

- **Small dataset:** 215 students from one source, so results may not generalise to other colleges.
- **Weaker on the minority class:** on the 20% hold-out test split, Random Forest recalled only 62% of the Not Placed students (13 in total), while recalling 93% of the Placed ones.
- **Association, not causation:** feature importance shows what the model relies on, not what causes placement.
- Built for learning and portfolio purposes. It is not a real placement guarantee.

## Project Structure

```
placement-predictor/
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── requirements.txt
│   ├── placement_model.pkl      # trained Random Forest
│   └── model_columns.pkl        # feature order used in training
├── frontend/                    # React + Vite + Tailwind
├── placement_predictor.ipynb    # EDA, training, evaluation
├── Placement_Data_Full_Class.csv
└── README.md
```

## Run Locally

**Prerequisites:** Python 3.12, Node.js (LTS), Git.

> The saved model was trained with scikit-learn 1.6.1, so `requirements.txt` pins that version. Use a Python version supported by it (3.12 works).

### 1. Backend

```bash
git clone https://github.com/bhargaviakurathi27/placement-predictor.git
cd placement-predictor/backend
py -3.12 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`, with interactive docs at `http://127.0.0.1:8000/docs`.

### 2. Frontend

Open a second terminal:

```bash
cd placement-predictor/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Notebook

Open `placement_predictor.ipynb` in Google Colab, upload `Placement_Data_Full_Class.csv`, and run all cells.

## API Example

`POST /predict`

```json
{
  "ssc_p": 67, "hsc_p": 91, "degree_p": 58, "etest_p": 55, "mba_p": 58.8,
  "gender": "M", "ssc_b": "Others", "hsc_b": "Others", "hsc_s": "Commerce",
  "degree_t": "Sci&Tech", "workex": "No", "specialisation": "Mkt&HR"
}
```

Response:

```json
{
  "placed": true,
  "placement_probability": 78.0
}
```

(The probability value above is illustrative.)

## Future Improvements

- Train on a larger, more diverse dataset
- Handle class imbalance (class weights or resampling) to improve recall on Not Placed students
- Add model explanations per prediction (for example SHAP)
- Deploy backend and frontend and add the live link

## License

Open for learning and reference.
