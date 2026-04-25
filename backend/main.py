import os
import json
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyD1ZnotoDNpP6sV7d3ns-dQmlfia8Q7G0k")
genai.configure(api_key=GEMINI_API_KEY)

class AnalyzeRequest(BaseModel):
    userId: str
    income: float
    rent: float
    food: float
    transport: float
    other: float
    city: str
    skills: str

@app.post("/api/analyze")
async def analyze_budget(request: AnalyzeRequest):
    prompt = f"""
Tu es un expert financier et un coach pour jeunes entrepreneurs.
Voici les données de l'utilisateur :
- Revenu mensuel : {request.income}
- Loyer : {request.rent}
- Nourriture : {request.food}
- Transport : {request.transport}
- Autres dépenses : {request.other}
- Ville : {request.city}
- Compétences : {request.skills}

Fournis une réponse STRICTEMENT en JSON avec la structure exacte suivante, sans aucun autre texte (ni backticks Markdown) :
{{
  "summary": {{
    "total_income": <le revenu total>,
    "total_expenses": <les dépenses totales>,
    "remaining": <le reste à vivre>
  }},
  "analysis": "<Texte d'analyse intelligente avec des conseils de réduction>",
  "saving_plan": "<Plan d'épargne sur 3 mois (texte détaillé)>",
  "business_ideas": [
    {{
      "title": "<Titre du business>",
      "description": "<Description du business (orienté Afrique, adapté à la ville ({request.city}))>"
    }},
    {{
      "title": "<Titre du business 2>",
      "description": "<Description du business 2>"
    }},
    {{
      "title": "<Titre du business 3>",
      "description": "<Description du business 3>"
    }}
  ],
  "recommendation": "<Une recommandation principale IA>"
}}
"""
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        text = response.text.replace("```json", "").replace("```", "").strip()
        result = json.loads(text)
        return result
    except Exception as e:
        return {"error": str(e), "raw": response.text if 'response' in locals() else ""}

# Serve static files (React build)
static_dir = os.path.join(os.path.dirname(__file__), "dist")
if not os.path.exists(static_dir):
    static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "dist")

if os.path.exists(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

