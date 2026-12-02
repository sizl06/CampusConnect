from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
import json, os, time
import joblib
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from data import FEATURES, make_data
MODEL=None; META={}; TRAIN_STATS={}
class StudentInput(BaseModel):
    cgpa: float = Field(ge=0, le=10)
    internships: int = Field(ge=0, le=10)
    projects: int = Field(ge=0, le=20)
    coding_score: float = Field(ge=0, le=100)
class BatchInput(BaseModel): records: list[StudentInput] = Field(min_length=1, max_length=500)
@asynccontextmanager
async def lifespan(app):
    global MODEL,META,TRAIN_STATS
    if not Path('models/placement-v1.joblib').exists():
        import train  # creates the artifact on first local run
    MODEL=joblib.load('models/placement-v1.joblib'); META=json.loads(Path('models/metadata.json').read_text())
    X,_=make_data(2000,seed=42)
    TRAIN_STATS={name:{'mean':float(np.mean(X[:,i])),'std':float(np.std(X[:,i]))} for i,name in enumerate(FEATURES)}
    yield
app=FastAPI(title='CampusConnect Placement ML Service',version='1.0.0',lifespan=lifespan,description='Synthetic-data teaching demo only; not a real placement assessment.')
origins=os.getenv('CORS_ORIGINS','http://localhost:5173,http://localhost:8080').split(',')
app.add_middleware(CORSMiddleware,allow_origins=[x.strip() for x in origins],allow_credentials=False,allow_methods=['GET','POST'],allow_headers=['*'])
def score(item: StudentInput):
    started=time.perf_counter(); values=[item.cgpa,item.internships,item.projects,item.coding_score]
    probability=float(MODEL.predict_proba([values])[0][1]); latency=round((time.perf_counter()-started)*1000,2)
    record={'time':datetime.now(timezone.utc).isoformat(),'model_version':os.getenv('MODEL_VERSION',META.get('model_version','v1')),'inputs':item.model_dump(),'probability':round(probability,4),'latency_ms':latency}
    target=os.getenv('PREDICTION_LOG','predictions.jsonl')
    line=json.dumps(record)
    if target=='stdout': print(line,flush=True)
    else:
        with open(target,'a',encoding='utf-8') as f: f.write(line+'\n')
    return record
@app.get('/health')
def health(): return {'status':'ok','model_loaded':MODEL is not None,'model_version':os.getenv('MODEL_VERSION',META.get('model_version','v1'))}
@app.get('/model-info')
def model_info(): return META
@app.post('/predict')
def predict(item: StudentInput):
    result=score(item); return {**result,'features':FEATURES,'notice':'Synthetic teaching model output; not a real placement probability.'}
@app.post('/predict/batch')
def predict_batch(batch: BatchInput): return {'count':len(batch.records),'predictions':[score(x) for x in batch.records]}
@app.post('/drift/check')
def drift_check(records: BatchInput):
    matrix=np.array([[r.cgpa,r.internships,r.projects,r.coding_score] for r in records.records],dtype=float); report={}
    for i,name in enumerate(FEATURES):
        mean=float(matrix[:,i].mean()); baseline=TRAIN_STATS[name]['mean']; std=max(TRAIN_STATS[name]['std'],1e-6)
        z=abs(mean-baseline)/std; report[name]={'observed_mean':round(mean,3),'training_mean':round(baseline,3),'mean_shift_std':round(z,3),'flag':z>1.0}
    return {'data_drift_detected':any(x['flag'] for x in report.values()),'features':report,'note':'Basic mean-shift signal for teaching; not a production PSI implementation.'}
