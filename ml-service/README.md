# CampusConnect ML Service

FastAPI microservice for a placement-chance *teaching demonstration*. It trains a Random Forest on synthetic data, saves `models/placement-v1.joblib` and metadata, validates requests with Pydantic, logs each prediction, supports batch inference and a basic mean-shift drift check.

```bash
python -m venv .venv
# activate the environment, then:
pip install -r requirements-dev.txt
python train.py
uvicorn main:app --reload --port 8000
pytest
```

Docs: http://localhost:8000/docs. Features: `cgpa`, `internships`, `projects`, `coding_score`.

This is not a calibrated probability or a real placement model. Synthetic data and model outputs must not be used to make decisions about real people. The drift endpoint is a teaching example, not a complete PSI or concept-drift monitoring system.
