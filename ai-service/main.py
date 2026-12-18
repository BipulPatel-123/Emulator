"""Private, synthetic-data teaching service."""
import re
import numpy as np
from fastapi import FastAPI
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error

app = FastAPI()

@app.post('/chat')
def chat(body: dict):
    faq = body['faq']
    tokens = set(re.findall(r'[^\s?.,।]+', body['question'].lower()))
    keys, answer = max(faq, key=lambda item: len(tokens.intersection(item[0].split())))
    if not tokens.intersection(keys.split()):
        answer = 'Hospital navigation only. Ask about booking or reports. केवल अस्पताल संबंधी जानकारी।'
    return dict(answer=answer, mode='Hospital FAQ')

@app.post('/draft')
def draft(body: dict):
    lines = re.split(r'(?<=[.!?।])\s+|\n+', body['text'])
    lines = [line for line in lines if line.strip()]
    matrix = TfidfVectorizer(analyzer='char', ngram_range=(1, 4)).fit_transform(lines)
    scores = np.asarray(matrix @ matrix.mean(axis=0).T).ravel()
    indices = sorted(scores.argsort()[-3:])
    return dict(answer=' '.join(lines[i] for i in indices), mode='TF-IDF extract • verify against original PDF')

@app.post('/forecast')
def forecast(body: dict):
    rng = np.random.default_rng(42)
    hour = np.tile(np.arange(24), 60).reshape(-1, 1)
    expected = 1 + 18*np.exp(-((hour.ravel()-11)/2)**2) + 11*np.exp(-((hour.ravel()-16)/2)**2)
    visits = rng.poisson(expected)
    model = RandomForestRegressor(n_estimators=25, random_state=42)
    model.fit(hour[:1200], visits[:1200])
    error = mean_absolute_error(visits[1200:], model.predict(hour[1200:]))
    demand = []
    for sales in body['series']:
        # Fit the weekly pattern for the past four weeks.
        demand_model = RandomForestRegressor(n_estimators=25, random_state=42)
        demand_model.fit((np.arange(28)%7).reshape(-1,1), sales)
        demand.append(int(np.ceil(demand_model.predict(np.arange(7).reshape(-1,1)).sum())))
    return dict(hours=model.predict(hour[:24]).round().astype(int).tolist(), demand=demand,
                mode=f'Synthetic day • held-out MAE {error:.2f} visits/hour on 10 simulated days. Not calibrated for hospital use.')