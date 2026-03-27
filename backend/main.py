import os
import io
import uuid
import re
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import pandas as pd
import google.generativeai as genai
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

# In-memory session store
sessions: Dict[str, pd.DataFrame] = {}

class ChatRequest(BaseModel):
    session_id: str
    message: str
    mission_context: Optional[str] = None
    mode: str

class ArchiveChatRequest(BaseModel):
    mission_name: str
    peak_risk: float
    flagged_events: List[Any]
    message: str

def parse_file(file_bytes: bytes, filename: str) -> pd.DataFrame:
    try:
        if filename.endswith(".csv"):
            return pd.read_csv(io.BytesIO(file_bytes))
        elif filename.endswith(".json"):
            return pd.read_json(io.BytesIO(file_bytes))
        else:
            raise ValueError("Unsupported format")
    except Exception as e:
        raise ValueError("Unsupported format")

@app.post("/upload")
async def upload_files(
    crew_file: UploadFile = File(...), 
    spacecraft_file: UploadFile = File(...)
):
    try:
        crew_bytes = await crew_file.read()
        space_bytes = await spacecraft_file.read()
        
        df_crew = parse_file(crew_bytes, crew_file.filename)
        df_space = parse_file(space_bytes, spacecraft_file.filename)
    except Exception:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    if 'mission_day' not in df_crew.columns or 'mission_day' not in df_space.columns:
        raise HTTPException(status_code=422, detail="Missing required column: mission_day")

    # Merge on mission_day
    df = pd.merge(df_crew, df_space, on='mission_day', how='inner')
    
    # Check for required score columns to do the formula
    if 'crew_stress_score' not in df.columns or 'system_anomaly_score' not in df.columns:
        raise HTTPException(status_code=422, detail="Missing required score columns (crew_stress_score, system_anomaly_score)")

    # Compute compound risk
    raw_score = (
        df['crew_stress_score'] + 
        df['system_anomaly_score'] + 
        (df['crew_stress_score'] * df['system_anomaly_score'] * 0.1)
    )
    min_val = raw_score.min()
    max_val = raw_score.max()
    if max_val > min_val:
        df['compound_risk'] = ((raw_score - min_val) / (max_val - min_val) * 10).round(2)
    else:
        df['compound_risk'] = raw_score
        
    session_id = str(uuid.uuid4())
    sessions[session_id] = df
    
    # Extract data
    mission_days = df['mission_day'].tolist()
    compound_scores = df['compound_risk'].round(1).tolist()
    crew_scores = df['crew_stress_score'].round(1).tolist()
    space_scores = df['system_anomaly_score'].round(1).tolist()
    
    peak_idx = df['compound_risk'].idxmax()
    peak_risk = df.loc[peak_idx, 'compound_risk']
    peak_day = df.loc[peak_idx, 'mission_day']
    
    events_df = df[df['compound_risk'] > 7.0]
    flagged_events = [
        {"day": int(row['mission_day']), "risk": round(row['compound_risk'], 1), "label": "Critical overlap"}
        for _, row in events_df.iterrows()
    ]
    
    stats = {
        "avg_heart_rate": round(df_crew["heart_rate_bpm"].mean(), 1) if "heart_rate_bpm" in df_crew.columns else 0,
        "avg_hrv": round(df_crew["hrv_ms"].mean(), 1) if "hrv_ms" in df_crew.columns else 0,
        "avg_reaction_time": round(df_crew["reaction_time_ms"].mean(), 1) if "reaction_time_ms" in df_crew.columns else 0,
        "avg_sleep_deficit": round(df_crew["sleep_deficit_hrs"].mean(), 1) if "sleep_deficit_hrs" in df_crew.columns else 0,
        "avg_power_bus": round(df_space["power_bus_pct"].mean(), 1) if "power_bus_pct" in df_space.columns else 0,
        "avg_thruster_load": round(df_space["thruster_load_pct"].mean(), 1) if "thruster_load_pct" in df_space.columns else 0,
        "total_anomalies": int(df_space["anomaly_count"].max()) if "anomaly_count" in df_space.columns else 0,
        "avg_attitude_error": round(df_space["attitude_error_deg"].mean(), 3) if "attitude_error_deg" in df_space.columns else 0,
        "avg_compound_risk": round(df["compound_risk"].mean(), 2)
    }
    
    return {
        "session_id": session_id,
        "mission_days": mission_days,
        "compound_risk_scores": compound_scores,
        "crew_stress_scores": crew_scores,
        "spacecraft_anomaly_scores": space_scores,
        "peak_risk": round(peak_risk, 1),
        "peak_risk_day": int(peak_day),
        "flagged_events": flagged_events,
        "summary_stats": stats
    }

@app.post("/chat")
async def chat_endpoint(req: ChatRequest):
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
        
    df = sessions[req.session_id]
    
    # Extract day mentioned
    day_match = re.search(r'day\s*(\d+)', req.message, re.IGNORECASE)
    if day_match:
        target_day = int(day_match.group(1))
    else:
        target_day = int(df.loc[df['compound_risk'].idxmax(), 'mission_day'])
        
    # Get slice around target_day
    idx = df[df['mission_day'] == target_day].index
    if not len(idx) == 0:
        idx_val = idx[0]
        slice_df = df.loc[max(0, idx_val-2):min(len(df)-1, idx_val+2)]
    else:
        slice_df = df.head(5)
        
    table_str = slice_df.to_markdown(index=False)
    
    # Simple summary stats representation
    summary_stats = f"Peak Risk: {round(df['compound_risk'].max(), 1)} on Day {int(df.loc[df['compound_risk'].idxmax(), 'mission_day'])}"
    flagged_events = [f"Day {int(row['mission_day'])} (Risk {round(row['compound_risk'],1)})" for _, row in df[df['compound_risk'] > 7.0].iterrows()]

    prompt = f"""You are Neurora, an AI mission safety analyst specializing in human-spacecraft fatigue synchronization. 
You have access to real mission telemetry data. Be concise, analytical, and precise.
Never make up data — only reference what is provided below.
If asked about a specific day, focus your analysis on that window.
Always end critical risk responses with a one-line italic recommendation.

MISSION DATA CONTEXT (relevant window):
{table_str}

SUMMARY STATS:
{summary_stats}

FLAGGED HIGH-RISK EVENTS:
{', '.join(flagged_events)}

USER QUESTION: {req.message}"""

    model = genai.GenerativeModel('gemini-2.5-flash')
    try:
        response = model.generate_content(prompt, stream=True)
    except Exception as e:
        print(f"ERROR calling genai chat: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=504, detail=f"AI timeout: {e}")
        
    async def sse_generator():
        for chunk in response:
            if chunk.text:
                # SSE format: "data: value\n\n"
                text = chunk.text.replace("\n", "\\n")
                yield f"data: {text}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(sse_generator(), media_type="text/event-stream")

@app.post("/archive/chat")
async def archive_chat_endpoint(req: ArchiveChatRequest):
    prompt = f"""You are Neurora, an AI mission safety analyst reviewing archived missions.
MISSION: {req.mission_name}
PEAK RISK: {req.peak_risk}
FLAGGED EVENTS: {req.flagged_events}

USER QUESTION: {req.message}

Be concise, analytical, and precise. Always end critical risk responses with a one-line italic recommendation."""
    
    model = genai.GenerativeModel('gemini-2.5-flash')
    try:
        response = model.generate_content(prompt, stream=True)
    except Exception as e:
        print(f"ERROR calling genai archive chat: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=504, detail=f"AI timeout: {e}")
        
    async def sse_generator():
        for chunk in response:
            if chunk.text:
                text = chunk.text.replace("\n", "\\n")
                yield f"data: {text}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(sse_generator(), media_type="text/event-stream")
