import os
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai
from mangum import Mangum

# Absolute system path settings for Serverless Lambda Environments
base_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(base_dir, ".env")

if os.path.exists(env_path):
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

# Secure Client Handshake Configuration
API_KEY = os.getenv("GEMINI_API_KEY")

# Fallback token for Vercel production build phase checks to prevent initialization crashes
if not API_KEY:
    API_KEY = "TEMPORARY_BUILD_BYPASS_TOKEN"

genai.configure(api_key=API_KEY)

# 🔥 UNIVERSAL AUTOMATIC FALLBACK MODEL MATRIX
try:
    MODEL_NAME = 'gemini-2.5-flash'
    model = genai.GenerativeModel(MODEL_NAME)
    model.generate_content("ping", generation_config={"max_output_tokens": 1})
except Exception:
    try:
        MODEL_NAME = 'gemini-1.5-flash'
        model = genai.GenerativeModel(MODEL_NAME)
        model.generate_content("ping", generation_config={"max_output_tokens": 1})
    except Exception:
        MODEL_NAME = 'gemini-pro'
        model = genai.GenerativeModel(MODEL_NAME)

print(f"🚀 LawBuddy System loaded and locked model: {MODEL_NAME}")

app = FastAPI(title="LawBuddy - AI Legal Companion")

# Cross-Origin Resource Sharing (CORS) setup for secure data transmission
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Vercel Serverless environment directory definitions
static_dir = os.path.join(base_dir, "static")
templates_dir = os.path.join(base_dir, "templates")

if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

templates = Jinja2Templates(directory=templates_dir)

# --- DATA TRANSITION SCHEMAS ---
class QueryModel(BaseModel):
    text: str

class DraftModel(BaseModel):
    issue: str
    party_details: str

class ConsultModel(BaseModel):
    matter: str
    answers: list = []

# --- MULTI PAGE TEMPLATE VIEW ROUTERS ---
@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/consult", response_class=HTMLResponse)
async def read_consult(request: Request):
    return templates.TemplateResponse("consult.html", {"request": request})

# --- API CORE LOGIC ENDPOINTS ---

# 1. Know Your Rights Chatbot API
@app.post("/api/rights")
async def get_rights(data: QueryModel):
    if not data.text.strip():
        return JSONResponse(status_code=400, content={"detail": "Input query payload is empty."})
        
    prompt = f"""
    You are LawBuddy Chatbot. Provide a highly concise, brief legal summary based on Indian Law. 
    Do not give long advice. Directly match the query to specific Articles/Sections.
    CRITICAL: Do not use any asterisks, stars (like **, ***, ###), or markdown for headings. Use raw uppercase words instead.
    
    User Query: {data.text}
    
    Format strictly as:
    YOUR LEGAL RIGHTS:
    - (Short point)
    
    APPLICABLE ARTICLES AND SECTIONS:
    - (Act name, Section/Article Number - Brief 1-line reason)
    
    IMMEDIATE NEXT STEP:
    - (Short 1-line action)
    """
    try:
        response = model.generate_content(prompt)
        if not response or not hasattr(response, 'text') or not response.text:
            raise ValueError("Empty or invalid context parameters returned.")
        return {"response": response.text}
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": f"Gemini API Engine Error: {str(e)}"})

# 2. Document Template Letter Notice Drafting API
@app.post("/api/draft")
async def draft_letter(data: DraftModel):
    if not data.issue.strip():
        return JSONResponse(status_code=400, content={"detail": "Dispute details description is blank."})
        
    prompt = f"""
    Draft a formal, concise legal letter or notice skeleton based on this data. Do not use asterisks or markdown formatting.
    Context: {data.issue}
    Details: {data.party_details}
    """
    try:
        response = model.generate_content(prompt)
        return {"draft": response.text}
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": f"Drafting Exception: {str(e)}"})

# 3. Case Evaluation Matrix Consultation API
@app.post("/api/consult")
async def legal_consultation(data: ConsultModel):
    # Step A: Questions array allocation block
    if not data.answers:
        prompt = f"""
        User issue: "{data.matter}".
        Generate exactly 4 brief, direct follow-up questions to evaluate this case. 
        Format them strictly as a clean numbered list starting with digits (1. , 2. , etc). No markdown formatting or asterisks.
        """
        try:
            response = model.generate_content(prompt)
            return {"status": "questions_generated", "content": response.text}
        except Exception as e:
            fallback_questions = (
                "1. Mention the incident timeline and exact dates.\n"
                "2. Do you have physical or digital proof (bills, chats, contracts)?\n"
                "3. Did you send any prior notice to the opposite party?\n"
                "4. What is the specific resolution or remedy you demand?"
            )
            return {"status": "questions_generated", "content": fallback_questions}
            
    # Step B: Report generation assessment block
    else:
        qa_history = ""
        for item in data.answers:
            qa_history += f"Q: {item['question']}\nA: {item['answer']}\n\n"
            
        prompt = f"""
        Provide a highly concise and direct legal risk verdict based on this data. Do not give long explanations.
        CRITICAL: Do not use any asterisks (**) or markdown formatting. Use clean plain text headers.
        
        Matter: {data.matter}
        Details: {qa_history}
        
        Format strictly as:
        LIABILITY METRIC (WHO IS WRONG):
        - (Direct answer in 1-2 sentences)
        
        CASE WINNING PROBABILITY:
        - (Percentage range with a single line of reasoning)
        
        PRIMARY WEAK POINT:
        - (Short point)
        
        STRATEGIC RECOMMENDATION:
        - (Short action point)
        """
        try:
            response = model.generate_content(prompt)
            return {"status": "assessment_complete", "content": response.text}
        except Exception as e:
            return JSONResponse(status_code=500, content={"detail": f"Consultation compilation error: {str(e)}"})

# 🔥 MANGUM HANDLER INTERFACE FOR VERCEL SERVERLESS LIFECYCLE MANAGEMENT
handler = Mangum(app)