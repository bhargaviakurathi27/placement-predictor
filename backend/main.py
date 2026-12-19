from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd

app = FastAPI(title="Placement Predictor API")

# Lets the React frontend call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("placement_model.pkl")
columns = joblib.load("model_columns.pkl")


class Student(BaseModel):
    ssc_p: float
    hsc_p: float
    degree_p: float
    etest_p: float
    mba_p: float
    gender: str          # "M" or "F"
    ssc_b: str           # "Central" or "Others"
    hsc_b: str           # "Central" or "Others"
    hsc_s: str           # "Commerce", "Science", "Arts"
    degree_t: str        # "Comm&Mgmt", "Sci&Tech", "Others"
    workex: str          # "Yes" or "No"
    specialisation: str  # "Mkt&HR" or "Mkt&Fin"


@app.get("/")
def home():
    return {"message": "Placement Predictor API is running"}


@app.post("/predict")
def predict(s: Student):
    row = {
        "ssc_p": s.ssc_p,
        "hsc_p": s.hsc_p,
        "degree_p": s.degree_p,
        "etest_p": s.etest_p,
        "mba_p": s.mba_p,
        "gender_M": s.gender == "M",
        "ssc_b_Others": s.ssc_b == "Others",
        "hsc_b_Others": s.hsc_b == "Others",
        "hsc_s_Commerce": s.hsc_s == "Commerce",
        "hsc_s_Science": s.hsc_s == "Science",
        "degree_t_Others": s.degree_t == "Others",
        "degree_t_Sci&Tech": s.degree_t == "Sci&Tech",
        "workex_Yes": s.workex == "Yes",
        "specialisation_Mkt&HR": s.specialisation == "Mkt&HR",
    }
    X = pd.DataFrame([row])[columns]   # same column order as training
    prob = float(model.predict_proba(X)[0][1])
    return {
        "placed": prob >= 0.5,
        "placement_probability": round(prob * 100, 1),
    }