# CodeReview AI - AI Engine (Member 3)

This directory contains the deliverables for **Member 3 (AI & Code Analysis)**.

## Deliverables Included

1. **Static-analysis integration**: Custom integration via `services/static_analysis.py` to simulate extracting deterministic findings (e.g. `eval`, generic exceptions, `console.log`).
2. **AI review engine**: Integration layer via `services/ai_reviewer.py` to process static analysis findings, query an LLM (simulated), and generate contextual explanations, impact analysis, and remediations.
3. **Issue extraction severity classification**: Issues are classified (`high`, `medium`, `low`) and parsed into structured JSON format by the AI reviewer.
4. **Quality scoring summary/model evaluation**: Quality score is computed based on penalized severity metrics, along with a final summary.
5. **AI evaluation/test cases**: Found in `tests/test_engine.py` evaluating the accuracy of findings and rules.

## Setup

```bash
cd ai-engine
python -m venv venv
# On Windows
venv\\Scripts\\activate
# On Unix
source venv/bin/activate

pip install -r requirements.txt
```

## Running the Engine

Start the FastAPI server:

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

## Running Tests

```bash
pytest tests/
```

## API Endpoints

- `GET /health` : Health check.
- `POST /analyze` : Analyze code snippet for issues. Expects `CodeSubmission` (source_code, language, submission_id). Returns `ReviewResult` (score, issues, summary).
