"""
Smart Diabetes Prediction System — Dual-Algorithm ML Model
Uses Random Forest + XGBoost ensemble with Soft Voting for diabetes risk prediction.
"""
import sys
import json
import warnings
import numpy as np

warnings.filterwarnings('ignore')

# ─── Pima Indians Diabetes Dataset (embedded) ───
# Features: Pregnancies, Glucose, BloodPressure, SkinThickness, Insulin, BMI, DiabetesPedigreeFunction, Age
# Target: 0 = No Diabetes, 1 = Diabetes

RAW_DATA = [
    [6,148,72,35,0,33.6,0.627,50,1],[1,85,66,29,0,26.6,0.351,31,0],[8,183,64,0,0,23.3,0.672,32,1],
    [1,89,66,23,94,28.1,0.167,21,0],[0,137,40,35,168,43.1,2.288,33,1],[5,116,74,0,0,25.6,0.201,30,0],
    [3,78,50,32,88,31.0,0.248,26,1],[10,115,0,0,0,35.3,0.134,29,0],[2,197,70,45,543,30.5,0.158,53,1],
    [8,125,96,0,0,0.0,0.232,54,1],[4,110,92,0,0,37.6,0.191,30,0],[10,168,74,0,0,38.0,0.537,34,1],
    [10,139,80,0,0,27.1,1.441,57,0],[1,189,60,23,846,30.1,0.398,59,1],[5,166,72,19,175,25.8,0.587,51,1],
    [7,100,0,0,0,30.0,0.484,32,1],[0,118,84,47,230,45.8,0.551,31,1],[7,107,74,0,0,29.6,0.254,31,1],
    [1,103,30,38,83,43.3,0.183,33,0],[1,115,70,30,96,34.6,0.529,32,1],[3,126,88,41,235,39.3,0.704,27,0],
    [8,99,84,0,0,35.4,0.388,50,0],[7,196,90,0,0,39.8,0.451,41,1],[9,119,80,35,0,29.0,0.263,29,1],
    [11,143,94,33,146,36.6,0.254,51,1],[10,125,70,26,115,31.1,0.205,41,1],[7,147,76,0,0,39.4,0.257,43,1],
    [1,97,66,15,140,23.2,0.487,22,0],[13,145,82,19,110,22.2,0.245,57,0],[5,117,92,0,0,34.1,0.337,38,0],
    [5,109,75,26,0,36.0,0.546,60,0],[3,158,76,36,245,31.6,0.851,28,1],[3,88,58,11,54,24.8,0.267,22,0],
    [6,92,92,0,0,19.9,0.188,28,0],[10,122,78,31,0,27.6,0.512,45,0],[4,103,60,33,192,24.0,0.966,33,0],
    [11,138,76,0,0,33.2,0.420,35,0],[9,102,76,37,0,32.9,0.665,46,1],[2,90,68,42,0,38.2,0.503,27,1],
    [4,111,72,47,176,33.8,0.658,27,1],[3,180,64,25,70,34.0,0.271,26,0],[7,133,84,0,0,40.2,0.696,37,0],
    [7,106,92,18,0,22.7,0.235,48,0],[9,171,110,24,240,45.4,0.721,54,1],[7,159,64,0,0,27.4,0.294,40,0],
    [0,180,66,39,0,42.0,1.893,25,1],[1,146,56,0,0,29.7,0.564,29,0],[2,71,70,27,0,28.0,0.586,22,0],
    [7,103,66,32,0,39.1,0.344,31,1],[7,105,0,0,0,0.0,0.305,24,0],[1,103,80,11,82,19.4,0.491,22,0],
    [1,101,50,15,36,24.2,0.526,26,0],[5,88,66,21,23,24.4,0.342,30,0],[8,176,90,34,300,33.7,0.467,58,1],
    [7,150,66,42,342,34.7,0.718,42,0],[1,73,50,10,0,23.0,0.248,21,0],[7,187,68,39,304,37.7,0.254,41,1],
    [0,100,88,60,110,46.8,0.962,31,0],[0,146,82,0,0,40.5,1.781,44,0],[0,105,64,41,142,41.5,0.173,22,0],
    [2,84,0,0,0,0.0,0.304,21,0],[8,133,72,0,0,32.9,0.270,39,1],[5,44,62,0,0,25.0,0.587,36,0],
    [2,141,58,34,128,25.4,0.699,24,0],[7,114,66,0,0,32.8,0.258,42,1],[5,99,74,27,0,29.0,0.203,32,0],
    [0,109,88,30,0,32.5,0.855,38,1],[2,109,92,0,0,42.7,0.845,54,0],[1,95,66,13,38,19.6,0.334,25,0],
    [4,146,85,27,100,28.9,0.189,27,0],[2,100,66,20,90,32.9,0.867,28,1],[5,139,64,35,140,28.6,0.411,26,0],
    [13,126,90,0,0,43.4,0.583,42,1],[4,129,86,20,270,35.1,0.231,23,0],[1,79,75,30,0,32.0,0.396,22,0],
    [1,0,48,20,0,24.7,0.140,22,0],[7,62,78,0,0,32.6,0.391,41,0],[5,95,72,33,0,37.7,0.370,27,0],
    [0,131,0,0,0,43.2,0.270,26,1],[2,112,75,32,0,35.7,0.148,21,0],[3,113,44,13,0,22.4,0.140,22,0],
    [2,74,0,0,0,0.0,0.102,22,0],[7,83,78,26,71,29.3,0.767,36,0],[0,101,65,28,0,24.6,0.237,22,0],
    [5,137,108,0,0,48.8,0.227,37,1],[2,110,74,29,125,32.4,0.698,27,0],[13,106,72,54,0,36.6,0.178,45,0],
    [2,100,68,25,71,38.5,0.324,26,0],[15,136,70,32,110,37.1,0.153,43,1],[1,107,68,19,0,26.5,0.165,24,0],
    [1,80,55,0,0,19.1,0.258,21,0],[4,123,80,15,176,32.0,0.443,34,0],[7,81,78,40,48,46.7,0.261,42,0],
    [4,134,72,0,0,23.8,0.277,60,1],[2,142,82,18,64,24.7,0.761,21,0],[6,144,72,27,228,33.9,0.255,40,0],
    [2,92,62,28,0,31.6,0.130,24,0],[1,71,48,18,76,20.4,0.323,22,0],[6,93,50,30,64,28.7,0.356,23,0],
    [1,122,90,51,220,49.7,0.325,31,1],[1,163,72,0,0,39.0,1.222,33,1],[1,151,60,0,0,26.1,0.179,22,0],
    [0,125,96,0,0,22.5,0.262,21,0],[1,81,72,18,40,26.6,0.283,24,0],[2,85,65,0,0,39.6,0.930,27,0],
    [1,126,56,29,152,28.7,0.801,21,0],[1,96,122,0,0,22.4,0.207,27,0],[4,144,58,28,140,29.5,0.287,37,0],
    [3,83,58,31,18,34.3,0.336,25,0],[0,95,85,25,36,37.4,0.247,24,1],[3,171,72,33,135,33.3,0.199,24,1],
    [8,155,62,26,495,34.0,0.543,46,1],[1,89,76,34,37,31.2,0.192,23,0],[4,76,62,0,0,34.0,0.391,25,0],
    [7,160,54,32,175,30.5,0.588,39,1],[4,146,92,0,0,31.2,0.539,61,1],[5,124,74,0,0,34.0,0.220,38,1],
    [6,0,68,41,0,39.0,0.727,41,1],[1,128,88,39,110,36.5,1.057,37,1],[2,112,68,22,94,34.1,0.315,26,0],
    [10,179,70,0,0,35.1,0.200,37,0],[4,183,0,0,0,28.4,0.212,36,1],[1,71,62,0,0,21.8,0.416,26,0],
    [1,168,88,29,0,35.0,0.905,52,1],[0,117,0,0,0,33.8,0.932,44,0],[0,115,55,10,0,35.3,0.134,29,0],
    [0,101,62,0,0,21.9,0.336,25,0],[1,95,60,18,58,23.9,0.260,22,0],[0,117,66,31,188,30.8,0.493,22,0],
    [5,73,60,0,0,26.8,0.268,27,0],[4,96,56,17,49,20.8,0.340,26,0],[0,147,85,54,0,42.8,0.375,24,0],
    [0,117,80,31,53,45.2,0.089,24,0],[0,109,80,26,0,36.0,0.281,60,0],[2,158,90,0,0,31.6,0.805,66,1],
    [6,119,50,22,176,27.1,1.318,33,1],[2,100,64,23,0,29.7,0.368,21,0],[11,127,106,0,0,39.0,0.190,51,0],
    [3,116,74,15,105,26.3,0.107,24,0],[3,78,70,0,0,32.5,0.270,39,0],[4,118,70,0,0,44.5,0.904,26,0],
    [4,91,70,32,88,33.1,0.446,22,0],[9,123,70,44,94,33.1,0.374,40,0],[6,93,70,30,0,30.4,0.315,23,0],
    [3,138,78,0,0,33.2,0.803,35,0],[2,128,64,42,0,40.0,1.101,24,0],[0,102,52,0,0,25.1,0.078,21,0],
    [2,146,0,0,0,27.5,0.240,28,1],[10,101,86,37,0,45.6,1.136,38,1],[2,108,62,32,56,25.2,0.128,21,0],
    [3,122,68,0,0,35.0,0.408,29,0],[1,71,78,50,45,33.2,0.422,21,0],[13,106,70,0,0,34.2,0.251,52,0],
    [2,100,70,52,57,40.5,0.677,25,0],[7,106,60,24,0,26.5,0.296,29,1],[0,104,64,23,116,27.8,0.454,23,0],
    [5,114,74,0,0,24.9,0.744,57,0],[2,108,64,0,0,30.8,0.158,21,0],[8,126,88,36,108,38.5,0.349,49,0],
    [1,79,60,42,48,43.5,0.678,23,0],[1,112,80,45,132,34.8,0.217,24,0],[2,112,78,50,140,39.4,0.175,24,0],
    [0,132,78,0,0,32.4,0.393,21,0],[5,128,80,0,0,34.6,0.144,45,0],[4,94,65,22,0,24.7,0.148,21,0],
    [7,114,64,0,0,27.4,0.732,34,1],[0,102,78,40,90,34.5,0.238,24,0],[2,111,60,0,0,26.2,0.343,23,0],
    [1,128,82,17,183,27.5,0.115,22,0],[10,92,62,0,0,25.9,0.167,31,0],[13,104,72,0,0,31.2,0.465,38,1],
    [5,104,74,0,0,28.8,0.153,48,0],[2,94,76,18,66,31.6,0.649,23,0],[7,97,76,32,91,40.9,0.871,32,1],
    [1,100,74,12,46,19.5,0.149,28,0],[0,102,86,17,105,29.3,0.695,27,0],[4,128,70,0,0,34.3,0.303,24,0],
    [6,147,80,0,0,29.5,0.178,50,1],[4,90,0,0,0,28.0,0.610,31,0],[3,103,72,30,152,27.6,0.730,27,0],
    [2,157,74,35,440,39.4,0.134,30,0],[1,167,74,17,144,23.4,0.447,33,1],[0,179,50,36,159,37.8,0.455,22,1],
    [11,136,84,35,130,28.3,0.260,42,1],[0,107,60,25,0,26.4,0.133,23,0],[1,91,54,25,167,25.2,0.234,23,0],
    [1,117,60,23,106,33.8,0.466,27,0],[5,123,74,40,77,34.1,0.269,28,0],[2,120,54,0,0,26.8,0.455,27,0],
    [1,106,70,28,135,34.2,0.142,22,0],[2,155,52,27,540,38.7,0.240,25,1],[2,101,58,35,90,21.8,0.155,22,0],
    [1,120,80,48,200,38.9,1.162,41,0],[11,127,106,0,0,39.0,0.190,51,0],[3,80,82,31,70,34.2,1.292,27,1],
    [10,162,84,0,0,27.7,0.182,54,0],[1,199,76,43,0,42.9,1.394,22,1],[8,167,106,46,231,37.6,0.165,43,1],
    [9,145,80,46,130,37.9,0.637,40,1],[6,115,60,39,0,33.7,0.245,40,1],[1,112,80,45,132,34.8,0.217,24,0],
    [4,145,82,18,0,32.5,0.235,70,1],[10,111,70,27,0,27.5,0.141,40,1],[6,98,58,33,190,34.0,0.430,43,0],
    [9,154,78,30,100,30.9,0.164,45,0],[6,165,68,26,168,33.6,0.631,49,0],[1,99,58,10,0,25.4,0.551,21,0],
    [10,68,106,23,49,35.5,0.285,47,0],[3,123,100,35,240,57.3,0.880,22,0],[8,91,82,0,0,35.6,0.587,68,0],
    [6,195,68,0,0,30.9,0.328,31,1],[9,156,86,0,0,24.8,0.230,53,1],[0,93,60,25,92,28.7,0.532,22,0],
    [3,121,52,0,0,36.0,0.127,25,1],[2,101,58,17,265,24.2,0.614,23,0],[2,56,56,28,45,24.2,0.332,22,0],
    [0,162,76,56,100,53.2,0.759,25,1],[0,95,64,39,105,44.6,0.366,22,0],[4,125,80,0,0,32.3,0.536,27,1],
    [5,136,82,0,0,0.0,0.640,69,0],[2,129,74,26,205,33.2,0.591,25,0],[3,130,64,0,0,23.1,0.314,22,0],
    [1,107,50,19,0,28.3,0.181,29,0],[1,140,74,26,180,24.1,0.828,23,0],[1,144,82,46,180,46.1,0.335,46,1],
    [8,107,80,0,0,24.6,0.856,34,0],[13,158,114,0,0,42.3,0.257,44,1],[2,121,70,32,95,39.1,0.886,23,0],
    [7,129,68,49,125,38.5,0.439,43,1],[2,90,60,0,0,23.5,0.191,25,0],[7,142,90,24,480,30.4,0.128,43,1],
    [3,169,74,19,125,29.9,0.268,31,1],[0,99,0,0,0,25.0,0.253,22,0],[4,127,88,11,155,34.5,0.598,28,0],
    [4,118,70,0,0,44.5,0.904,26,0],[2,122,76,27,200,35.9,0.483,26,0],[6,125,78,31,0,27.6,0.565,49,1],
    [1,168,88,29,0,35.0,0.905,52,1],[2,129,0,0,0,38.5,0.304,41,0],[4,110,76,20,100,28.4,0.118,27,0],
    [6,80,80,36,0,39.8,0.177,28,0],[10,115,0,0,0,0.0,0.261,30,1],[2,127,46,21,335,34.4,0.176,22,0],
    [9,164,78,0,0,32.8,0.148,45,1],[2,93,64,32,160,38.0,0.674,23,1],[3,158,64,13,387,31.2,0.295,24,0],
    [5,126,78,27,22,29.6,0.439,40,0],[10,129,62,36,0,41.2,0.441,38,1],[0,134,58,20,291,26.4,0.352,21,0],
    [3,102,74,0,0,29.5,0.121,32,0],[7,187,50,33,392,33.9,0.826,34,1],[3,173,78,39,185,33.8,0.970,31,1],
    [10,94,72,18,0,23.1,0.595,56,0],[1,108,60,46,178,35.5,0.415,24,0],[5,97,76,27,0,35.6,0.378,52,1],
    [4,83,86,19,0,29.3,0.317,34,0],[1,114,66,36,200,38.1,0.289,21,0],[1,149,68,29,127,29.3,0.349,42,1],
    [5,117,86,30,105,39.1,0.251,42,0],[1,111,94,0,0,32.8,0.265,45,0],[4,112,78,40,0,39.4,0.236,38,0],
    [1,116,78,29,180,36.1,0.496,25,0],[0,141,84,26,0,32.4,0.433,22,0],[2,175,88,0,0,22.9,0.326,22,0],
    [2,92,52,0,0,30.1,0.141,22,0],[3,130,78,23,79,28.4,0.323,34,1],[8,120,86,0,0,28.4,0.259,22,1],
    [2,174,88,37,120,44.5,0.646,24,1],[2,106,56,27,165,29.0,0.426,22,0],[2,105,75,0,0,23.3,0.560,53,0],
    [4,95,60,32,0,35.4,0.284,28,0],[0,126,86,27,120,27.4,0.515,21,0],[8,65,72,23,0,32.0,0.600,42,0],
    [2,99,60,17,160,36.6,0.453,21,0],[1,102,74,0,0,39.5,0.293,42,1],[11,120,80,37,150,42.3,0.785,48,1],
    [3,102,44,20,94,30.8,0.400,26,0],[1,109,58,18,116,28.5,0.219,22,0],[9,140,94,0,0,32.7,0.734,45,1],
    [13,153,88,37,140,40.6,1.174,39,0],[12,100,84,33,105,30.0,0.488,46,0],[1,147,94,41,0,49.3,0.358,27,1],
    [1,81,74,41,57,46.3,1.096,32,0],[3,187,70,22,200,36.4,0.408,36,1],[6,162,62,0,0,24.3,0.178,50,1],
    [4,136,70,0,0,31.2,1.182,22,1],[1,121,78,39,74,39.0,0.261,28,0],[3,108,62,24,0,26.0,0.223,25,0],
    [0,181,88,44,510,43.3,0.222,26,1],[8,154,78,32,0,32.4,0.443,45,1],[1,128,48,45,194,40.5,0.613,24,1],
    [7,137,90,41,0,32.0,0.391,39,0],[0,123,72,0,0,36.3,0.258,52,1],[1,106,76,0,0,37.5,0.197,26,0],
    [6,190,92,0,0,35.5,0.278,66,1],[2,88,58,26,16,28.4,0.766,22,0],[9,170,74,31,0,44.0,0.403,43,1],
    [9,89,62,0,0,22.5,0.142,33,0],[10,101,76,48,180,32.9,0.171,63,0],[2,122,70,27,0,36.8,0.340,27,0],
    [5,121,72,23,112,26.2,0.245,30,0],[1,126,60,0,0,30.1,0.349,47,1],[1,93,70,31,0,30.4,0.315,23,0]
]

def get_recommendations(risk_level, prob, data):
    """Generate personalized recommendations based on risk level and input data."""
    recs = []
    prevention = []

    glucose = data.get('glucose', 0)
    bmi = data.get('bmi', 0)
    age = data.get('age', 0)
    bp = data.get('bloodPressure', 0)
    insulin = data.get('insulin', 0)

    # Glucose-based recommendations
    if glucose > 140:
        recs.append("⚠️ Your glucose level is high. Consult a doctor for HbA1c testing.")
        recs.append("🍽️ Follow a low-glycemic diet — avoid white bread, sugary drinks, and processed foods.")
        prevention.append("Monitor blood glucose levels daily with a glucometer.")
    elif glucose > 100:
        recs.append("📊 Your glucose is in the pre-diabetic range. Lifestyle changes can prevent progression.")
        prevention.append("Get fasting glucose checked every 3 months.")

    # BMI-based recommendations
    if bmi > 30:
        recs.append("⚖️ Your BMI indicates obesity. A 5-10% weight loss can significantly reduce diabetes risk.")
        prevention.append("Aim for 150 minutes of moderate exercise per week (walking, swimming, cycling).")
        prevention.append("Consider consulting a nutritionist for a personalized meal plan.")
    elif bmi > 25:
        recs.append("⚖️ You are overweight. Maintaining a healthy weight reduces diabetes risk by up to 58%.")
        prevention.append("Track daily calorie intake and aim for a balanced diet.")

    # Blood Pressure recommendations
    if bp > 90:
        recs.append("🩸 High blood pressure increases cardiovascular risk. Monitor it regularly.")
        prevention.append("Reduce sodium intake to less than 2,300 mg per day.")
        prevention.append("Practice stress-management techniques like meditation or yoga.")
    elif bp > 80:
        recs.append("🩸 Your blood pressure is slightly elevated. Keep monitoring.")

    # Age-based recommendations
    if age > 45:
        recs.append("👤 Age increases diabetes risk. Annual screening is recommended after 45.")
        prevention.append("Schedule regular comprehensive health check-ups every 6 months.")

    # Insulin-based recommendations
    if insulin > 200:
        recs.append("💉 High insulin levels may indicate insulin resistance.")
        prevention.append("Consider an insulin sensitivity test with your endocrinologist.")

    # General recommendations based on risk level
    if risk_level in ["High", "Very High"]:
        recs.append("🏥 Please consult an endocrinologist for comprehensive evaluation.")
        recs.append("💊 Discuss with your doctor whether metformin therapy is appropriate.")
        prevention.append("Join a diabetes prevention program in your area.")
        prevention.append("Keep a food diary to identify and eliminate sugar spikes.")
    elif risk_level == "Moderate":
        recs.append("🥗 Adopt the Mediterranean diet — rich in vegetables, whole grains, and lean proteins.")
        prevention.append("Walk at least 30 minutes daily after meals to regulate blood sugar.")
    else:
        recs.append("✅ Your risk is low! Maintain your current healthy lifestyle.")
        prevention.append("Continue regular exercise and balanced nutrition.")
        prevention.append("Get annual health screenings to stay proactive.")

    # Universal recommendations
    prevention.append("Stay hydrated — drink at least 8 glasses of water daily.")
    prevention.append("Get 7-8 hours of quality sleep every night.")
    prevention.append("Limit alcohol consumption and avoid smoking.")

    return recs, prevention


def predict(input_data):
    """Train ensemble model and make prediction."""
    from sklearn.ensemble import RandomForestClassifier, VotingClassifier
    from sklearn.preprocessing import StandardScaler
    from sklearn.model_selection import cross_val_score

    try:
        from xgboost import XGBClassifier
        has_xgboost = True
    except ImportError:
        from sklearn.ensemble import GradientBoostingClassifier
        has_xgboost = False

    data = np.array(RAW_DATA)
    X = data[:, :-1]
    y = data[:, -1]

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Build input feature vector
    features = np.array([[
        input_data.get('pregnancies', 0),
        input_data.get('glucose', 0),
        input_data.get('bloodPressure', 0),
        input_data.get('skinThickness', 0),
        input_data.get('insulin', 0),
        input_data.get('bmi', 0),
        input_data.get('diabetesPedigree', 0),
        input_data.get('age', 0)
    ]])
    features_scaled = scaler.transform(features)

    # ─── Model 1: Random Forest ───
    rf = RandomForestClassifier(n_estimators=200, max_depth=8, min_samples_split=5,
                                 min_samples_leaf=2, random_state=42)
    rf_scores = cross_val_score(rf, X_scaled, y, cv=5, scoring='accuracy')
    rf_accuracy = round(float(rf_scores.mean()) * 100, 2)

    # ─── Model 2: XGBoost (or fallback to GradientBoosting) ───
    if has_xgboost:
        xgb = XGBClassifier(n_estimators=200, max_depth=5, learning_rate=0.1,
                             subsample=0.8, colsample_bytree=0.8,
                             use_label_encoder=False, eval_metric='logloss',
                             random_state=42, verbosity=0)
        xgb_name = "XGBoost"
    else:
        xgb = GradientBoostingClassifier(n_estimators=200, max_depth=5,
                                          learning_rate=0.1, random_state=42)
        xgb_name = "Gradient Boosting"

    xgb_scores = cross_val_score(xgb, X_scaled, y, cv=5, scoring='accuracy')
    xgb_accuracy = round(float(xgb_scores.mean()) * 100, 2)

    # ─── Ensemble: Soft Voting Classifier ───
    ensemble = VotingClassifier(
        estimators=[('rf', rf), ('xgb', xgb)],
        voting='soft',
        weights=[rf_accuracy, xgb_accuracy]  # Weight by accuracy
    )
    ensemble.fit(X_scaled, y)

    # Get ensemble prediction
    prediction = ensemble.predict(features_scaled)[0]
    probabilities = ensemble.predict_proba(features_scaled)[0]
    diabetes_prob = round(float(probabilities[1]) * 100, 2)

    # Determine severity
    if diabetes_prob < 25:
        risk_level = "Low"
        severity_score = round(diabetes_prob / 25 * 3, 1)
    elif diabetes_prob < 50:
        risk_level = "Moderate"
        severity_score = round(3 + (diabetes_prob - 25) / 25 * 2.5, 1)
    elif diabetes_prob < 75:
        risk_level = "High"
        severity_score = round(5.5 + (diabetes_prob - 50) / 25 * 2.5, 1)
    else:
        risk_level = "Very High"
        severity_score = round(8 + (diabetes_prob - 75) / 25 * 2, 1)

    severity_score = min(severity_score, 10)

    # Determine best model
    model_scores = {
        "Random Forest": rf_accuracy,
        xgb_name: xgb_accuracy
    }
    best_model = max(model_scores, key=model_scores.get)

    # Get personalized recommendations
    recs, prevention = get_recommendations(risk_level, diabetes_prob, input_data)

    return {
        "prediction": int(prediction),
        "probability": diabetes_prob,
        "risk_level": risk_level,
        "severity_score": severity_score,
        "model_scores": model_scores,
        "best_model": best_model,
        "ensemble_method": "Soft Voting Classifier",
        "recommendations": recs,
        "prevention_methods": prevention
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input data provided"}))
        sys.exit(1)

    try:
        input_data = json.loads(sys.argv[1])
        result = predict(input_data)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
