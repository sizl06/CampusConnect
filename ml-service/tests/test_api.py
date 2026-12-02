from fastapi.testclient import TestClient
from main import app
client=TestClient(app)
GOOD={'cgpa':8.2,'internships':2,'projects':4,'coding_score':75}
def test_health():
    r=client.get('/health'); assert r.status_code==200 and r.json()['model_loaded']
def test_predict_shape():
    r=client.post('/predict',json=GOOD); assert r.status_code==200
    body=r.json(); assert 0<=body['probability']<=1; assert body['features']==['cgpa','internships','projects','coding_score']
def test_invalid_cgpa_rejected(): assert client.post('/predict',json={**GOOD,'cgpa':15}).status_code==422
def test_missing_feature_rejected(): assert client.post('/predict',json={k:v for k,v in GOOD.items() if k!='projects'}).status_code==422
def test_batch():
    r=client.post('/predict/batch',json={'records':[GOOD,{**GOOD,'cgpa':9.5}]}); assert r.status_code==200 and r.json()['count']==2
def test_drift_endpoint():
    r=client.post('/drift/check',json={'records':[GOOD,GOOD]}); assert r.status_code==200 and 'data_drift_detected' in r.json()
