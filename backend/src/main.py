from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
import logging

from src.core.database import get_db, create_tables
from src.agents.future_self_agent import FutureSelfAgent
from src.models.digital_twin import DigitalTwin
from src.models.memory_graph import MemoryNode
from src.onboarding.onboarding_agent import OnboardingAgent
from src.services.temporal_model import build_digital_self, build_temporal_dna, build_scenarios


# ============================================================
# LOGGING
# ============================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

logger = logging.getLogger("after")


# ============================================================
# DATABASE
# ============================================================

create_tables()


# ============================================================
# FASTAPI
# ============================================================

app = FastAPI(
    title="AFTER Platform API",
    description="Personal Temporal Intelligence System",
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# AGENTS
# ============================================================

future_self_agent = FutureSelfAgent()
onboarding_agent = OnboardingAgent()


# ============================================================
# REQUEST MODELS
# ============================================================

class OnboardingStartRequest(BaseModel):
    user_id: str = Field(min_length=1, max_length=36)
    language: str = "ar"


class OnboardingSubmitRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)
    question_id: str = Field(min_length=1, max_length=64)
    answer: str = Field(min_length=1, max_length=4000)
    session_id: str | None = None


class OnboardingProgressRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)


class FutureInitializeRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)
    target_age: int = Field(ge=1, le=120)
    path_type: str = Field(default="balanced", min_length=1, max_length=50)


class FutureStartRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)
    scenario_type: str = Field(default="current", min_length=1, max_length=50)
    target_year: int | None = Field(default=None, ge=1900, le=2200)


class FutureMessageRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)
    message: str = Field(min_length=1, max_length=4000)


class FutureReturnRequest(BaseModel):
    digital_self_id: str = Field(min_length=1, max_length=36)


def require_twin(db: Session, digital_self_id: str) -> DigitalTwin:
    twin = db.query(DigitalTwin).filter(DigitalTwin.id == digital_self_id).first()
    if not twin:
        raise HTTPException(status_code=404, detail="Digital self not found")
    return twin


def temporal_context(db: Session, digital_self_id: str) -> dict:
    twin = require_twin(db, digital_self_id)
    memories = db.query(MemoryNode).filter(MemoryNode.digital_twin_id == twin.id).order_by(MemoryNode.timestamp).all()
    return build_digital_self(twin, memories)


# ============================================================
# ROOT
# ============================================================

@app.get("/")
async def root():
    return {
        "name": "AFTER Platform API",
        "status": "online",
        "version": "1.0.0",
    }


# ============================================================
# HEALTH
# ============================================================

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
    }


@app.get("/api/digital-self/{digital_self_id}")
async def get_digital_self(digital_self_id: str, db: Session = Depends(get_db)):
    return {"success": True, "digital_self": temporal_context(db, digital_self_id)}


@app.get("/api/digital-self/{digital_self_id}/memories")
async def get_memories(digital_self_id: str, db: Session = Depends(get_db)):
    return {"success": True, "memories": temporal_context(db, digital_self_id)["memories"]}


@app.get("/api/digital-self/{digital_self_id}/temporal-dna")
async def get_temporal_dna(digital_self_id: str, year: int, db: Session = Depends(get_db)):
    if not 1900 <= year <= 2200:
        raise HTTPException(status_code=422, detail="year must be between 1900 and 2200")
    return {"success": True, "temporal_dna": build_temporal_dna(temporal_context(db, digital_self_id), year)}


@app.get("/api/digital-self/{digital_self_id}/scenarios")
async def get_scenarios(digital_self_id: str, year: int, db: Session = Depends(get_db)):
    if not 1900 <= year <= 2200:
        raise HTTPException(status_code=422, detail="year must be between 1900 and 2200")
    return {"success": True, "scenarios": build_scenarios(temporal_context(db, digital_self_id), year)}


# ============================================================
# ONBOARDING — START
# ============================================================

@app.post("/onboarding/start")
@app.post("/api/onboarding/start")
async def start_onboarding(
    request: OnboardingStartRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = DigitalTwin(
            user_id=request.user_id,
            onboarding_complete=False,
            onboarding_progress=0,
        )

        db.add(digital_twin)
        db.commit()
        db.refresh(digital_twin)

        first_question = onboarding_agent.get_first_question(
            request.language
        )

        return {
            "success": True,
            "digital_self_id": digital_twin.id,
            "session_id": digital_twin.id,
            "progress": 0,
            "first_question": first_question,
            "is_complete": False,
        }

    except Exception as exc:
        db.rollback()

        logger.exception(
            "Error starting onboarding: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# ONBOARDING — SUBMIT
# ============================================================

@app.post("/onboarding/submit")
@app.post("/api/onboarding/submit")
async def submit_onboarding_answer(
    request: OnboardingSubmitRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        result = onboarding_agent.process_answer(
            digital_twin=digital_twin,
            question_id=request.question_id,
            answer=request.answer,
        )

        digital_twin.onboarding_progress = result.get("answered", 0)

        db.add(
            MemoryNode(
                digital_twin_id=digital_twin.id,
                content=request.answer.strip(),
                memory_type="onboarding_answer",
                context={
                    "question_id": request.question_id,
                    "source": "real_user_input",
                },
            )
        )

        if result.get("is_complete", False):
            digital_twin.onboarding_complete = True

        db.commit()
        db.refresh(digital_twin)

        return {
            "success": True,
            "progress": digital_twin.onboarding_progress,
            "session_id": (
                request.session_id
                or request.digital_self_id
            ),
            "is_complete": digital_twin.onboarding_complete,
            "next_question": result.get(
                "next_question"
            ),
        }

    except HTTPException:
        raise

    except Exception as exc:
        db.rollback()

        logger.exception(
            "Error submitting onboarding answer: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# ONBOARDING — PROGRESS
# ============================================================

@app.post("/onboarding/progress")
@app.post("/api/onboarding/progress")
async def get_onboarding_progress(
    request: OnboardingProgressRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        total_questions = (
            onboarding_agent.get_total_questions()
        )

        answered = (
            digital_twin.onboarding_progress or 0
        )
        next_question = onboarding_agent.get_question(answered)

        return {
            "success": True,
            "total": total_questions,
            "answered": answered,
            "remaining": max(
                total_questions - answered,
                0,
            ),
            "is_complete": (
                digital_twin.onboarding_complete
            ),
            "next_question": next_question,
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception(
            "Error getting onboarding progress: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# FUTURE SELF — INITIALIZE
# ============================================================

@app.post("/future/initialize")
@app.post("/api/future/initialize")
async def initialize_future_self(
    request: FutureInitializeRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        result = await future_self_agent.initialize(
            digital_twin=digital_twin,
            target_age=request.target_age,
            path_type=request.path_type,
        )

        return {
            "success": True,
            "future_self": result,
            "digital_twin_id": request.digital_self_id,
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception(
            "Error initializing future self: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# FUTURE SELF — START
# ============================================================

@app.post("/future/start")
@app.post("/api/future/start")
async def start_future_conversation(
    request: FutureStartRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        result = await future_self_agent.start_conversation(
            digital_twin, request.scenario_type, request.target_year
        )

        return {
            "success": True,
            "greeting": result.get(
                "greeting",
                "مرحباً! أنا أنت من المستقبل.",
            ),
            "wisdom_quote": result.get(
                "wisdom_quote",
                "",
            ),
            "suggestions": result.get(
                "suggestions",
                [],
            ),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception(
            "Error starting future conversation: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# FUTURE SELF — MESSAGE
# ============================================================

@app.post("/future/message")
@app.post("/api/future/message")
async def send_future_message(
    request: FutureMessageRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        result = await future_self_agent.process_message(
            digital_twin,
            request.message,
        )

        return {
            "success": True,
            "response": result.get(
                "response",
                "",
            ),
            "phase": result.get(
                "phase",
                "conversation",
            ),
            "suggestions": result.get(
                "suggestions",
                [],
            ),
            "is_farewell": result.get(
                "is_farewell",
                False,
            ),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception(
            "Error processing future message: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# FUTURE SELF — RETURN
# ============================================================

@app.post("/future/return")
@app.post("/api/future/return")
async def return_to_present(
    request: FutureReturnRequest,
    db: Session = Depends(get_db),
):
    try:
        digital_twin = (
            db.query(DigitalTwin)
            .filter(
                DigitalTwin.id == request.digital_self_id
            )
            .first()
        )

        if not digital_twin:
            raise HTTPException(
                status_code=404,
                detail="Digital twin not found",
            )

        result = (
            await future_self_agent.generate_return_ritual(
                digital_twin
            )
        )

        return {
            "success": True,
            "return_ritual": {
                "closure": result.get(
                    "ritual",
                    "تم العودة إلى الحاضر بنجاح",
                ),
                "three_steps": result.get(
                    "steps",
                    [
                        "تنفس عميق",
                        "تذكر ما تعلمته",
                        "ابدأ اليوم الجديد"
                    ]
                ),
                "reflections": result.get(
                    "reflections",
                    []
                ),
            },
            "wisdom_summary": result.get(
                "summary",
                "",
            ),
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception(
            "Error returning to present: %s",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )
