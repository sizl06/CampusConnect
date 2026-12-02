"""Train, evaluate and persist a small synthetic-data demonstration model."""
from pathlib import Path
import json
import joblib
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import train_test_split
from data import FEATURES, make_data
OUT=Path('models'); OUT.mkdir(exist_ok=True)
X,y=make_data(); X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.2,random_state=42,stratify=y)
model=RandomForestClassifier(n_estimators=180,max_depth=6,min_samples_leaf=4,random_state=42,class_weight='balanced')
model.fit(X_train,y_train); probs=model.predict_proba(X_test)[:,1]
metrics={'accuracy':round(float(accuracy_score(y_test,model.predict(X_test))),4),'roc_auc':round(float(roc_auc_score(y_test,probs)),4)}
# Simple release quality gate: do not publish a model with near-random discrimination.
if metrics['roc_auc'] < 0.65: raise RuntimeError(f'Model failed quality gate: {metrics}')
joblib.dump(model,OUT/'placement-v1.joblib')
metadata={'model_version':'v1','algorithm':'RandomForestClassifier','features':FEATURES,'metrics':metrics,'sklearn_version':sklearn.__version__,'training_rows':len(X_train),'data':'synthetic teaching data; not for real decisions'}
(OUT/'metadata.json').write_text(json.dumps(metadata,indent=2))
print(json.dumps(metadata,indent=2))
