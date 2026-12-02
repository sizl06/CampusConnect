"""Synthetic teaching data only. This is not representative of real students."""
import numpy as np
FEATURES = ['cgpa', 'internships', 'projects', 'coding_score']
def make_data(n=1800, seed=42, drift=False):
    rng=np.random.default_rng(seed)
    cgpa=rng.normal(6.4 if drift else 7.5,1.0,n)
    internships=rng.poisson(0.3 if drift else 1.0,n)
    projects=rng.poisson(3.0,n)
    coding=rng.normal(52 if drift else 65,17,n)
    cgpa=np.round(np.clip(cgpa,4,10),2); internships=np.clip(internships,0,5); projects=np.clip(projects,0,12); coding=np.round(np.clip(coding,0,100),1)
    score=0.6*(cgpa-7.0)+0.3*internships+0.05*projects+0.035*(coding-50)+2.5*((coding>55)&(projects>=3))+2.0*((internships>=1)&(cgpa>7.2))-2.5*(cgpa<6.2)
    probability=1/(1+np.exp(-score)); y=(rng.random(n)<probability).astype(int)
    return np.column_stack([cgpa,internships,projects,coding]),y
